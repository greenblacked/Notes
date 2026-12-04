---
title: "Career 50: A casebook of five container networking failures in a local lab"
description: "Five invented container networking faults (publish, loopback bind, DNS, MTU, host loopback) plus a host port clash drill, in Docker or namespace stand-ins."
type: guide
tags:
  - learning
  - docker
  - networking
  - reliability
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: middle | Time: about 4 h | You need: [[learn/running-and-debugging-containers|Containers 02: Running, inspecting and debugging containers]], [[learn/container-storage-networking-and-compose|Containers 04: Volumes, networks and Docker Compose]], [[learn/network-layers-tcp-and-udp|Networking 01: Layers, TCP, UDP and ports]] and [[learn/load-balancers-firewalls-and-network-troubleshooting|Networking 05: Load balancers, proxies, NAT, firewalls and network troubleshooting]] | Lab: Lab A with Docker, or the labelled network-namespace fallback (needs `iproute2`, `nft` from nftables, iputils `ping` with `-M` support, `python3`, `curl` and `sudo`); the images `python:3.13-alpine` and `alpine:3.20` are pulled once (or must already be cached), and nothing else goes online; no cloud resources

> [!info] What was run, and what only read
> Docker was not available where this page was written: the engine socket was absent and `docker info` failed. `iproute2` (`ip`) was missing too. So no Docker command and no namespace script here was run, and every output below is illustrative. What was run: one Python check of how the kernel treats two listeners on one port (the behaviour behind exercise 9, whose output is copied from that run), and `unshare -n`, which created an empty namespace as root. Docker behaviour follows the Docker documentation as remembered and needs checking against your engine: exact error text, whether the default bridge takes its MTU from the host, how the embedded DNS forwards when `--dns` is set, and the `host-gateway` requirement. The namespace scripts follow the `ip-netns(8)`, `ip-link(8)` and `nft` manual pages. Not verified: your firewall backend, Docker Desktop (which runs the engine in a VM and differs), and unprivileged user namespaces on your kernel, so the fallback uses `sudo`.

> [!warning] Lab only
> Published ports bind to `127.0.0.1` only. Two deliberate exceptions: exercise 5 starts one listener on the Docker bridge gateway address (reachable from containers on the default bridge) and exercise 11 stops it, and exercise 9 briefly binds `0.0.0.0` on an ephemeral port. Addresses come from `192.0.2.0/24`, the range RFC 5737 reserves for documentation. A port published without a host address binds every interface, and Docker's own firewall rules can sidestep `ufw` and `firewalld`, so test from a second machine before you call any port private. Do not run this on a shared host. Every object the lab creates starts with `nc50-`, and exercise 11 removes only those.

A container that cannot be reached produces a very small set of symptoms: refused, reset, empty reply, timeout, or one slow name. Different faults produce the same symptom, and the usual mistake is to stop at the first fault that fits. The five cases here are the ones where the first plausible explanation was wrong, or where fixing it uncovered the next.

The lessons that already exist teach the mechanisms: how `-p` works, why `localhost` inside a container is the container, how names resolve on a user-defined network, and where the connection-refused ladder starts. This casebook does not teach them again. It practises the part that comes after, which is deciding which of those mechanisms is actually failing, in what order to look, and what a fix costs. The closest relative is [[learn/a-dns-and-tls-casebook-with-dig-curl-and-openssl|Career 40]], and the shape is the same: one invented week, one fault a day.

Two choices differ from a plain list of the textbook cases. The DNS case is a dead `--dns` override on one network rather than names across two networks, because the cross-network names are already covered in Containers 04 and the new lesson here is how a silent resolver differs from a fast answer. The host port clash is not a day of its own: it is the second half of Friday and exercise 9, and it has its own row in the table below.

## What you will learn

- A fixed order of questions that separates a wrong publish mapping from a wrong listener address, using `docker port` and a listener check inside the container.
- Why a name can work while the network is half broken, and how a slow failure differs from a fast one.
- How a path-MTU black hole looks from the application (small requests fine, large responses hang) and how to prove it with `ping -M do`.
- Why a service bound to the host's loopback cannot be reached from a container, and three ways to fix it with different risk.
- How to build labelled network-namespace stand-ins, and where they stop resembling Docker.

## Five days with quote-api

The team, the service and every timing here are invented, and no number is a measurement. A small group ran `quote-api`, a Python service in one container, on a single staging VM, with a metrics agent running on the VM itself. The week followed the move from a hand-run container to a container with a published port, a second network and an uplink through a tunnel.

### Monday: the port is published and the page is empty

The deploy script ran `docker run -p 127.0.0.1:8080:8080`, `docker ps` showed `127.0.0.1:8080->8080/tcp`, and `curl` against it came back with an empty reply. Someone said the container was up and the port was open, so it must be the app.

The ordering that helped was to stop trusting the `PORTS` column. It shows the publish only, which is a statement about Docker's side, not about the process. They asked three questions in turn. What does Docker say it maps (`docker port`)? What is actually listening inside the container, and on which port (`netstat -tln` from the container's namespace)? Do those two numbers meet? The map said container port 8080. The listener was on 8000, which was the framework's default, and the image documented `EXPOSE 8000`. `EXPOSE` only documents, and nothing in the deploy script had read it.

The decision point was where to fix it. Changing the map in the deploy script was a one-character edit. Changing the app to listen on 8080 would also have worked, but it touched the image and every other consumer of it. They changed the map, and added a smoke check to the deploy that curls the published address and fails the deploy on anything but a 200, so the empty page would be a red pipeline next time. The trade-off they accepted was a check that tests the publish path, not the app's health, and said so in the script's comment.

