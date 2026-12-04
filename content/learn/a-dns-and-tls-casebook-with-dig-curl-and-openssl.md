---
title: "Career 40: A casebook of five DNS and TLS failures in a local lab"
description: "Diagnose five invented DNS and TLS failures with dig, curl -v and openssl s_client against local certificates and a local resolver, and keep a case file."
type: guide
tags:
  - learning
  - networking
  - security
  - reliability
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: middle | Time: about 4 h | You need: [[learn/dns-resolution|Networking 03: DNS resolution end to end]], [[learn/http-and-tls|Networking 04: HTTP and TLS: requests, status codes, certificates and trust]] and [[learn/case-file-debugging-a-production-style-failure|Career 18: Debugging a production-style failure as a case file]] | Lab: Lab A (an Ubuntu 24.04 VM with `openssl`, `curl`, `bind9` and `bind9-dnsutils`); no internet and no cloud resources

> [!info] What was run, and what only read
> The certificate half was run: every `openssl` and `curl` command in exercises 2 and 6 to 9, and the chain checker in exercise 9, was run with OpenSSL 3.0.13 and curl 8.5.0 against a local `openssl s_server`, and the outputs for those exercises are copied from that run apart from serial numbers and dates. The DNS half was not run: `dig` and BIND were not available where this page was written, so the BIND settings, the `dig` output and every timing in exercises 3 to 5 follow the BIND 9 and `dig` manual pages and are illustrative. Exact error wording differs between OpenSSL and curl versions, so the scripts here match on exit codes and verify codes, not on text. Not verified: how AppArmor treats a `named` started from a temporary directory on your release (see the next note), how long `named` waits on a silent forwarder, and the exact `dig` text for a closed port. Check the pages in Sources for the version you run.

> [!warning] AppArmor and the DNS half
> On Ubuntu, `named` is normally confined by an AppArmor profile that allows writes only under a few directories such as `/var/cache/bind`, `/var/lib/bind` and `/run/named`, so the pid file and keys that these exercises put under `/tmp` may be denied. If `named` fails to start in exercise 3, that exercise gives a guarded fallback that builds the DNS directory under `/var/cache/bind` with `sudo`, and exercise 11 removes it. Treat the DNS half as needing that fallback until you have seen it start on your release. The certificate half needs no `sudo`.

> [!warning] Lab only
> Everything here listens on `127.0.0.1` and uses names under `.test` and addresses in `192.0.2.0/24`, which are reserved for testing and documentation. Do not point these commands at a shared resolver or a real domain. The lab never edits `/etc/resolv.conf`, `/etc/hosts` or the system trust store, and its keys live in a `mktemp` directory that exercise 11 deletes. The one exception is the packaged `bind9` service, which listens on all interfaces after `apt install`; disable it as the setup check says, and re-enable or purge it in exercise 11.

Most DNS and TLS bugs are not mysterious. They are ordinary faults that sit one layer away from where people look. The address is wrong on one of two servers, the certificate is right for the wrong name, a chain has one tired link. The difficulty is that every tool in the path has an opinion, `dig` and `getent` and `curl` and a browser can each say something different about the same name, and a tired person at 2 a.m. believes the first one that agrees with their theory.

This lesson is a casebook built from one invented week. A small team moved the service behind `app.test` to a new load balancer address and found five separate faults, one a day, each of which looked like something else. You will read the week first, with the decision points and what went wrong, and then reproduce each case locally with generated certificates and a pair of throwaway BIND instances, so that you see the real output and not only a description of it.

It is deliberately not a second DNS or TLS lesson. [[learn/dns-resolution]] already covers `getent` against `dig`, TTLs, `+trace`, search domains and negative caching, and [[learn/http-and-tls]] covers SNI, the chain, and the basic `curl` and `openssl` checks. Here those tools are the instruments, and the subject is the habit of predicting, testing and ruling out.

## What you will learn

- How to tell two authoritative servers that disagree from a caching problem, by comparing SOA serials instead of arguing about TTLs.
- How to separate SERVFAIL, NXDOMAIN, a refused connection and a timeout, and what each says about where the fault is.
- Why a client validates the name in the URL and not the CNAME target, and what that means for where a certificate must be fixed.
- Why a wildcard covers one label only, and the options when a name scheme goes two levels deep.
- Why a valid leaf can hide an expired intermediate, and how to check every certificate a server sends.
- How to write each case as a short case file, with the prediction first.

## The week, case by case

None of the people, hosts or timings here are real, and no figure is a measurement. The story exists to show where the decisions fall. The service is `app.test`. It had two authoritative name servers, `ns1` and `ns2`, a `www` alias, and a TLS front end that terminated for the whole estate. On Monday the team changed the address of the apex name from `192.0.2.10` to `192.0.2.20`.

### Monday: half the users see the new address

The symptom was the worrying kind, intermittent. A health check against `app.test` passed about half the time and failed about half the time, because it landed on the old address, which no longer answered. The first theory in the channel was caching, and it is a reasonable first theory. DNS answers are cached, the change had just been made, and "wait for the TTL" is advice that is right often enough to be dangerous.

The lead wrote a prediction before testing, which is the habit from the case-file lesson. If caching were the cause, a query that bypasses every cache should return the new address every time. So they asked each authoritative server directly with recursion off. One answered `192.0.2.20`. The other answered `192.0.2.10`. Both answers carried the `aa` flag, authoritative answer, and that is the trap. `aa` says "I am the authority for this zone". It does not say "my copy is current". The stale server was authoritative for a zone it had not updated.

The SOA record settled it, because it carries a serial number that the zone owner bumps on every change, and a secondary uses it to decide whether to transfer. The two servers reported different serials, the old one lower. In the story the cause was dull. The change had been made on one server, the notify and transfer had not reached the other, and nobody had checked.

The first dead end cost an hour. Someone lowered the TTL on the record to speed things up, which does nothing when the stale answer comes straight from the zone file of a server that has not updated. A lower TTL on the new zone is not read by a server that still has the old one.

The decision point was how to fix it. Reloading the stale server (or repairing the transfer) is the right repair, and it took minutes. The alternative, removing the stale server from the delegation until it caught up, avoids serving wrong answers sooner but halves the redundancy while resolvers wait out the delegation TTL, and it changes a record that lives in the parent zone, which is slower and less reversible. They reloaded. The change that stuck was procedural: every DNS change now ends with the SOA serial read from every name server in the NS set, and a mismatch is a failed change.

### Tuesday: "the name does not exist"

On Tuesday the platform team replaced the forwarder that the office resolver used for everything it did not own. The old forwarder host was switched off before the resolver's configuration was updated. From the office, `app.test` stopped resolving, and the message in the channel was "NXDOMAIN, someone deleted the record".

That diagnosis does not survive a look at the status line. An answer that says the name does not exist has `status: NXDOMAIN`, and it carries the zone's SOA in the authority section so that the answer can be cached. What the resolver returned was `status: SERVFAIL` with no answer and no SOA. SERVFAIL says the resolver could not get an answer. It tried and failed. It says nothing about whether the name exists.

