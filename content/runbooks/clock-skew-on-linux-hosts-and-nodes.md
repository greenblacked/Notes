---
title: Clock skew on Linux hosts and nodes
description: Recognise a wrong system clock, check time sync with timedatectl and chrony, fix the time source safely, alert on clock offset and roll back a bad change.
type: runbook
tags:
  - runbooks
  - linux
  - gcp
  - reliability
  - observability
created: 2026-12-02
modified: 2026-12-02
draft: false
---

Many security checks compare timestamps: a certificate is valid from `notBefore` to `notAfter`, a JWT carries `exp` and `nbf`, a signed URL has an expiry, and a lease has a renewal deadline. When a host's clock drifts or is stepped, these checks fail in ways that look like a certificate, an identity or a network problem. This runbook finds the skewed clock, fixes the time source and prevents a repeat.

> [!info] Scope and verification
> Written for Linux hosts and VMs that use chrony or systemd-timesyncd, including Compute Engine VMs and GKE nodes. The commands were not run for this note, and the note is not marked `verified`. Unit names and file paths differ by distribution. The default time source on Compute Engine and GKE, and what you may change on a managed node, must be checked in the current Google Cloud documentation before you edit anything.

## When to use

- TLS errors that say a certificate is "not yet valid" or "expired", while the certificate on the server is fine (see [[http-and-tls]] and [[tls-certificate-renewal]]).
- OIDC or JWT rejections mentioning `exp`, `nbf` or `iat`, token exchange failures, and signed-URL or request-signature errors (`RequestTimeTooSkewed` style messages).
- Kerberos-style "clock skew too great" errors, or a TOTP code that is always rejected for one machine.
- Leader election flapping, leases lost without load, or a Kubernetes webhook that fails on certificate dates (see [[admission-webhook-certificate-expiry]]).
- Log lines from different hosts that appear in the wrong order during an incident.

If the clock is correct everywhere, use another runbook; this one only applies when at least one host's time is wrong or unsynchronised.

## Preconditions

- Shell access to the host (see [[gce-vm-ssh-access-recovery]] if SSH is the problem), and `sudo`.
- A trusted reference: your own laptop's synchronised clock, or the `Date` header of a well-run HTTPS endpoint.
- An incident or change record before you step the clock on a production host.

```bash title="variables"
HOST=app-vm-1                         # change: the host you are checking
ZONE=europe-west1-b                   # change: its zone, for gcloud
PROJECT=example-project               # change: your project
```

## Steps

### 1. Confirm the skew from outside

Compare the host with a reference, not with itself.

```bash
date -u +%Y-%m-%dT%H:%M:%SZ
gcloud compute ssh "$HOST" --zone "$ZONE" --project "$PROJECT" --tunnel-through-iap \
  --command 'date -u +%Y-%m-%dT%H:%M:%SZ'
curl -sI https://www.example.com | grep -i '^date:'
```

A difference of a second or two is network latency. Tens of seconds or more is skew.

On a GKE node, compare the node with your workstation using a node debug pod. The kernel clock is shared by the node, so `date` in the pod shows the node's time.

```bash
NODE=gke-prod-pool-1-abcd1234-wxyz     # change: a node name from `kubectl get nodes`
date -u +%Y-%m-%dT%H:%M:%SZ
kubectl debug node/"$NODE" -it --image=busybox:1.36 -- date -u +%Y-%m-%dT%H:%M:%SZ

# Delete the debug pod it leaves behind
kubectl get pods -o name | grep "^pod/node-debugger-$NODE" | xargs -r kubectl delete
```

Compare several nodes: if only one node is wrong, it is a node problem; if all are wrong by the same amount, suspect the time source for the whole pool or the reference you compared with.

### 2. Check the synchronisation service

```bash
timedatectl status
```

Read two lines: `System clock synchronized: yes` and `NTP service: active`. If the first says `no`, the clock is not being disciplined. Then find which service does it:

```bash
systemctl is-active chrony chronyd systemd-timesyncd 2>/dev/null
```

Debian and Ubuntu name the chrony unit `chrony`, Red Hat family systems `chronyd`. Only one of chrony and systemd-timesyncd should be active.

### 3. Inspect chrony

```bash
chronyc tracking
chronyc sources -v
chronyc sourcestats
```

- In `tracking`, `System time` is the current offset from the reference; `Leap status : Normal` means synchronised; `Stratum` of `0` or no reference line means no usable source.
- In `sources`, `^*` is the selected source, `^+` an acceptable one, `^?` unreachable or unusable, and `^x` a source chrony thinks is a falseticker. No `^*` means no sync.

For systemd-timesyncd:

```bash
timedatectl timesync-status
journalctl -u systemd-timesyncd --since "1 hour ago" --no-pager
```

### 4. Find why a source is unusable

```bash
sudo ss -ulpn | grep -E ':123\b' || true
sudo grep -vE '^\s*(#|$)' /etc/chrony/chrony.conf 2>/dev/null || sudo grep -vE '^\s*(#|$)' /etc/chrony.conf
journalctl -u chrony -u chronyd --since "1 hour ago" --no-pager
```

Common causes: the configured server name does not resolve (check DNS, see [[network-troubleshooting-dns-mtu-tls-load-balancers]]), outbound UDP port 123 is blocked by a firewall rule or an egress policy, the host is a container that cannot change the clock, or two time services fight each other.

### 5. Fix the time source

The time source is a platform decision, and Compute Engine has documentation for its recommended configuration. Read the current Google Cloud page on configuring NTP for VMs first, and use the server name it gives. Do not guess an address.

If that page says a different source is acceptable, set it in chrony as a `server` line with `iburst`. Do not mix sources that handle leap seconds differently (a "smeared" source with an unsmeared one), because the offsets between them confuse the selection. Use one family of sources.

```bash
# Back up the active file first (the path differs by distribution)
CONF=/etc/chrony/chrony.conf; [ -f "$CONF" ] || CONF=/etc/chrony.conf
sudo cp -a "$CONF" "$CONF.bak.$(date +%Y%m%d%H%M%S)"

# Edit the server or pool lines to the documented source
sudoedit "$CONF"

# Apply
sudo systemctl restart chrony 2>/dev/null || sudo systemctl restart chronyd
sleep 10
chronyc sources -v
```

If the offset is large and chrony will not correct it quickly, step the clock once. A step moves time abruptly, which can break running software (timers fire early, lease holders expire, database transactions see time go backwards). On a production host, drain it first.

```bash
# On a load-balanced host: remove it from rotation, then
sudo chronyc makestep
chronyc tracking
```

If the host runs systemd-timesyncd and not chrony, set the source in `/etc/systemd/timesyncd.conf` (or a drop-in under `/etc/systemd/timesyncd.conf.d/`) with `NTP=` and restart the service. On GKE nodes, the node image and its time configuration are managed by Google; do not hand-edit them. Replace the node (recreate the node pool VM) instead, and open a support case if a managed node's clock is wrong.

### 6. Re-run what failed

Retry the TLS call, the token exchange or the job that raised the first error, and confirm it works. Check the services that cached a failure (a token cache, a webhook that failed its health check) and restart those that do not retry.

## Validation

```bash
timedatectl status | grep -E 'synchronized|NTP service'
chronyc tracking | grep -E 'System time|Leap status|Stratum'
```

Expected: `System clock synchronized: yes`, `NTP service: active`, `Leap status : Normal`, and a `System time` of a few milliseconds. Compare once more with the reference from step 1.

## Rollback

If the new time source made things worse (no `^*` source, a growing offset, new errors):