One more detail belongs to the first ten minutes. A connection to a published port is often accepted by Docker's own proxy process before it learns that nothing answers behind it, so the client sees an accepted connection that is then closed, which reads as an empty reply or a reset rather than the clean `refused` the ladder in [[learn/container-storage-networking-and-compose|Containers 04]] describes. Whether you get refused, reset or empty depends on the engine version and on whether the proxy or the kernel's NAT path handled the connection. Check yours. The tell is the same either way: the connection began and nothing came back.

### Tuesday: right port, wrong address

On Tuesday the fix from Monday had gone out, a new service was added with the correct mapping, and it showed the same empty reply. It looked like Monday again, and the first minutes were spent re-checking the map, which was right.

The listener check showed the process on `127.0.0.1:8000`. The author had been careful about exposure and had bound the app to loopback, which is the correct instinct on a laptop and the wrong one in a container. Inside the container, a request to `http://127.0.0.1:8000/` worked, and that was the misleading comfort: the check ran in the one place the listener was reachable. From outside, traffic arrives on the container's `eth0` address, and a loopback listener never sees it.

This is the shortest case in the week and the lesson is about method, not mechanics: when Monday's checks pass and the symptom is the same, the next question is the address, not the port. The fix was the listener address (`0.0.0.0` inside the container), with exposure controlled where it belongs, on the host side of `-p`. The alternative, a sidecar proxy in the same namespace, keeps the app on loopback and adds a process, an image and a failure mode. The team judged that a reasonable choice for an app they could not change and not worth it for one they could. The mechanics are in [[learn/container-storage-networking-and-compose|Containers 04]] and the symptom list is in [[learn/running-and-debugging-containers|Containers 02]]; this page only adds the habit of comparing the inside view with the outside view.

### Wednesday: names work, the internet is slow

The service needed a second network, `nc50-net`, shared with a database, and a security review asked that containers use the corporate resolver. Someone added `--dns` pointing at an address that the rule set had since stopped answering. After that, calls from `quote-api` to the database by name worked. Calls to a payment provider's hostname took a long time and then failed.

The mistaken theory was the payment provider. The useful observation was that the failure was slow, and the database name was fine. A fast failure (an immediate NXDOMAIN) says the resolver answered and the name does not exist. A slow failure says the resolver did not answer, so the client waited out its timeouts. Container names on a user-defined network are answered by Docker's embedded resolver at `127.0.0.11`, which needs no upstream, so they kept working. Anything the embedded resolver has to forward goes to the upstream the container was configured with, and that was the dead address.

The decision was how to repair it. Removing `--dns` fixes it at once and falls back to the host's resolver, which is the less strict posture the review had asked to leave. Pointing at a corporate resolver that answers is the intended end state, and it needs someone to confirm that the address is reachable from the container's network, not just from the host. They did the second and kept a one-line check in the deploy: resolve a name under `.invalid` and a container name, and compare how long each takes. How the embedded resolver behaves when the host's own `resolv.conf` points at a loopback stub is version-dependent, so treat the specifics as something to check on your engine. Names between networks were covered in [[learn/container-storage-networking-and-compose|Containers 04]] and are not repeated here.

### Thursday: small requests work, big responses hang

The staging VM reached the payment provider through a tunnel, and a new job began downloading a report. Health checks passed. Small API calls passed. The report download started and stalled, and a retry stalled at the same place.

Three theories came up. The provider was rate-limiting. The container's memory was too low. The network was dropping something. The first two predicted a failure that depended on load or on who asked, and this one was the same every time, at the same point, for large responses only. That pattern points at size. A DF-marked packet larger than a link on the path is dropped, the router is supposed to send back an ICMP "fragmentation needed" message, and the sender is supposed to shrink. If a firewall drops that ICMP, the sender keeps retrying the same large packet and the connection hangs while small ones pass. The generic version is in [[learn/network-layers-tcp-and-udp|Networking 01]] and [[learn/load-balancers-firewalls-and-network-troubleshooting|Networking 05]]. What is new here is that the container's network inherits an MTU that the tunnel does not honour.

`ping -M do -s N` from the container's side, with the size stepped, found the largest payload that came back. It was well under the usual 1472, and the gap matched the tunnel's overhead. The team then argued about where to fix it.

| Fix                                          | Scope                                                                                                                                                                     | What it costs                                                                                                        |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Per-network MTU option on the Docker network | Containers on that one network                                                                                                                                            | Containers must be recreated on that network; other networks stay as they were                                       |
| Daemon `mtu` key, or `default-network-opts`  | `mtu` covers the default bridge only; newer engines can set `default-network-opts` (bridge option `com.docker.network.driver.mtu`) so new user-defined bridges pick it up | A daemon restart, and existing networks must be recreated; check both keys in the dockerd reference for your version |
| Lower the MTU on the host's uplink           | Everything routed through it, host included                                                                                                                               | Affects the host's own routing and every other service                                                               |
| Clamp TCP MSS on the path                    | TCP only, at one host or router                                                                                                                                           | A firewall rule to own and document; it does nothing for UDP                                                         |

They chose the per-network option, because the fault was on one network's path and the other networks were doing fine. The cost they accepted was that containers on that network had to be recreated, and that the number came from a measurement instead of from the standard. The camp that wanted the MSS clamp argued that it fixes all TCP on the host in one place, including containers nobody had thought about. Their point stands, and it moves the fix from the application's network into the firewall's rule set, which is a different owner. [[runbooks/network-troubleshooting-dns-mtu-tls-load-balancers]] covers the procedure on a managed cluster. Check the option and daemon key names against the dockerd reference for your version before relying on this page.

### Friday: the agent is on the host and the container cannot see it