Three failures look alike from an application and differ at the packet level, and the lab reproduces all three. A closed port gives an immediate refusal, because the host answers that nothing listens. A listener that never replies gives a timeout, because nothing comes back. A resolver that has asked someone and got nothing usable gives SERVFAIL, after however long it waited. Which of the three you have tells you which hop to look at. Here the resolver was fine and its upstream, one hop on, was gone.

The decision point was `forward only` against `forward first`. With `forward only`, the resolver asks the forwarder and only the forwarder, so a dead forwarder means failure, loudly and at once. With `forward first`, it asks the forwarder and, if that fails, tries to resolve the name itself from the root. In an estate that does not allow the resolver direct outbound DNS, the fallback tends to turn a fast failure into a slow one and still fail, which is the worst of both. In an estate that does allow it, it masks a dead forwarder indefinitely and nobody learns it is dead. They kept `forward only`, added a second forwarder to the list so that one failing is survivable, and wrote down that the real fix for the alarm is alerting on the resolver's SERVFAIL rate, which they had not yet built.

### Wednesday: `www` works in DNS and fails in TLS

`www.app.test` had been a CNAME to the load balancer's own name, `lb.app.test`, for as long as anyone remembered. The load balancer's certificate was issued for `lb.app.test`. On Wednesday a monitoring probe began to fail against `https://www.app.test` with a name-mismatch error. The certificate was valid, trusted and unexpired. The CNAME was correct. The probe still failed.

The team's first move was to reissue the certificate for `lb.app.test` in case it was damaged, then to re-check the CNAME, and both were wasted, because both were fine. The thing to take from the case is that a TLS client validates the name it was asked to connect to, the host in the URL, against the names in the certificate. It does not follow the CNAME and validate the target. DNS is how the client found an address and nothing more. The CNAME could point anywhere and the check would be the same.

Two decisions came out of it. The cheap fix is to add `www.app.test` to the certificate's SAN list, so the one certificate covers both names. The alternative is a separate certificate for `www`, which only makes sense if the two names are served by different systems or owners. They chose the first. They also considered making `www` an address record instead of a CNAME, to keep the alias from misleading the next person. It would not have changed the TLS result at all, which was the lesson they wanted written down, so they left the CNAME.

### Thursday: a wildcard that covers one label

A new tenant was given the name `a.b.app.test`, and the platform team pointed it at the load balancer, whose certificate they had recently replaced with one for `*.app.test`, on the grounds that a wildcard would cover everything. The first request failed with the same family of error as Wednesday.

A wildcard in a certificate matches exactly one label, and only in the left-most position. `*.app.test` matches `www.app.test` and `a.app.test`. It does not match `app.test` itself, and it does not match `a.b.app.test`, which has two labels where the wildcard stands for one. This is the rule in the service-identity standard that browsers and libraries follow (RFC 9525, which obsoletes RFC 6125). Edge cases differ between clients, so a wildcard that "works in my browser" at an unusual position is not evidence for a different client.

Someone's first instinct was `curl -k`, which would have made the symptom disappear and the next real problem invisible, so it did not go into a script. The options were to list `a.b.app.test` in the SAN, to add a second wildcard `*.b.app.test`, or to change the naming scheme so that tenants sit one label under `app.test`. A wildcard private key serves every name under it, so a leak costs more than one name's worth, and a second wildcard adds a second such key. Listing exact names is safest and needs a reissue for every new tenant, which an automated issuer makes cheap. They listed the names for now and put the naming scheme on the agenda.

### Friday: a valid leaf, and a chain that is not

On Friday a subset of clients began to fail on `www.app.test`, with a message that the certificate had expired. The monitoring script said the certificate was fine, with eleven months left. Both statements were true, and that was the confusing part.

The monitoring script read the leaf the server presented and ran `-checkend` on it. [[learn/http-and-tls]] has that check, in its expiry exercise, and for a leaf it is correct. It never looked at the intermediate. The server was still sending an old intermediate, long past its `notAfter`, in its chain, even though the leaf had been reissued by a newer intermediate. A client that builds the path from what the server sent saw an expired link and refused. A client that already had a newer intermediate cached from elsewhere might have built a different path and succeeded, which is why only some clients failed. Client behaviour varies, so treat that as a likely explanation and not a rule.

The dead end was the leaf. They renewed it, found the same failure, and lost a morning. What ended the chase was asking the server for everything it sends and reading the verification result at each depth, which names the depth that failed. Depth 0 is the leaf and depth 1 is its issuer, so a failure at depth 1 points straight at the intermediate.

The fix was to ship the correct chain. The better outcome was to change the monitor to loop over every certificate the server sends. The decision they argued about was where the bundle came from. Rebuilding it by hand on each server is how the old file survived, so the bundle is now produced in one place and copied, and the monitor is what proves the copy landed. Someone pointed out, fairly, that checking the chain a server sends does not check every chain a client might build, which is true, and is the reason the monitor has a second job: it also verifies the chain against the trust anchor with `openssl verify`.

### What would change on a second week

They would compare serials as part of the change, not after the complaint. They would alert on resolver SERVFAIL, since a dead forwarder looked like a missing record. They would check every name a service answers to against the certificate before a cutover, and they would monitor the whole chain. And they would write each of these as a case file the day it happened, because the team that reads a short case file in the next incident is the one that solves it in minutes.

## Reading the five side by side

| Case                     | What people said                  | First command                                            | The tell                                                          | Where the fault was                          |
| ------------------------ | --------------------------------- | -------------------------------------------------------- | ----------------------------------------------------------------- | -------------------------------------------- |
| 1. Two servers disagree  | "It is caching"                   | `dig @server -p PORT NAME A +norecurse`, once per server | Two different answers, both `aa`, and different SOA serials       | One authoritative server running an old zone |
| 2. Dead forwarder        | "The record was deleted"          | `dig @resolver NAME A`, then `dig @upstream NAME A`      | `SERVFAIL`, no SOA, and a refusal or timeout upstream             | The hop after the resolver                   |
| 3. CNAME and certificate | "The certificate is broken"       | `curl -v --resolve NAME:PORT:ADDR https://NAME:PORT/`    | Name mismatch on a certificate that is valid for the CNAME target | The certificate lacks the requested name     |
| 4. Wildcard depth        | "A wildcard covers everything"    | `openssl s_client ... -verify_hostname NAME`             | Verify code 62 for a name two labels deep                         | The SAN has no entry that matches            |
| 5. Expired intermediate  | "The certificate has a year left" | `openssl s_client -showcerts`                            | `certificate has expired` at depth 1                              | The chain the server sends                   |

One habit connects them: change the question until only one layer can answer it. `+norecurse` takes the cache out of the question. `--resolve` takes DNS out of the TLS question. `-showcerts` takes the leaf-only view away. A good test removes everything you are not asking about.

## Choices the lab asks you to make

### Which resolver to stand up