```bash
CONF=/etc/chrony/chrony.conf; [ -f "$CONF" ] || CONF=/etc/chrony.conf
ls -1t "$CONF".bak.* | head -3
sudo cp -a "$(ls -1t "$CONF".bak.* | head -1)" "$CONF"
sudo systemctl restart chrony 2>/dev/null || sudo systemctl restart chronyd
chronyc sources -v
```

A clock step cannot be undone, but stepping back is rarely needed: if the step made the time wrong, set the correct source and step again. If a service misbehaved after a step, restart it. If a managed instance group's template carried the bad configuration, revert the template and roll the group; do not fix hosts one by one.

## Prevention

Standardise one time source per platform and bake it into the image (see [[0040-golden-base-images-owned-by-platform]] and [[linux-host-hardening-with-chef-and-inspec]]), and alert on offset. With node_exporter's timex collector, the metrics are `node_timex_offset_seconds` and `node_timex_sync_status`; check the names against the exporter version you run.

```yaml title="clock-offset-alerts.yaml"
groups:
  - name: clock
    rules:
      - alert: NodeClockOffsetHigh
        expr: abs(node_timex_offset_seconds) > 0.05
        for: 10m
        labels:
          severity: ticket
          team: team-platform # change: the team that owns the hosts
          service: node-clock # change: the service name used in your routing
        annotations:
          summary: "Clock offset above 50 ms on {{ $labels.instance }}"
          runbook_url: "https://runbooks.example.com/linux/clock-skew" # change: where you publish this runbook
      - alert: NodeClockNotSynchronised
        expr: node_timex_sync_status == 0
        for: 15m
        labels:
          severity: ticket
          team: team-platform # change: the team that owns the hosts
          service: node-clock # change: the service name used in your routing
        annotations:
          summary: "Clock not synchronised on {{ $labels.instance }}"
          runbook_url: "https://runbooks.example.com/linux/clock-skew" # change: where you publish this runbook
```

The thresholds are starting points. A webhook or JWT with a 60-second tolerance fails only when skew exceeds 60 s, so a 50 ms offset is an early ticket, not a page. Choose the paging threshold below the tightest tolerance you depend on. Follow [[alert-and-runbook-standard]] for severity and ownership.

## Troubleshooting

| Symptom                                          | Likely cause and fix                                                                                                          |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| `System clock synchronized: no`, service active  | No reachable source. Check `chronyc sources`, DNS and UDP 123 egress.                                                         |
| `chronyc: command not found`                     | The host uses systemd-timesyncd, or chrony is not installed. Use `timedatectl timesync-status`.                               |
| Two NTP services active                          | Disable one (`systemctl disable --now systemd-timesyncd` when chrony is the standard) and restart the other.                  |
| Offset is large after resume from a VM migration | Live migration or a paused VM can leave the clock behind. Run `chronyc makestep` after draining the host.                     |
| Sources show `^?` for every server               | Egress filtered, or the name does not resolve. Check firewall rules and the resolver.                                         |
| A VM image works in one cloud and not another    | The image carries the other cloud's time server. Make the time source part of the image per platform.                         |
| Clock correct, errors continue                   | The error is not skew. Look at the certificate's real dates with `openssl s_client`, at token claims, or at a cached failure. |

## Related

- [[http-and-tls]]: how certificate validity is checked.
- [[tls-certificate-renewal]]: certificates that really have expired.
- [[admission-webhook-certificate-expiry]]: a skew-like failure with a different cause.
- [[linux-services-packages-and-scheduled-jobs]]: systemd units and logs.
- [[node-resource-pressure-triage]]: the other first checks on a sick node.

## Sources

- chrony documentation: [https://chrony-project.org/documentation.html](https://chrony-project.org/documentation.html). The `chronyc tracking`, `sources` and `makestep` commands.
- `timedatectl(1)` and `timesyncd.conf(5)` manual pages for your distribution.
- Google Cloud, "Configure NTP on VMs" in the Compute Engine documentation (look up the current page): the recommended time source and the leap-second smearing note. Not read for this note.