The last request was for `quote-api` to push metrics to the agent that ran on the VM itself, which listened on `127.0.0.1:9100`. The container already reached the host through `--add-host host.docker.internal:host-gateway`, and got a refusal. The agent was healthy and answered `curl` from the VM.

A refusal with a healthy listener is the address question again, from the other direction. The container's traffic does not leave from loopback. It arrives at the host from the bridge, on the bridge's gateway address, and a listener that only accepts `127.0.0.1` rejects it. Three fixes, with different risk. Binding the agent to all interfaces works at once and exposes it to everything that can reach the VM, which for a metrics agent is not an acceptable default. Binding it to the bridge gateway address keeps it off the network and needs the firewall to allow the bridge, and it breaks if the bridge's subnet changes. Running the container on the host network removes the problem and removes the isolation, along with `-p` and the embedded DNS. They bound to the gateway address and wrote down that the bridge address was now a dependency.

A smaller incident hid inside that afternoon: the first redeploy of the agent failed with an address-in-use error because an old process, started by hand, still held the port on all interfaces. A wildcard holder blocks every more specific bind on the same port, which the kernel decides, not Docker. The Docker-held version, "port is already allocated", is drill 12 in [[learn/running-and-debugging-containers|Containers 02]] and is not repeated here. The twist worth practising is that the holder was not Docker at all, so `docker ps` showed nothing and the owner had to be found with the host's socket tools, as in [[learn/strace-and-lsof-for-operators|Career 36]].

## Side by side

| Case                           | What people said               | First command                                | The tell                                         | Where the fix lives                  |
| ------------------------------ | ------------------------------ | -------------------------------------------- | ------------------------------------------------ | ------------------------------------ |
| Publish mismatch               | "The port is open"             | `docker port`, then the listener inside      | Map and listener name different container ports  | The `-p` mapping, plus a smoke check |
| Loopback bind in the container | "Same as Monday"               | The listener check inside                    | Works from inside, fails from outside            | The app's bind address               |
| `--dns` override               | "The payment provider is down" | Time a container name and an `.invalid` name | Container names fine, other names slow then fail | The resolver address, not the app    |
| MTU                            | "Rate limiting, or memory"     | `ping -M do -s N`, stepped                   | Small works, large hangs, same point every time  | The network's MTU or an MSS clamp    |
| Host loopback                  | "The agent is healthy"         | `curl` from a container to the host name     | Refused, though the host answers locally         | The agent's bind address             |
| Host port clash                | "Docker is broken"             | `ss -ltnp` on the host, as root              | Address in use, and `docker ps` shows no holder  | Stop or move the process holding it  |

## Where a laptop lab stops being Docker

Docker Desktop on a laptop runs the engine in a VM, so published ports, the host name `host.docker.internal` and the MTU all behave differently from a Linux engine. The firewall backend (legacy iptables, nftables, `ufw`, `firewalld`) changes how published ports interact with host rules, and the lab does not reproduce that. A real path MTU problem needs a real tunnel or a router, which the namespace fallback imitates but is not. Real NAT, real middleboxes and cloud networks each add their own limits. The error text for a refused or clashing bind varies by Docker version, and so do the defaults for a bridge's MTU. The namespace fallbacks reproduce the kernel's behaviour well for loopback binds, host-to-container reachability, address clashes and MTU. They do not reproduce Docker's publish path, its userland proxy or the embedded resolver, which is why the DNS case has no stand-in.

## Picking the fix and the evidence

Docker is the reference where you have it, and a namespace stand-in earns its place only where the kernel does the work (cases 2, 4 and 5). Say so in your notes each time: a result from a stand-in is evidence about the kernel, not about Docker. Keep exercise ports on `127.0.0.1`. Pick the MTU fix by scope: start with the narrowest that covers the failing path and write down what the wider ones would also change. And decide in advance what counts as done for each case, with a command that fails before the fix and passes after, because "it seems to work now" is how Tuesday's loopback bind got past Monday's checks.

## When a casebook is the wrong tool

A casebook is overkill for one fault with an obvious symptom, where the ladder in [[learn/container-storage-networking-and-compose|Containers 04]] already gets you there. It also is not a replacement for [[learn/reading-packet-captures-with-tcpdump-in-a-lab|a packet capture]], which is the better tool once the cause is not one of these five. And a stand-in that nobody labels is worse than none: if the notes say "reproduced" and mean "reproduced in a namespace", the next reader will believe a claim about Docker that nobody tested.

## Hands-on exercises

Run these in Lab A on a Linux machine. Commands are zsh and Bash compatible, avoid `exit` and `set -e`, and every loop is bounded. Every output is illustrative; yours will differ in timings, addresses and error wording. If Docker is unavailable, do exercises 0 and 6 to 11 and skip 1 to 5. In interactive zsh, background commands print job lines such as `[1] 12345`; they are normal and left out of the expected output below.

**0. Check the lab, and make a working directory.**

```bash
docker info >/dev/null 2>&1 && echo "docker: ok" || echo "docker: not available; use exercises 6 to 11" >&2
command -v ip >/dev/null && echo "ip: ok" || echo "ip: missing; install iproute2 for exercises 6 to 8" >&2
command -v nft >/dev/null && echo "nft: ok" || echo "nft: missing; install nftables for exercise 8" >&2
ping -V 2>&1 | grep -qi iputils && echo "ping: iputils" || echo "ping: not iputils; exercise 8 needs ping -M" >&2
command -v python3 >/dev/null && command -v curl >/dev/null && echo "python3 and curl: ok" || echo "install python3 and curl" >&2
WORK="$(mktemp -d)" || echo "mktemp failed; stop" >&2
if [ -d "${WORK:-}" ]; then
touch "$WORK/.nc50-lab"
mkdir "$WORK/web"
head -c 200000 /dev/zero > "$WORK/web/big.bin"
echo ok > "$WORK/web/small.txt"
for p in 58080 58081 58090; do
  python3 -I -c 'import socket, sys; socket.socket().bind(("127.0.0.1", int(sys.argv[1])))' "$p" 2>/dev/null && echo "$p free" || echo "$p BUSY; pick another port and change it below" >&2
done
fi
```