| Option                       | Pros                                                                                                                                       | Cons                                                                    | Use for                             |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------- | ----------------------------------- |
| BIND 9 on high ports         | Real SOA records, serials, the `aa` flag, forwarders and SERVFAIL; `named-checkconf` and `named-checkzone` catch mistakes before you start | More configuration, and it may be confined by AppArmor on Ubuntu        | Cases 1 and 2                       |
| `dnsmasq`                    | Quick to start                                                                                                                             | Does not model zone serials, and negative answers are not modelled here | Quick address tests only            |
| A small Python UDP responder | Full control of the response codes                                                                                                         | You write and maintain a DNS parser                                     | Only where BIND cannot be installed |

The lab uses BIND for the DNS cases, because they depend on the very things a stub leaves out. The main limit is that `dig -p` tests `dig` only. `getent`, `curl` and ordinary programs use the system resolver, which has no concept of a port, so the TLS cases do not use these servers at all. They use `curl --resolve`, which takes DNS out of the question. That keeps the two halves separate, so a TLS fault is never confused with a DNS one, and it means you never edit `/etc/resolv.conf`. `curl --connect-to` is an alternative that also rewrites the port. `--dns-servers` depends on how curl was built, so the lab avoids it.

### Certificates and the server

`openssl req -x509` makes the root and `openssl ca` makes the issuing certificates and leaves, because case 5 needs an intermediate whose dates are in the past and `openssl ca` accepts explicit start and end dates. `mkcert` is convenient, but the binary is a download and `mkcert -install` writes into the system trust store, which a reproducible offline lab should not do.

The server is `openssl s_server`, one process per certificate on its own port. It is less like production than nginx, a trade-off made on purpose: it needs no package, starts in a second, and shows exactly what it sends. The price is that it serves one certificate per port, so these cases do not exercise SNI selection, which [[learn/http-and-tls]] covers. If you prefer nginx, serve the same files from two server blocks, and the commands do not change.

## What this lab cannot show

Real resolvers cache, and the lab turns recursion off precisely so that you see the authority and not the cache. That is right for finding a stale server and wrong as a model of what users see, because their answers also depend on TTL, on which resolver they use and on how recently each one asked. A real forwarder failure has partial states too: one forwarder of two down, slow answers, truncation. The lab has one clean failure per case.

Trust is simpler in the lab. You pass `--cacert` and nothing else is in play, whereas real clients carry their own trust stores, may fetch missing intermediates or use ones they cached earlier, and differ on wildcard edge cases and on how strictly they treat expiry. A case that fails in the lab fails for the reason you see. A case that passes tells you only that this client, with this store, succeeded. [[patterns/private-ca-and-egress-proxy-trust]] is where the trust-store side is covered.

Finally, the lab has no load balancer, no health checks and no real zone transfer, so whether a notify reaches a secondary is something you read from the production servers, not from here.

## When a casebook is overkill

For a one-off fault on a single host, a casebook is more ceremony than it earns. Run `dig` against the authority, run `curl -v`, read the verify code, fix it. The case-file habit pays when the fault is intermittent, when several people have a theory, or when the same shape of fault will return.

Rebuilding BIND in a lab to study something the real environment can answer with a read-only query is wasted effort: the SOA serial on each production name server costs nothing and is better evidence than any simulation. None of these techniques belong against systems you do not own, and a lab pass does not certify a production chain, so check the server you actually run.

## Hands-on exercises

Run these in Lab A. They are zsh and Bash compatible, none uses `set -e` or `set -u` in your shell, and loops are bounded. TLS outputs come from a real run and differ in serial numbers, dates and process IDs. DNS outputs are illustrative. In zsh, starting a background process prints a job line such as `[1] 4321`; ignore it. The leading `$` is not shown, and each block assumes the one before it ran in the same terminal. Code blocks sit under their list item, so strip that indentation if your editor keeps it when you paste: a zone file line and a closing `EOF` both care about leading spaces.

1. **Check the tools and the ports.** Make sure nothing already listens on the lab ports and the tools exist.

   ```bash
   for t in openssl curl dig named named-checkconf named-checkzone python3 ss; do
     command -v "$t" >/dev/null 2>&1 && echo "ok      $t" || echo "MISSING $t" >&2
   done
   openssl version
   curl --version | head -n 1
   ss -lntu | grep -E ':(530[12]|5311|5312|5398|5399|844[3-6])\b' && echo "WARNING: a lab port is already in use" >&2 || echo "lab ports are free"
   ```

   Expected output (abridged):

   ```text
   ok      openssl
   ok      curl
   ok      dig
   ...
   OpenSSL 3.0.13 30 Jan 2024 (Library: OpenSSL 3.0.13 30 Jan 2024)
   curl 8.5.0 (x86_64-pc-linux-gnu) libcurl/8.5.0 OpenSSL/3.0.13 ...
   lab ports are free
   ```

   If you see something else: `MISSING dig` or `named` means `sudo apt install bind9 bind9-dnsutils` (check `apt policy bind9` for the version you get). Installing `bind9` starts the packaged `named` service, a resolver listening on all interfaces, so stop it straight away with `sudo systemctl disable --now named`; the lab starts its own `named` on `127.0.0.1` only. A port in use means pick other numbers everywhere or stop what holds it. Read `resolvectl query app.test` once, to see how the stub resolver treats a `.test` name before the lab starts. The lab does not depend on the answer.