Expected output (illustrative):

```text
docker: ok
ip: ok
nft: ok
ping: iputils
python3 and curl: ok
58080 free
58081 free
58090 free
```

If you see something else: a `BUSY` port means something holds it, so find the holder (`ss -ltnp` as root) and either stop it or change the port everywhere below.

**1. Case 1, publish mismatch.** Publish container port 8080 for a server that listens on 8000.

```bash
docker run -d --name nc50-quote -p 127.0.0.1:58080:8080 python:3.13-alpine python -m http.server 8000 --bind 0.0.0.0 --directory /tmp
docker ps --filter name=nc50-quote --format '{{.Names}} {{.Ports}}'
curl -sS -m 5 -o /dev/null -w '%{http_code}\n' http://127.0.0.1:58080/ ; echo "curl exit=$?"
docker port nc50-quote
docker exec nc50-quote netstat -tln
```

Expected output (illustrative):

```text
nc50-quote 127.0.0.1:58080->8080/tcp
curl: (52) Empty reply from server
000
curl exit=52
8080/tcp -> 127.0.0.1:58080
Active Internet connections (only servers)
Proto Recv-Q Send-Q Local Address           Foreign Address         State
tcp        0      0 0.0.0.0:8000            0.0.0.0:*               LISTEN
```

The map says 8080, the listener says 8000. Fix by recreating the container with the right map, and keep the check as a one-liner.

```bash
docker rm -f nc50-quote
docker run -d --name nc50-quote -p 127.0.0.1:58080:8000 python:3.13-alpine python -m http.server 8000 --bind 0.0.0.0 --directory /tmp
sleep 2
curl -sS -m 5 -o /dev/null -w '%{http_code}\n' http://127.0.0.1:58080/
```

Expected: `200`. If you see something else: `curl: (56)` or `(7)` instead of `(52)` is a variation of the same fault, depending on your engine and proxy. A `404` means the server answered and your directory has no index, which also proves the publish path. If you still get an empty reply, read `docker logs nc50-quote` and re-run `docker port nc50-quote`.

**2. Case 2, right map, loopback listener.**

```bash
docker run -d --name nc50-loop -p 127.0.0.1:58081:8000 python:3.13-alpine python -m http.server 8000 --bind 127.0.0.1 --directory /tmp
sleep 2
docker port nc50-loop
curl -sS -m 5 -o /dev/null -w '%{http_code}\n' http://127.0.0.1:58081/ ; echo "outside exit=$?"
docker exec nc50-loop wget -q -T 3 -O /dev/null http://127.0.0.1:8000/ && echo "inside: ok"
docker exec nc50-loop netstat -tln
```

Expected output (illustrative):

```text
8000/tcp -> 127.0.0.1:58081
curl: (52) Empty reply from server
000
outside exit=52
inside: ok
Proto Recv-Q Send-Q Local Address           Foreign Address         State
tcp        0      0 127.0.0.1:8000          0.0.0.0:*               LISTEN
```

The map is right, the inside check passes, the outside check fails, and the listener address is `127.0.0.1`. Fix it with a `--bind 0.0.0.0` run and check again.

```bash
docker rm -f nc50-loop
docker run -d --name nc50-loop -p 127.0.0.1:58081:8000 python:3.13-alpine python -m http.server 8000 --bind 0.0.0.0 --directory /tmp
sleep 2
curl -sS -m 5 -o /dev/null -w '%{http_code}\n' http://127.0.0.1:58081/
```

Expected: `200`. If you see something else: the same `(52)` after the fix means the old container is still the one published, so `docker ps` and check the name.

**3. Case 3, a dead `--dns` on a user-defined network.** Two clients on the same network, one with an unreachable resolver from the RFC 5737 range.

```bash
docker network create nc50-net
docker run -d --name nc50-api --network nc50-net python:3.13-alpine python -m http.server 8000 --directory /tmp
docker run -d --name nc50-client --network nc50-net --dns 192.0.2.53 alpine:3.20 sleep 600
docker run -d --name nc50-control --network nc50-net alpine:3.20 sleep 600
for c in nc50-client nc50-control; do
  echo "== $c"
  docker exec "$c" getent hosts nc50-api || echo "container name failed"
  t0="$(date +%s)"
  docker exec "$c" getent hosts nope.invalid || echo "nope.invalid failed"
  echo "took $(( $(date +%s) - t0 )) s"
done
```

Expected output (illustrative):

```text
== nc50-client
172.18.0.2        nc50-api
nope.invalid failed
took 10 s
== nc50-control
172.18.0.2        nc50-api
nope.invalid failed
took 0 s
```

Both clients resolve the container name. Both fail the `.invalid` name, as they should, but the one with a dead resolver fails slowly. Fast failure means an answer, slow failure means silence. The fix is to recreate `nc50-client` without `--dns` or with a resolver that answers from this network, then rerun the loop and compare the times. If you see something else: if both clients are slow, your host's own resolver is slow, so the control is not clean; note it and compare against a name from your usual resolver. If the client resolves `nope.invalid` quickly, your engine forwarded around the bad address, so record that in your notes, because it is a difference from the story. Seconds vary with the resolver library's timeout settings.