2. **Generate the certificates.** One root, two issuing certificates (one valid, one whose `notAfter` is in 2024) and four leaves. The `date -d` form is GNU `date`; on macOS use `date -u -v-1d` and `-v+30d`.

   ```bash
   LAB="$(mktemp -d)" && [ -n "$LAB" ] && [ -d "$LAB" ] && cd "$LAB" && echo "lab: $LAB" || { echo "lab setup failed; stop here" >&2; }
   ```

   Continue only if a line like `lab: /tmp/tmp.XXXXXXXXXX` printed. Without it, `LAB` may be empty and the next block would write keys into your current directory.

   ```bash
   [ -n "${LAB:-}" ] && [ "$PWD" = "$LAB" ] || { echo "not in the lab directory; stop here" >&2; false; }
   mkdir newcerts keys; : > index.txt; echo 1000 > serial

   cat > ca.cnf <<'EOF'
   [ ca ]
   default_ca = CA_default
   [ CA_default ]
   database = ./index.txt
   new_certs_dir = ./newcerts
   serial = ./serial
   default_md = sha256
   policy = pol
   unique_subject = no
   copy_extensions = none
   [ pol ]
   commonName = supplied
   [ v3_ica ]
   basicConstraints = critical,CA:TRUE,pathlen:0
   keyUsage = critical,keyCertSign,cRLSign
   subjectKeyIdentifier = hash
   authorityKeyIdentifier = keyid
   [ v3_leaf ]
   basicConstraints = critical,CA:FALSE
   keyUsage = critical,digitalSignature
   extendedKeyUsage = serverAuth
   subjectAltName = $ENV::SAN
   EOF

   openssl req -x509 -newkey rsa:2048 -nodes -keyout keys/root.key -out root.pem -days 30 -subj "/CN=Lab Root" \
     -addext "basicConstraints=critical,CA:TRUE" -addext "keyUsage=critical,keyCertSign,cRLSign" 2>/dev/null || echo "root failed" >&2

   mk_ica() {  # name startdate enddate
     openssl req -newkey rsa:2048 -nodes -keyout "keys/$1.key" -out "$1.csr" -subj "/CN=Lab $1" 2>/dev/null &&
     SAN="DNS:unused.test" openssl ca -batch -config ca.cnf -cert root.pem -keyfile keys/root.key -in "$1.csr" -out "$1.pem" \
       -extensions v3_ica -startdate "$2" -enddate "$3" -notext 2>/dev/null
   }
   mk_leaf() {  # name issuer san
     openssl req -newkey rsa:2048 -nodes -keyout "keys/$1.key" -out "$1.csr" -subj "/CN=$1" 2>/dev/null &&
     SAN="$3" openssl ca -batch -config ca.cnf -cert "$2.pem" -keyfile "keys/$2.key" -in "$1.csr" -out "$1.pem" \
       -extensions v3_leaf -days 30 -notext 2>/dev/null
   }

   mk_ica ica-ok "$(date -u -d '-1 day' +%Y%m%d%H%M%SZ)" "$(date -u -d '+30 days' +%Y%m%d%H%M%SZ)" || echo "ica-ok failed" >&2
   mk_ica ica-old 20240101000000Z 20240201000000Z || echo "ica-old failed" >&2
   mk_leaf lb    ica-ok  "DNS:lb.app.test"                     || echo "lb failed" >&2
   mk_leaf wild  ica-ok  "DNS:*.app.test"                      || echo "wild failed" >&2
   mk_leaf www   ica-ok  "DNS:www.app.test,DNS:lb.app.test"    || echo "www failed" >&2
   mk_leaf stale ica-old "DNS:www.app.test"                    || echo "stale failed" >&2
   ls *.pem
   ```

   Expected output:

   ```text
   ica-ok.pem
   ica-old.pem
   lb.pem
   root.pem
   stale.pem
   wild.pem
   www.pem
   ```

   Now define the three helpers used from here on: `serve` starts an `s_server` with a certificate and chain on a port, `stopall` stops every one, and `lab_curl` makes a request with DNS and any proxy variable taken out of the picture. Keep this terminal; a new one needs `LAB` set again.

   ```bash
   serve() {  # leaf issuer port
     [ -n "${LAB:-}" ] || { echo 'LAB is not set' >&2; return 1; }
     openssl s_server -accept "127.0.0.1:$3" -cert "$1.pem" -key "keys/$1.key" -cert_chain "$2.pem" -www >"srv-$3.log" 2>&1 &
     echo $! > "srv-$3.pid"
     sleep 1
   }
   stopall() {
     [ -n "${LAB:-}" ] || { echo 'LAB is not set' >&2; return 1; }
     for f in $(find "$LAB" -maxdepth 1 -name 'srv-*.pid'); do kill "$(cat "$f")" 2>/dev/null; rm -f "$f"; done
   }
   lab_curl() {  # name port
     [ -n "${LAB:-}" ] || { echo 'LAB is not set' >&2; return 1; }
     curl -sS -o /dev/null --noproxy '*' --cacert "$LAB/root.pem" --resolve "$1:$2:127.0.0.1" "https://$1:$2/"
     echo "curl exit=$?"
   }
   serve www ica-ok 8446
   lab_curl www.app.test 8446
   stopall
   ```

   Expected: `curl exit=0`, the baseline that a good chain and a covered name pass. If you see something else: exit 7 means the server is not up yet, so repeat after a second. An empty `ls` or `failed` lines mean a step failed; rerun the failing `mk_` line without `2>/dev/null` to read OpenSSL's message. The `--noproxy '*'` matters in sandboxes that export `HTTPS_PROXY`, where a proxy can capture the request and fail it with a confusing reset. Verify the chain offline as a cross-check:

   ```bash
   openssl verify -CAfile root.pem -untrusted ica-ok.pem -verify_hostname www.app.test www.pem
   ```

   Expected: `www.pem: OK`.

3. **Write and start two authoritative servers.** `ns1` (port 5301) has the new address and the newer serial. `ns2` (port 5302) was not updated. Both serve `app.test`, and neither recurses.

   ```bash
   DNS="$LAB/dns"; mkdir -p "$DNS"
   mkzone() {  # file serial apex-address
     cat > "$DNS/$1" <<EOF
   \$TTL 300
   @    IN SOA ns1.app.test. hostmaster.app.test. ( $2 3600 600 86400 300 )
   @    IN NS  ns1.app.test.
   ns1  IN A   127.0.0.1
   @    IN A   $3
   lb   IN A   192.0.2.30
   www  IN CNAME lb
   EOF
   }
   mkzone new.zone 2026120301 192.0.2.20
   mkzone old.zone 2026120201 192.0.2.10
   mkconf() {  # file port zonefile
     cat > "$DNS/$1" <<EOF
   options {
     directory "$DNS";
     listen-on port $2 { 127.0.0.1; };
     listen-on-v6 { none; };
     pid-file "$DNS/named-$2.pid";
     session-keyfile "$DNS/session-$2.key";
     managed-keys-directory "$DNS";
     recursion no;
     dnssec-validation no;
     notify no;
   };
   controls { };
   zone "app.test" { type primary; file "$DNS/$3"; };
   EOF
   }
   mkconf ns1.conf 5301 new.zone
   mkconf ns2.conf 5302 old.zone

   for z in new.zone old.zone; do named-checkzone app.test "$DNS/$z"; done
   for c in ns1.conf ns2.conf; do named-checkconf "$DNS/$c" && echo "$c ok"; done
   named -c "$DNS/ns1.conf" -f >"$DNS/ns1.log" 2>&1 &
   named -c "$DNS/ns2.conf" -f >"$DNS/ns2.log" 2>&1 &
   sleep 2
   ss -lntu | grep -E ':530[12]\b'
   ```

   Expected output (illustrative):

   ```text
   zone app.test/IN: loaded serial 2026120301
   OK
   zone app.test/IN: loaded serial 2026120201
   OK
   ns1.conf ok
   ns2.conf ok
   udp   UNCONN 0 0  127.0.0.1:5301  0.0.0.0:*
   tcp   LISTEN 0 10 127.0.0.1:5301  0.0.0.0:*
   udp   UNCONN 0 0  127.0.0.1:5302  0.0.0.0:*
   tcp   LISTEN 0 10 127.0.0.1:5302  0.0.0.0:*
   ```

   If you see something else: nothing listening means read `$DNS/ns1.log`. Permission denied on a file under `/tmp` is probably AppArmor confining `named`; confirm with `sudo dmesg | grep -i apparmor` or `sudo journalctl -k | grep -i 'apparmor.*named'`. Do not disable AppArmor for the lab. Move the DNS directory under `/var/cache/bind`, which the stock profile allows (check the profile on your release). That directory is `root:bind` and not writable by you, so this needs `sudo` once, with the path made by `mktemp` and handed to your user:

   ```bash
   pkill -u "$USER" -x named 2>/dev/null; sleep 1
   DNS="$(sudo mktemp -d -p /var/cache/bind)" && case "$DNS" in /var/cache/bind/tmp.*) sudo chown "$USER" "$DNS" && sudo chmod 0700 "$DNS" && echo "dns dir: $DNS" ;; *) echo "unexpected path: $DNS; stop here" >&2; false ;; esac
   ```

   Then rerun everything in this exercise from `mkzone new.zone` onward; the functions use `$DNS`, so nothing else changes. Exercise 11 removes this directory with a guarded `sudo rm -rf`. Define a small reader that keeps only the lines that matter:

   ```bash
   dq() { dig +norecurse +time=2 +tries=1 "$@" | grep -E '^;; ->>HEADER|^;; flags|^[a-z]'; }
   ```