**4. Case 4, the scoped MTU option in Docker.** Docker alone cannot make your uplink smaller, so this exercise shows the knob and the check, and exercise 8 reproduces the black hole.

```bash
docker network create -o com.docker.network.driver.mtu=1400 nc50-mtu
docker run --rm --network nc50-mtu alpine:3.20 cat /sys/class/net/eth0/mtu
docker run --rm alpine:3.20 cat /sys/class/net/eth0/mtu
```

Expected output (illustrative):

```text
1400
1500
```

The first container uses the scoped value, the second the default bridge's. If you see something else: a default other than 1500 means your engine or host configures it, which is worth writing down; an error about the option name means check the bridge driver page for your version.

**5. Case 5, a host listener on loopback.** Start a stand-in agent on the VM's loopback, try it from a container, then rebind it to the bridge gateway.

```bash
python3 -I -m http.server 58090 --bind 127.0.0.1 --directory "$WORK/web" >/dev/null 2>&1 &
AGENT_PID=$!
sleep 1
docker run --rm --add-host host.docker.internal:host-gateway alpine:3.20 wget -q -T 3 -O - http://host.docker.internal:58090/small.txt ; echo "from container exit=$?"
curl -sS -m 3 http://127.0.0.1:58090/small.txt
```

Expected output (illustrative):

```text
wget: can't connect to remote host (172.17.0.1): Connection refused
from container exit=1
ok
```

The host answers locally and refuses the container. Now find the gateway and rebind.

```bash
GW="$(docker network inspect bridge --format '{{(index .IPAM.Config 0).Gateway}}')"
echo "gateway=$GW"
kill "$AGENT_PID" 2>/dev/null
if [ -n "$GW" ]; then
  python3 -I -m http.server 58090 --bind "$GW" --directory "$WORK/web" >/dev/null 2>&1 &
  AGENT_PID=$!
else
  echo "empty GW; not starting the listener" >&2
fi
sleep 1
docker run --rm --add-host host.docker.internal:host-gateway alpine:3.20 wget -q -T 3 -O - http://host.docker.internal:58090/small.txt
```

Expected: `ok`. If you see something else: an empty `GW` means the default bridge has another shape on your engine, so inspect it by hand. A timeout, not a refusal, means a host firewall rule blocks the bridge, which is a different fault from this one. An error on `host-gateway` means your engine is older than the feature, so check the documentation. The ladder from this case, in order, is: does the host answer locally, on which address does it listen, does the container's route reach that address.

**6. The namespace fallback: write the helper file.** From here on, `ip` and `sudo` are required, and every stand-in is labelled in its output. This file defines helpers for two topologies and removes only objects named `nc50-*`.

```bash
cat > "$WORK/nslab.sh" <<'EOF'
nsx() { local ns="$1"; shift; sudo ip netns exec "$ns" "$@"; }

# serve_in NS ADDR PORT NAME: python listener inside a namespace, pid written to $WORK/NAME.pid
serve_in() {
  [ -n "${WORK:-}" ] || { echo "WORK is not set" >&2; return 1; }
  sudo ip netns exec "$1" sh -c 'echo $$ > "$0"; exec python3 -I -m http.server "$2" --bind "$1" --directory "$3"' \
    "$WORK/$4.pid" "$2" "$3" "$WORK/web" >/dev/null 2>&1 &
  sleep 1
}

stop_serve() {
  [ -n "${WORK:-}" ] || { echo "WORK is not set" >&2; return 1; }
  local f="$WORK/$1.pid" p
  [ -f "$f" ] || return 0
  p="$(sudo cat "$f")"
  case "$p" in ''|*[!0-9]*) echo "bad pid in $f; not killing" >&2; return 1 ;; esac
  sudo kill "$p" 2>/dev/null
  sudo rm -f "$f"
}

# pair_up: nc50-h (stand-in for the host) <-> nc50-b (stand-in for a container), 192.0.2.1/30 and 192.0.2.2/30
pair_up() {
  sudo ip netns add nc50-h && sudo ip netns add nc50-b || { echo "namespace create failed; run pair_down first" >&2; return 1; }
  sudo ip link add nc50vh type veth peer name nc50vb || return 1
  sudo ip link set nc50vh netns nc50-h && sudo ip link set nc50vb netns nc50-b || return 1
  nsx nc50-h ip addr add 192.0.2.1/30 dev nc50vh && nsx nc50-h ip link set nc50vh up && nsx nc50-h ip link set lo up || return 1
  nsx nc50-b ip addr add 192.0.2.2/30 dev nc50vb && nsx nc50-b ip link set nc50vb up && nsx nc50-b ip link set lo up || return 1
  echo "pair up (namespace stand-in, not Docker)"
}

pair_down() {
  stop_serve srv-h; stop_serve srv-b
  for n in nc50-h nc50-b; do
    ip netns list | grep -q "^$n\b" && sudo ip netns del "$n"
  done
  sudo ip link del nc50vh 2>/dev/null
  echo "pair down"
}

# mtu_up: client nc50-c -- router nc50-r -- server nc50-s; the router's client-facing port has MTU 1400,
# every other port 1500, and the router drops ICMP "destination unreachable" (so "fragmentation needed" never arrives)
mtu_up() {
  for n in nc50-c nc50-r nc50-s; do sudo ip netns add "$n" || { echo "namespace create failed; run mtu_down first" >&2; return 1; }; done
  sudo ip link add nc50vc type veth peer name nc50vr1 || return 1
  sudo ip link add nc50vs type veth peer name nc50vr2 || return 1
  sudo ip link set nc50vc netns nc50-c && sudo ip link set nc50vr1 netns nc50-r || return 1
  sudo ip link set nc50vr2 netns nc50-r && sudo ip link set nc50vs netns nc50-s || return 1
  nsx nc50-c ip addr add 192.0.2.1/30 dev nc50vc && nsx nc50-c ip link set nc50vc up && nsx nc50-c ip link set lo up || return 1
  nsx nc50-r ip addr add 192.0.2.2/30 dev nc50vr1 && nsx nc50-r ip link set nc50vr1 mtu 1400 up || return 1
  nsx nc50-r ip addr add 192.0.2.5/30 dev nc50vr2 && nsx nc50-r ip link set nc50vr2 up && nsx nc50-r ip link set lo up || return 1
  nsx nc50-s ip addr add 192.0.2.6/30 dev nc50vs && nsx nc50-s ip link set nc50vs up && nsx nc50-s ip link set lo up || return 1
  nsx nc50-c ip route add default via 192.0.2.2 && nsx nc50-s ip route add default via 192.0.2.5 || return 1
  nsx nc50-r sysctl -q -w net.ipv4.ip_forward=1 || return 1
  nsx nc50-r nft 'add table inet nc50' && nsx nc50-r nft 'add chain inet nc50 out { type filter hook output priority 0; policy accept; }' \
    && nsx nc50-r nft 'add rule inet nc50 out icmp type destination-unreachable drop' || return 1
  echo "mtu lab up (namespace stand-in, not Docker)"
}

mtu_down() {
  stop_serve srv-s
  for n in nc50-c nc50-r nc50-s; do
    ip netns list | grep -q "^$n\b" && sudo ip netns del "$n"
  done
  for l in nc50vh nc50vc nc50vs; do sudo ip link del "$l" 2>/dev/null; done
  echo "mtu lab down"
}
EOF
. "$WORK/nslab.sh" && echo "helpers loaded"
```