4. **Case 1: two servers, one stale.** Write the prediction first: if this is caching, both servers return the same address, because neither caches. Then test.

   ```bash
   for p in 5301 5302; do echo "== server on $p"; dq @127.0.0.1 -p "$p" app.test A; done
   for p in 5301 5302; do printf "serial on %s: " "$p"; dig @127.0.0.1 -p "$p" app.test SOA +short +norecurse | awk '{print $3}'; done
   ```

   Expected output (illustrative):

   ```text
   == server on 5301
   ;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 31844
   ;; flags: qr aa; QUERY: 1, ANSWER: 1, AUTHORITY: 1, ADDITIONAL: 2
   app.test.		300	IN	A	192.0.2.20
   app.test.		300	IN	NS	ns1.app.test.
   ns1.app.test.		300	IN	A	127.0.0.1
   == server on 5302
   ;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 5127
   ;; flags: qr aa; QUERY: 1, ANSWER: 1, AUTHORITY: 1, ADDITIONAL: 2
   app.test.		300	IN	A	192.0.2.10
   app.test.		300	IN	NS	ns1.app.test.
   ns1.app.test.		300	IN	A	127.0.0.1
   serial on 5301: 2026120301
   serial on 5302: 2026120201
   ```

   The authority and additional lines are the zone's NS record and its glue address, which BIND adds to an answer by default; they are the same on both servers. The prediction is falsified: the answers differ, so something other than a cache is involved. Both carry `aa`, so authority is not freshness. The lower serial names the stale server. Fix it the way a transfer would, by loading the new zone, and then check again:

   ```bash
   cp "$DNS/new.zone" "$DNS/old.zone"
   kill -HUP "$(cat "$DNS/named-5302.pid")"
   sleep 2
   for p in 5301 5302; do printf "serial on %s: " "$p"; dig @127.0.0.1 -p "$p" app.test SOA +short +norecurse | awk '{print $3}'; done
   ```

   Expected: both lines show `2026120301`. If you see something else: if 5302 still shows the old serial, read `$DNS/ns2.log` for a reload error, since `named` reloads on `SIGHUP`. Write the comparison as the last line of every DNS change, in a form a script can fail on:

   ```bash
   a="$(dig @127.0.0.1 -p 5301 app.test SOA +short +norecurse | awk '{print $3}')"
   b="$(dig @127.0.0.1 -p 5302 app.test SOA +short +norecurse | awk '{print $3}')"
   [ -n "$a" ] && [ "$a" = "$b" ] && echo "serials match: $a" || echo "SERIAL MISMATCH or no answer: ns1=$a ns2=$b" >&2
   ```

5. **Case 2: three kinds of "it did not answer".** A resolver on 5311 forwards only to port 5399, where nothing listens. A second on 5312 forwards only to 5398, where a socket is open and never replies. The silent socket stays open for 15 minutes, long enough for the whole exercise, and exercise 11 stops it.

   ```bash
   mkres() {  # file port forwarder-port
     cat > "$DNS/$1" <<EOF
   options {
     directory "$DNS";
     listen-on port $2 { 127.0.0.1; };
     listen-on-v6 { none; };
     pid-file "$DNS/named-$2.pid";
     session-keyfile "$DNS/session-$2.key";
     managed-keys-directory "$DNS";
     recursion yes;
     allow-recursion { 127.0.0.1; };
     forwarders { 127.0.0.1 port $3; };
     forward only;
     dnssec-validation no;
   };
   controls { };
   EOF
   }
   mkres res-dead.conf 5311 5399
   mkres res-silent.conf 5312 5398
   for c in res-dead.conf res-silent.conf; do named-checkconf "$DNS/$c" && echo "$c ok"; done
   named -c "$DNS/res-dead.conf" -f >"$DNS/res-dead.log" 2>&1 &
   named -c "$DNS/res-silent.conf" -f >"$DNS/res-silent.log" 2>&1 &
   python3 -I -c 'import socket, time; s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); s.bind(("127.0.0.1", 5398)); time.sleep(900)' &
   echo $! > "$DNS/silent.pid"
   sleep 2

   echo "--- NXDOMAIN, from the authority"; dq @127.0.0.1 -p 5301 nope.app.test A
   echo "--- refused, straight to the dead forwarder port"; dig @127.0.0.1 -p 5399 app.test A +tries=1 +time=2 2>&1 | grep -iE 'refused|timed out|no servers'
   echo "--- timeout, straight to the silent port"; dig @127.0.0.1 -p 5398 app.test A +tries=1 +time=2 2>&1 | grep -iE 'refused|timed out|no servers'
   echo "--- SERVFAIL, through the resolver whose forwarder is dead"
   time dig @127.0.0.1 -p 5311 app.test A +tries=1 +time=15 | grep -E '^;; ->>HEADER|^;; flags|^;; Query time'
   ```

   Expected output (illustrative; the exact wording of the two `dig` error lines and the query times differ by version and by your `named` timeouts):

   ```text
   --- NXDOMAIN, from the authority
   ;; ->>HEADER<<- opcode: QUERY, status: NXDOMAIN, id: 1209
   ;; flags: qr aa; QUERY: 1, ANSWER: 0, AUTHORITY: 1, ADDITIONAL: 1
   app.test.		300	IN	SOA	ns1.app.test. hostmaster.app.test. 2026120301 3600 600 86400 300
   --- refused, straight to the dead forwarder port
   ;; communications error to 127.0.0.1#5399: connection refused
   --- timeout, straight to the silent port
   ;; communications error to 127.0.0.1#5398: timed out
   --- SERVFAIL, through the resolver whose forwarder is dead
   ;; ->>HEADER<<- opcode: QUERY, status: SERVFAIL, id: 40412
   ;; flags: qr rd ra; QUERY: 1, ANSWER: 0, AUTHORITY: 0, ADDITIONAL: 1
   ;; Query time: 3 msec
   ```

   Read the contrast. NXDOMAIN has an SOA in the authority section and means the name does not exist. SERVFAIL has no SOA and says nothing about the name. A refusal is immediate and points at the port, and a timeout points at a listener that is not answering. Then repeat the SERVFAIL query against `-p 5312`, the silent forwarder, and compare the query time: it should be much longer, because the resolver waits before it gives up (how long depends on its settings, which the BIND manual describes). The flag line shows `rd ra` on the SERVFAIL answer, so the resolver answered; it is the upstream that failed. If you see something else: a quick answer from 5311 with data means the forwarder is not dead, so check nothing else uses 5399. If `dig` prints different words for a closed port, match on `refused` loosely and on the status line firmly.

   For the decision point, change `forward only` to `forward first` in `res-dead.conf`, run `named-checkconf`, send `kill -HUP "$(cat "$DNS/named-5311.pid")"`, and repeat the query. Expect SERVFAIL, possibly slower, depending on whether the VM has a default route: with a route that is blocked, the root queries time out, and without one they may fail at once as network unreachable. Either way the fallback cannot help here. Put the file back afterwards.