Expected: `helpers loaded`. If you see something else: a heredoc that ends early means the closing `EOF` was indented when you pasted it, so paste again with `EOF` at the start of the line. A `sudo` password prompt is normal. Deleting a namespace removes the veth ends inside it; the extra `ip link del` lines only catch an end left in the root namespace when a setup step failed half way.

**7. Cases 2 and 5 in namespaces (stand-in, not Docker).** `nc50-b` plays the container and `nc50-h` plays the host. The kernel's bind rules are the same ones the containers meet.

```bash
pair_up
# case 2: a listener inside the "container" on loopback, then on its own address
serve_in nc50-b 127.0.0.1 8000 srv-b
nsx nc50-h curl -sS -m 3 -o /dev/null -w '%{http_code}\n' http://192.0.2.2:8000/small.txt ; echo "outside exit=$?"
nsx nc50-b curl -sS -m 3 -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8000/small.txt
stop_serve srv-b
serve_in nc50-b 192.0.2.2 8000 srv-b
nsx nc50-h curl -sS -m 3 -o /dev/null -w '%{http_code}\n' http://192.0.2.2:8000/small.txt
stop_serve srv-b
# case 5: a listener on the "host" loopback, reached from the "container"
serve_in nc50-h 127.0.0.1 9100 srv-h
nsx nc50-b curl -sS -m 3 -o /dev/null -w '%{http_code}\n' http://192.0.2.1:9100/small.txt ; echo "from container exit=$?"
stop_serve srv-h
serve_in nc50-h 192.0.2.1 9100 srv-h
nsx nc50-b curl -sS -m 3 -o /dev/null -w '%{http_code}\n' http://192.0.2.1:9100/small.txt
stop_serve srv-h
```

Expected output (illustrative, `curl` messages abridged):

```text
pair up (namespace stand-in, not Docker)
curl: (7) Failed to connect to 192.0.2.2 port 8000: Connection refused
000
outside exit=7
200
200
curl: (7) Failed to connect to 192.0.2.1 port 9100: Connection refused
000
from container exit=7
200
```

A loopback listener refuses a peer on the link, and a listener on the link address accepts it. Note what differs from Docker: a refusal here is a clean refusal, because no userland proxy sits in front. The refusal-versus-empty-reply difference from exercises 1 and 2 is not reproduced by this stand-in. If you see something else: `Connection timed out` instead of refused means the veth is not up, so check with `nsx nc50-h ip -br addr`. A `sudo` failure inside `serve_in` shows as a missing pid file, so run `ls "$WORK"`.

**8. Case 4 in namespaces (stand-in, not Docker): the black hole.** The client and server both have a 1500-byte MTU, and the one link on the path toward the client is 1400. ICMP "fragmentation needed" is dropped by the router. Small requests work and a large response hangs.

```bash
pair_down >/dev/null 2>&1; mtu_up
serve_in nc50-s 192.0.2.6 8000 srv-s
echo "--- small and large downloads"
nsx nc50-c curl -sS -m 5 -o /dev/null -w 'small: %{size_download} bytes\n' http://192.0.2.6:8000/small.txt
nsx nc50-c curl -sS -m 5 -o /dev/null -w 'big: %{size_download} bytes\n' http://192.0.2.6:8000/big.bin ; echo "big exit=$?"
echo "--- DF pings, stepping the size (request direction)"
for s in 1300 1400 1472; do
  nsx nc50-c ping -c 2 -W 2 -M do -s "$s" 192.0.2.6 >/dev/null 2>&1 && echo "payload $s: ok" || echo "payload $s: lost"
done
```

Expected output (illustrative):

```text
mtu lab up (namespace stand-in, not Docker)
--- small and large downloads
small: 3 bytes
curl: (28) Operation timed out after 5001 milliseconds with 0 bytes received
big: 0 bytes
big exit=28
--- DF pings, stepping the size (request direction)
payload 1300: ok
payload 1400: lost
payload 1472: lost
```