6. **Case 3: the CNAME target has the right certificate.** Look at the chain in DNS, then at TLS with DNS taken out.

   ```bash
   dig @127.0.0.1 -p 5301 www.app.test A +norecurse +noall +answer
   serve lb ica-ok 8443
   curl -v -o /dev/null --noproxy '*' --cacert root.pem --resolve www.app.test:8443:127.0.0.1 https://www.app.test:8443/ 2>&1 | grep -E '^\* SSL: |^curl:'
   lab_curl lb.app.test 8443
   openssl s_client -connect 127.0.0.1:8443 -servername www.app.test -CAfile root.pem -verify_hostname www.app.test </dev/null 2>&1 | grep -E 'verify error|Verify return code'
   ```

   Expected output:

   ```text
   www.app.test.		300	IN	CNAME	lb.app.test.
   lb.app.test.		300	IN	A	192.0.2.30
   * SSL: no alternative certificate subject name matches target host name 'www.app.test'
   curl: (60) SSL: no alternative certificate subject name matches target host name 'www.app.test'
   curl exit=0
   verify error:num=62:hostname mismatch
   Verify return code: 62 (hostname mismatch)
   ```

   (The `lb.app.test` request needs `--resolve` for that name, which `lab_curl` adds.) The same certificate passes for `lb.app.test` and fails for `www.app.test`, so the certificate is fine and the client is checking the name in the URL. Fix it by serving the certificate whose SAN lists both, and test again:

   ```bash
   stopall
   serve www ica-ok 8443
   lab_curl www.app.test 8443
   openssl x509 -in www.pem -noout -ext subjectAltName
   stopall
   ```

   Expected: `curl exit=0` and `DNS:www.app.test, DNS:lb.app.test`. If you see something else: exit 7 means the server is not listening yet. Exit 35 means an environment proxy or a TLS problem, so check the `--noproxy` flag is present. Match scripts on exit 60 and verify code 62, and not on the sentence.

7. **Case 4: a wildcard covers one label.** The wildcard certificate serves `a.app.test` and refuses `a.b.app.test` and the bare `app.test`.

   ```bash
   serve wild ica-ok 8444
   for n in a.app.test a.b.app.test app.test; do printf "%-14s " "$n"; lab_curl "$n" 8444 2>&1 | tail -n 1; done
   openssl s_client -connect 127.0.0.1:8444 -servername a.b.app.test -CAfile root.pem -verify_hostname a.b.app.test -verify_return_error </dev/null >out.txt 2>&1
   echo "s_client exit=$?"; grep -E 'verify error|Verify return' out.txt
   openssl s_client -connect 127.0.0.1:8444 -servername a.b.app.test -CAfile root.pem -verify_hostname a.b.app.test </dev/null >out.txt 2>&1
   echo "s_client exit without -verify_return_error=$?"; grep -E 'Verify return' out.txt
   openssl x509 -in wild.pem -noout -ext subjectAltName
   stopall
   ```

   Expected output:

   ```text
   a.app.test     curl exit=0
   a.b.app.test   curl exit=60
   app.test       curl exit=60
   s_client exit=1
   verify error:num=62:hostname mismatch
   s_client exit without -verify_return_error=0
   Verify return code: 62 (hostname mismatch)
   X509v3 Subject Alternative Name:
       DNS:*.app.test
   ```

   The second `s_client` run is the useful lesson: without `-verify_return_error` the handshake completes, the error is only reported, and the exit code is 0, so a script that checks `$?` alone passes a broken certificate. Add `-verify_return_error`, or read the `Verify return code` line. To fix the name scheme for `a.b.app.test`, issue a leaf with `mk_leaf multi ica-ok "DNS:a.b.app.test,DNS:*.b.app.test"`, serve it and request again, and write down why a second wildcard widens the damage of a key leak. If you see something else: `curl exit=0` for the deep name means you are serving a certificate that lists it, so check which file you passed.

8. **Case 5: a valid leaf behind an expired intermediate.**

   ```bash
   serve stale ica-old 8445
   lab_curl www.app.test 8445 2>&1 | grep -E '^curl: \(|^curl exit='
   echo "--- the leaf alone"
   openssl x509 -in stale.pem -noout -dates
   openssl s_client -connect 127.0.0.1:8445 -servername www.app.test </dev/null 2>/dev/null | openssl x509 -noout -checkend 0; echo "leaf-only checkend exit=$?"
   echo "--- the whole chain"
   openssl s_client -connect 127.0.0.1:8445 -servername www.app.test -CAfile root.pem -showcerts </dev/null 2>&1 | grep -E 'verify error|^Certificate chain|^ [0-9] s:|^   i:|Verify return'
   openssl verify -CAfile root.pem -untrusted ica-old.pem stale.pem; echo "verify exit=$?"
   stopall
   ```

   Expected output:

   ```text
   curl: (60) SSL certificate problem: certificate has expired
   curl exit=60
   --- the leaf alone
   notBefore=Dec  3 18:55:34 2026 GMT
   notAfter=Jan  2 18:55:34 2027 GMT
   Certificate will not expire
   leaf-only checkend exit=0
   --- the whole chain
   verify error:num=10:certificate has expired
   Certificate chain
    0 s:CN = stale
      i:CN = Lab ica-old
    1 s:CN = Lab ica-old
      i:CN = Lab Root
   Verify return code: 10 (certificate has expired)
   CN = Lab ica-old
   error 10 at 1 depth lookup: certificate has expired
   error stale.pem: verification failed
   verify exit=2
   ```

   This is the proof. The leaf passes its expiry check, because the check reads one certificate. The failing depth is 1, the issuer. Your dates will differ, the lab leaf dates being "now plus 30 days". If you see something else: `verify error:num=10` missing means the server did not send the old intermediate, so check that `serve` named `ica-old`.