Read the pattern, not an exact boundary. A payload plus 28 bytes of headers that fits under 1400 should pass and one clearly over should be lost; the exact edge may sit a few bytes above 1400, because the receive check on a veth allows a little over its MTU, so the sizes here stay well clear of it. The sweep finds the limit in the request direction, where the oversized echo request meets the router's 1400-byte port. The big download fails for a different reason: the server's large DF-marked TCP segments meet the narrow link on the way back to the client, and with ICMP dropped the server never learns to shrink them. Pings do not show that, because Linux sends echo replies without DF and a router may fragment them. Now the scoped fix: lower the client's MTU, so it advertises a smaller MSS in the handshake, and download again.

```bash
nsx nc50-c ip link set nc50vc mtu 1400
nsx nc50-c curl -sS -m 5 -o /dev/null -w 'big after fix: %{size_download} bytes\n' http://192.0.2.6:8000/big.bin
```

Expected: `big after fix: 200000 bytes`. A `ping -M do -s 1472` from the client now fails on the client itself with a "message too long" error before any packet is sent, because the client's own MTU is 1400. The TCP fix works because the client now advertises a smaller MSS, so the server's segments fit the narrow link. A host-wide alternative is an MSS clamp on the router, with an `nft` rule on the forward path; it fixes every TCP client behind that router at the price of a rule somebody must own, and it is not run here. If you see something else: a big download that works before the fix means the router's ICMP drop did not take, so check with `nsx nc50-r nft list ruleset`. If everything is lost, including the small request, check routes with `nsx nc50-c ip route`.

**9. Case 5's clash in the kernel (stand-in, not Docker's error text).** This one needs no namespace. A wildcard holder blocks every specific bind on the port, and two specific addresses can share a port.

```bash
cat > "$WORK/clash.py" <<'EOF'
import socket

def listener(addr: str, port: int = 0) -> socket.socket:
    s = socket.socket()
    s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    s.bind((addr, port))
    s.listen()
    return s

def try_bind(addr: str, port: int) -> str:
    try:
        listener(addr, port).close()
        return "bound"
    except OSError as e:
        return f"errno {e.errno} {e.strerror}"

wild = listener("0.0.0.0")
port = wild.getsockname()[1]
print("wildcard holder on", port)
for a in ("127.0.0.1", "127.0.0.2"):
    print(" ", a, "->", try_bind(a, port))
wild.close()

one = listener("127.0.0.1")
port = one.getsockname()[1]
print("specific holder 127.0.0.1 on", port)
print("  127.0.0.2 ->", try_bind("127.0.0.2", port))
print("  0.0.0.0   ->", try_bind("0.0.0.0", port))
one.close()
EOF
python3 -I "$WORK/clash.py"
```

Expected output (this was run on Linux with the system Python 3; port numbers vary):

```text
wildcard holder on 40911
  127.0.0.1 -> errno 98 Address already in use
  127.0.0.2 -> errno 98 Address already in use
specific holder 127.0.0.1 on 43177
  127.0.0.2 -> bound
  0.0.0.0   -> errno 98 Address already in use
```

This is why a hand-started wildcard listener blocks `-p 127.0.0.1:PORT:...`, while a container publish on `127.0.0.2` beside a loopback holder can still start. Docker's wording differs, and so may its behaviour if the userland proxy or a rule is involved, so confirm it on your engine with a Python holder and `docker run -p`. If you see something else: success on the second line of the first block means your kernel or sysctls differ, so write that down.

**10. Write the case file.** One short file per case, prediction first. A template you fill from your own runs.

```bash
cat > "$WORK/case-file.md" <<'EOF'
# Case: <name>

Symptom, as users described it:
Prediction before testing (what each theory says I will see):
First command and its output:
The tell (what ruled the other theories out):
Cause:
Fix, and its scope (what else it changes):
Check that failed before and passes after:
What this lab could not show (Docker version, VM, firewall backend):
EOF
head -n 4 "$WORK/case-file.md"
```

Expected output (illustrative):

```text
# Case: <name>

Symptom, as users described it:
Prediction before testing (what each theory says I will see):
```

Fill one in for each case from your own output. If you see something else: an empty file means the closing `EOF` was indented, so paste it again at the start of the line. A line in the file reading "reproduced" should always say with Docker or in a namespace.

**11. Clean up.** Remove only what this lesson created.

```bash
docker rm -f nc50-quote nc50-loop nc50-api nc50-client nc50-control 2>/dev/null
docker network rm nc50-net nc50-mtu 2>/dev/null
[ -n "${AGENT_PID:-}" ] && kill "$AGENT_PID" 2>/dev/null
sleep 1
curl -s -m 2 -o /dev/null "http://${GW:-127.0.0.1}:58090/" && echo "listener on 58090 still up; find it with: ss -ltnp | grep ':58090 '" >&2
pair_down
mtu_down
T="${TMPDIR:-/tmp}"; T="${T%/}"
if [ -n "${WORK:-}" ] && [ -d "$WORK" ] && [ -f "$WORK/.nc50-lab" ]; then
  case "$WORK" in
    *..*) echo "WORK contains '..'; not removing anything" >&2 ;;
    "$T"/?*) rm -rf "$WORK" ;;
    *) echo "WORK is not under $T; not removing anything" >&2 ;;
  esac
else
  echo "WORK is unset or has no .nc50-lab marker; not removing anything" >&2
fi
unset -f nsx serve_in stop_serve pair_up pair_down mtu_up mtu_down 2>/dev/null
```

Expected output (illustrative):

```text
nc50-quote
nc50-loop
nc50-api
nc50-client
nc50-control
nc50-net
nc50-mtu
pair down
mtu lab down
```