9. **Check every certificate a server sends.** This script replaces the leaf-only check. It reads the whole chain from the server, checks each certificate against a warning window and exits non-zero on any failure, so it can run from cron or CI.

   ```bash
   cat > "$LAB/check-chain.sh" <<'EOF'
   #!/usr/bin/env bash
   # check-chain.sh HOST PORT SERVERNAME [DAYS]
   # Exit 0: every certificate the server sends is valid for DAYS more days. 1: one is not. 2: usage or connection problem.
   set -Eeuo pipefail

   usage() { echo "usage: ${0##*/} HOST PORT SERVERNAME [DAYS]" >&2; }
   [ "$#" -ge 3 ] && [ "$#" -le 4 ] || { usage; exit 2; }
   host="$1"; port="$2"; name="$3"; days="${4:-14}"
   case "$port" in ''|*[!0-9]*) echo "port must be a number" >&2; exit 2 ;; esac
   case "$days" in ''|*[!0-9]*) echo "DAYS must be a number" >&2; exit 2 ;; esac

   tmp="$(mktemp -d)"
   trap 'rm -rf "$tmp"' EXIT

   timeout 10 openssl s_client -connect "$host:$port" -servername "$name" -showcerts </dev/null >"$tmp/out.txt" 2>/dev/null || true
   awk -v dir="$tmp" '/-----BEGIN CERTIFICATE-----/{n++; f=sprintf("%s/cert-%02d.pem", dir, n)} f{print > f} /-----END CERTIFICATE-----/{f=""}' "$tmp/out.txt"

   count=0; bad=0
   for pem in "$tmp"/cert-*.pem; do
     [ -e "$pem" ] || { echo "no certificate received from $host:$port" >&2; exit 2; }
     count=$((count + 1))
     subj="$(openssl x509 -noout -subject -in "$pem" | sed 's/^subject= *//')"
     end="$(openssl x509 -noout -enddate -in "$pem" | sed 's/^notAfter=//')"
     if openssl x509 -noout -checkend "$((days * 86400))" -in "$pem" >/dev/null; then
       echo "ok       depth $((count - 1)) $subj (until $end)"
     else
       echo "EXPIRING depth $((count - 1)) $subj (until $end)"
       bad=$((bad + 1))
     fi
   done
   echo "$count certificate(s) checked, $bad failing"
   [ "$bad" -eq 0 ]
   EOF
   serve stale ica-old 8445
   serve www ica-ok 8446
   bash "$LAB/check-chain.sh" 127.0.0.1 8445 www.app.test; echo "exit=$?"
   bash "$LAB/check-chain.sh" 127.0.0.1 8446 www.app.test; echo "exit=$?"
   bash "$LAB/check-chain.sh" 127.0.0.1 8446 www.app.test 60; echo "exit=$?"
   bash "$LAB/check-chain.sh" 127.0.0.1 8999 www.app.test; echo "exit=$?"
   stopall
   ```

   Expected output:

   ```text
   ok       depth 0 CN = stale (until Jan  2 18:55:51 2027 GMT)
   EXPIRING depth 1 CN = Lab ica-old (until Feb  1 00:00:00 2024 GMT)
   2 certificate(s) checked, 1 failing
   exit=1
   ok       depth 0 CN = www (until Jan  2 18:55:51 2027 GMT)
   ok       depth 1 CN = Lab ica-ok (until Jan  2 18:55:49 2027 GMT)
   2 certificate(s) checked, 0 failing
   exit=0
   EXPIRING depth 0 CN = www (until Jan  2 18:55:51 2027 GMT)
   EXPIRING depth 1 CN = Lab ica-ok (until Jan  2 18:55:49 2027 GMT)
   2 certificate(s) checked, 2 failing
   exit=1
   no certificate received from 127.0.0.1:8999
   exit=2
   ```

   The third run asks for 60 days of margin against certificates with 30, so both fail, which proves the window works. The fourth shows that "nothing to check" is a failure, not a pass. The root is not in the chain a server sends, so it is not checked here; trust anchors have their own lifecycle. The script checks the chain the server sends, not every chain a client could build, so pair it with `openssl verify -CAfile root.pem -untrusted ica.pem leaf.pem`. If you see something else: a shell that complains about `pipefail` is not Bash, so run it as shown with `bash`.

10. **Keep a case file.** A template per case, written before the first test and filled as you go. Keep it in the ticket in real life.

    ```bash
    cat > "$LAB/case-file.md" <<'EOF'
    # Case: <short name>

    ## Symptom (what was seen, by whom, where, since when)
    ## Prediction (written before the first test: if X is true I will see A; if false, B)
    ## Hypotheses and the one-command test for each
    ## Dead ends (what was tried and why it was wrong)
    ## Root cause (one layer, one sentence)
    ## Fix
    ## Verification (the command, and its output after the fix)
    ## What would have caught it earlier (a check, an alert, a step in the change)
    EOF
    head -n 3 "$LAB/case-file.md"
    ```

    Expected output:

    ```text
    # Case: <short name>

    ## Symptom (what was seen, by whom, where, since when)
    ```

    Write one for each of the five cases from your own runs, and put the SOA-serial comparison from exercise 4 and the chain check from exercise 9 under "What would have caught it earlier". If you see something else: an empty file means the closing `EOF` was indented; paste it with `EOF` at the start of its line.

11. **Clean up.** Stop the lab processes, confirm the ports are free and remove only the directory this lesson made.

    ```bash
    stopall
    for f in $(find "$DNS" -maxdepth 1 \( -name 'named-*.pid' -o -name 'silent.pid' \) 2>/dev/null); do kill "$(cat "$f")" 2>/dev/null; done
    sleep 2
    ss -lntu | grep -E ':(530[12]|5311|5312|5398|5399|844[3-6])\b' && echo "WARNING: a lab port is still in use" >&2 || echo "lab ports are free"
    case "${DNS:-}" in /var/cache/bind/tmp.*) [ -d "$DNS" ] && sudo rm -rf "$DNS" ;; esac
    case "${LAB:-}" in */tmp.*) [ -d "$LAB" ] && rm -rf "$LAB" ;; *) echo "LAB is not a mktemp path; not removing anything" >&2 ;; esac
    cd "$HOME"
    unset LAB DNS
    # undo the setup-check change to the packaged service: pick one
    # sudo systemctl enable --now named      # keep bind9 and run it again
    # sudo apt purge bind9 bind9-dnsutils    # remove it (if you installed it only for this lab)
    unset -f serve stopall lab_curl mk_ica mk_leaf mkzone mkconf mkres dq
    curl -sS -o /dev/null -w '%{http_code}\n' --max-time 5 http://127.0.0.1:1/ || true
    ```

    Expected output (the last two lines are a refusal, which proves only that the system `curl` still runs):

    ```text
    lab ports are free
    curl: (7) Failed to connect to 127.0.0.1 port 1 after 0 ms: Couldn't connect to server
    000
    ```

    If you see something else: a port still in use means a process survived, so find it with `ss -lntup` and stop only the lab one. In a new shell `LAB` is empty and the guard removes nothing, so delete the directory from exercise 2 by hand. If the DNS directory was under `/var/cache/bind`, remove that `tmp.*` directory with `sudo rm -rf` after checking its path by eye. Nothing in the lab touched `/etc/resolv.conf`, `/etc/hosts` or the trust store, so there is nothing to restore there.

## Common mistakes

- Reading `aa` as "current". It says the server is the authority for the zone, not that its copy is up to date. Compare the SOA serials on every name server.
- Lowering a TTL to fix a stale authoritative server. The TTL is read from the zone a server holds, and a server running the old zone never sees the new one.
- Treating SERVFAIL as "the name does not exist". NXDOMAIN carries an SOA and means the name is absent. SERVFAIL means the resolver could not get an answer, so look one hop upstream.
- Testing TLS through a changing DNS path. Use `curl --resolve` so that DNS is out of the question, and test DNS with `dig` against the specific server.
- Expecting `dig` to follow `/etc/hosts` or the search list, or expecting `getent` to know a port. `dig` ignores `/etc/hosts` and does not use the search list unless you pass `+search`.
- Checking the CNAME target's certificate. The client validates the name in the URL.
- Expecting a wildcard to match any depth, or the bare name. It matches one label in the left-most position.
- Using `curl -k` to make a case go away. It hides the fault and trains the habit. Fix the name, the chain or the trust.
- Trusting `s_client`'s exit code. Without `-verify_return_error` it can exit 0 on a failed verification. Read `Verify return code`.
- Using `echo | openssl s_client`. Use `</dev/null`. Forgetting `-servername` shows the default certificate and sends you down a false trail.
- Checking only the leaf for expiry. Loop over every certificate the server sends.
- Testing against real public names with no internet. The timeouts look like faults. Use `.test` names and `192.0.2.0/24`.
- Leaving a lab `named`, an `s_server` or an edited `/etc/resolv.conf` behind. Confirm the ports with `ss -lntup`, and never edit system files for a lab.

## Check your understanding

1. Two authoritative servers return different A records, and both carry `aa`. What do you compare first, and why is `aa` not evidence of freshness?
2. `dig` shows SERVFAIL through a resolver. How do you tell a dead forwarder from a broken zone, and what does NXDOMAIN carry that SERVFAIL does not?
3. A leaf's `notAfter` is next year and curl exits 60 with an expired message. What do you check next, and which command proves it?
4. Why does `*.app.test` not match `a.b.app.test`, and which SAN changes fix it?
5. `www` is a CNAME to a host whose certificate is valid. Why does the client still fail, and what is the smallest fix?
6. An `s_client` run reports `Verify return code: 62` and still exits 0. Why, and what do you change in a script?

> [!question]- Answers
>
> 1. The SOA serial on each server. `aa` only says the server is authoritative for the zone it holds, which may be an old copy, so the lower serial marks the stale one.
> 2. Query the upstream directly: a refusal or timeout there points at the forwarder, while a broken zone gives a failure at the authority. NXDOMAIN carries the zone's SOA in the authority section and means the name does not exist; SERVFAIL has none and says nothing about the name.
> 3. The rest of the chain. `openssl s_client -showcerts` shows the verify error at the depth that failed, and `openssl verify -untrusted` or the chain checker repeats it. The leaf-only expiry check passes because it reads one certificate.
> 4. A wildcard matches one label in the left-most position, and `a.b.app.test` has two labels where it stands for one. List `a.b.app.test` itself, or add `*.b.app.test`, or change the scheme so tenants sit one label below `app.test`.
> 5. The client validates the name it requested, not the CNAME target, so the certificate must list `www.app.test`. Add it to the SAN; changing the CNAME or the target's certificate does nothing.
> 6. Without `-verify_return_error` the handshake continues and the error is only reported. Add the flag so a failed verification fails the command, or parse the `Verify return code` line.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/metrics-that-lie-averages-percentiles-and-cardinality|Career 39: How averages, windows, percentiles and missing data mislead dashboards]]. Next optional lesson: [[learn/automating-a-boring-task-safely|Career 41: Deciding whether to automate a repetitive task, and doing it safely]].

Senior reading: [[runbooks/network-troubleshooting-dns-mtu-tls-load-balancers]] for the layered procedure on a live system, [[runbooks/tls-certificate-renewal]] for renewals and what to check afterwards, [[runbooks/gke-dns-failures-kube-dns-and-nodelocal]] when the resolver is inside a cluster, and [[patterns/private-ca-and-egress-proxy-trust]] for getting a private CA trusted in containers and runtimes. The hosts-file case, where a name points at a dead address and curl times out, is in [[learn/load-balancers-firewalls-and-network-troubleshooting]]. Back to [[learn/index|the learning path]].

## Sources

- RFC 6761, Special-Use Domain Names (https://www.rfc-editor.org/rfc/rfc6761): the reserved `.test` name.
- RFC 5737, IPv4 Address Blocks Reserved for Documentation (https://www.rfc-editor.org/rfc/rfc5737): `192.0.2.0/24`.
- RFC 2606, Reserved Top Level DNS Names (https://www.rfc-editor.org/rfc/rfc2606): reserved names, and why `example.com` is not for an offline lab.
- RFC 9525, Service Identity in TLS (https://www.rfc-editor.org/rfc/rfc9525), which obsoletes RFC 6125 (https://www.rfc-editor.org/rfc/rfc6125): the single-label wildcard rule.
- RFC 5280, Internet X.509 PKI Certificate and CRL Profile (https://www.rfc-editor.org/rfc/rfc5280): path validation and validity periods.
- RFC 2308, Negative Caching of DNS Queries (https://www.rfc-editor.org/rfc/rfc2308): the SOA in an NXDOMAIN answer.
- BIND 9 Administrator Reference Manual (https://bind9.readthedocs.io/): `forwarders`, `forward only` and `forward first`, `named-checkconf` and `named-checkzone`.
- OpenSSL documentation (https://docs.openssl.org/): `openssl-s_client`, `openssl-s_server`, `openssl-x509`, `openssl-req`, `openssl-ca` and `openssl-verify`, including the verify codes.
- curl manual (https://curl.se/docs/manpage.html): `--resolve`, `--connect-to`, `--noproxy`, `--cacert` and the exit codes.
- dig manual page (`man dig` on your machine, or the ISC `dig` page at https://bind9.readthedocs.io/; not re-checked): `+norecurse`, `+short`, `-p` and `+tries`.
- Ubuntu packages `bind9` and `bind9-dnsutils` (https://packages.ubuntu.com/): versions for your release.

The OpenSSL and curl behaviour was run on 2026-12-03 with OpenSSL 3.0.13 and curl 8.5.0; the DNS behaviour and the sources were not re-checked on that date.

## Related

- [[learn/dns-resolution]]
- [[learn/http-and-tls]]
- [[learn/case-file-debugging-a-production-style-failure]]
- [[runbooks/tls-certificate-renewal]]