If you see something else: `No such container` is fine for anything you skipped. Do the cleanup in the same shell you used for the exercises, since a new shell has no `WORK` and no helper functions, in which case remove the namespaces by hand with `sudo ip netns del` for each name starting `nc50-`, and delete the temporary directory yourself. Check with `ip netns list` and `docker ps -a --filter name=nc50-`.

## Common mistakes

- Reading `PORTS` in `docker ps` as proof the app answers. It shows the publish, not the listener.
- Checking from inside the container only. A loopback listener passes there and fails from everywhere else.
- Testing with `ping` and concluding that ports and names are fine. ICMP is not a port test, and a small ping says nothing about a path MTU.
- Treating a slow failure like a fast one. NXDOMAIN is an answer, and a timeout is silence.
- Using `localhost` on a dual-stack host. `curl` may try `::1` first, and an IPv4-only listener then looks intermittent.
- Switching to `--network host` to make a problem go away. It changes publishing and name resolution along with reachability.
- Publishing a database or an agent on all interfaces to get past a bind problem. Bind to the address that has to be reachable.
- Presenting a namespace result as a Docker result. Label every stand-in.

## Check your understanding

1. `docker port` shows `8000/tcp -> 127.0.0.1:58081` and the container's listener is on `127.0.0.1:8000`. Which of the two cases from the week is it, and what is the first check that tells them apart?
2. A container on a user-defined network resolves its neighbours' names but takes several seconds to fail on any other name. What does that say about the resolver chain?
3. Small requests succeed and a 200 KB response hangs at the same point each time. What does the `ping -M do` size sweep tell you, and why can TCP data fail on the reply direction while pings in the request direction pass?
4. Give two MTU fixes with different scopes and one cost for each.
5. A host agent listens on `127.0.0.1` and a container is refused. Name three ways to fix it, and the risk of each.
6. A hand-started process holds `0.0.0.0:PORT`. Why does a publish on `127.0.0.1:PORT` fail, and why does `docker ps` not show the holder?

> [!question]- Answers
>
> 1. Tuesday's loopback bind, not Monday's mismatch. Compare the map with the listener: here they agree on the container port, and the listener address is the fault. The check from inside passes while the check from outside fails.
> 2. Container names are answered by the embedded resolver, which needs no upstream. Other names are forwarded to the configured upstream, which is silent, so the client waits out its timeouts.
> 3. The sweep finds roughly the request-direction limit: the path MTU minus 28 bytes, approximately. The narrow link is on the way back to the client, where the server's large DF-marked TCP segments meet it, so requests pass and responses are dropped, and with ICMP blocked the sender never learns to shrink. Pings alone do not show this, because echo replies are sent without DF.
> 4. A per-network option affects only that network and needs the containers recreated. A host or router MSS clamp covers all TCP behind it and adds a firewall rule to own, which does nothing for UDP. The daemon `mtu` key covers only the default bridge; new user-defined bridges need `default-network-opts` on newer engines, and existing networks must be recreated, so check both keys for your version. A host uplink change is the widest option and affects everything else.
> 5. Bind to all interfaces (exposed to the whole network), bind to the bridge gateway address (needs the firewall to allow the bridge and depends on the bridge's address), or use the host network (drops isolation, `-p` and the embedded DNS).
> 6. A wildcard holder blocks every more specific bind on the port, which the kernel decides. The holder is not a container, so only the host's socket tools show it.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/trunk-based-development-and-branching-strategies-in-a-lab|Career 49: Trunk, GitHub flow and release branches in a git lab]]. Next optional lesson: [[learn/profiling-a-slow-python-script-in-a-lab|Career 51: Profiling a slow Python script in a lab: cProfile, sampling and a text flame graph]].

Related reading: [[learn/containers-under-the-hood|Containers 01]] for the namespaces the fallback relies on, [[learn/reading-packet-captures-with-tcpdump-in-a-lab|Career 46]] for capturing what these cases only infer, [[learn/tracing-a-request-through-a-kubernetes-cluster-in-a-lab|Career 35]] for NAT and veth pairs inside Kubernetes, [[learn/case-file-debugging-a-production-style-failure|Career 18]] for the case-file habit, and [[runbooks/network-troubleshooting-dns-mtu-tls-load-balancers]] for the path-MTU procedure on a managed cluster. Back to [[learn/index|the learning path]].

## Sources

- Docker documentation, Networking overview (https://docs.docker.com/engine/network/): network drivers and published ports.
- Docker documentation, Bridge network driver (https://docs.docker.com/engine/network/drivers/bridge/): user-defined bridges and the embedded DNS.
- Docker documentation, Packet filtering and firewalls (https://docs.docker.com/engine/network/packet-filtering-firewalls/): how published ports interact with host firewalls.
- Docker documentation, `dockerd` reference (https://docs.docker.com/reference/cli/dockerd/): the daemon's MTU setting.
- man7.org manual pages `ip-link(8)`, `ip-netns(8)`, `namespaces(7)` and `unshare(1)`: https://man7.org/linux/man-pages/
- RFC 1191, Path MTU Discovery (https://www.rfc-editor.org/rfc/rfc1191): the "fragmentation needed" message and the DF bit.
- RFC 5737, IPv4 Address Blocks Reserved for Documentation (https://www.rfc-editor.org/rfc/rfc5737): the `192.0.2.0/24` range.

The sources were not re-checked on 2026-12-03.

## Related

- [[learn/container-storage-networking-and-compose]]
- [[learn/running-and-debugging-containers]]
- [[learn/a-dns-and-tls-casebook-with-dig-curl-and-openssl]]
- [[learn/network-layers-tcp-and-udp]]
