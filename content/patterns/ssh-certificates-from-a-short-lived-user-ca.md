---
title: SSH certificates from a short-lived user CA for hosts outside OS Login
description: Replace long-lived authorized_keys entries on on-prem, hybrid and non-GCP Linux hosts with OpenSSH user certificates that expire in hours, with principals, CA key custody, revocation limits and offboarding.
type: pattern
tags:
  - patterns
  - security
  - linux
  - audit
created: 2026-12-02
modified: 2026-12-02
draft: false
aliases:
  - ssh-ca
---

A public key in `authorized_keys` is a permanent grant that nobody revokes by accident: it outlives the laptop, the job and the person. An OpenSSH **certificate** is a public key signed by a certificate authority (CA) key, with an identity, a list of allowed principals and a validity window. A server that trusts the CA accepts any valid certificate from it, so there is nothing to copy to each host per user, and a certificate valid for eight hours is a grant that expires without anyone remembering to remove it. This note covers user certificates from an internal CA for Linux hosts that are **not** reached through OS Login.

> [!warning] Scope: not for Compute Engine VMs
> [[adr/0056-vm-access-through-os-login-and-iap]] makes IAP TCP forwarding with OS Login the only way people reach Compute Engine VMs. Do not add `TrustedUserCAKeys` to those VMs: it creates a second access path that IAM does not see. This note is for on-prem hosts, hybrid sites, appliances, lab machines and VMs in other clouds, where no identity-aware equivalent exists. If you run such hosts next to GCP, the principle is the same (short-lived, identity-tied, audited access) with a different mechanism.

> [!info] Scope and verification
> Written against OpenSSH as documented in the `ssh-keygen(1)`, `sshd_config(5)` and `ssh(1)` manual pages. The commands and directives were written from documentation knowledge and were not run, and the OpenSSH version of your hosts was not checked. Option names and availability vary by version (for example agent-held CA keys with `ssh-keygen -U` and the `Include` directive in `sshd_config`). Check each one with `man ssh-keygen` and `man sshd_config` **on the version you run**, and test on a host where you keep a second, working session open.

## How it works

1. A CA key pair exists. The **private** key signs; the **public** key is installed on servers.
2. A user has an ordinary key pair. The CA signs the **public** key and produces a certificate (`id_ed25519-cert.pub`) that contains the key ID, the principals, the validity window and optional restrictions.
3. The user connects with the private key and the certificate. The server checks the CA signature, the validity window, the principal and any revocation list, and logs the certificate's key ID and serial number.

Hosts can be certified the same way, so users stop accepting host keys by trust on first use. That is a separate, optional step below.

| Property              | `authorized_keys`              | User certificates                                     |
| --------------------- | ------------------------------ | ----------------------------------------------------- |
| Grant lifetime        | Until someone edits the file   | The validity window, set when signing                 |
| Per-host provisioning | A file entry per user per host | One CA public key per host, once                      |
| Who logged in         | A key fingerprint in the log   | A key ID chosen by you (a person) and a serial number |
| Revocation            | Remove the line on every host  | Let it expire, or distribute a revocation list        |
| Compromise of the CA  | Not applicable                 | Total: the CA can mint access to every trusting host  |

The last row is the trade-off. A CA concentrates trust, so its key is the most sensitive credential in the design.

## Decide the design

- **Principals, not usernames.** A principal is a name carried in the certificate. The server decides which principals may log in as which account. Use role names (`deploy`, `ops-admin`, `db-read`) and keep personal identity in the key ID.
- **Short validity.** Hours for interactive access, minutes for automated jobs. Long validity brings back the problem you are removing, because revocation is weak (see below). Start the window a few minutes in the past to tolerate clock skew ([[runbooks/clock-skew-on-linux-hosts-and-nodes]]).
- **Restricted extensions.** Sign with `-O clear` and add back only what is needed, so a certificate does not carry agent forwarding, port forwarding or X11 forwarding by default.
- **A signing service in front of the CA key.** People do not hold the CA key. They authenticate to a signing service with your identity provider, and it signs their public key with a validity cap and the principals their group allows. Products exist for this (for example HashiCorp Vault's SSH secrets engine, Smallstep `step-ca` and Teleport); evaluate them against your requirements and read their documentation. The scripts below show the mechanism with plain OpenSSH.
- **Two CAs: users and hosts.** Use separate keys so that a user-CA compromise does not also let an attacker impersonate hosts.

## CA key custody

The CA key is a root of trust with no chain of intermediates: OpenSSH has no certificate chains, so you cannot keep the root offline and sign with a subordinate. The options are a trade-off between safety and availability.

| Option                                                                 | Safer because                            | Costs                                                   |
| ---------------------------------------------------------------------- | ---------------------------------------- | ------------------------------------------------------- |
| Key on a hardware token or HSM, used through PKCS#11 (`ssh-keygen -D`) | The key cannot be copied off the device  | Signing needs the device; setup and availability work   |
| Key in a signing service's protected store                             | Access is policy-controlled and audited  | The service becomes critical infrastructure             |
| Encrypted key file on a locked-down signing host                       | Simple                                   | Anyone who gets the file and passphrase can mint access |
| Key in an agent (`ssh-keygen -U`)                                      | The file need not be on the signing host | Check your OpenSSH version; the agent is a target       |

Whatever you pick: restrict who can reach the signer, log every signature (key ID, principals, validity, serial, requester), alert on signatures outside the expected pattern, and never place the CA private key in a repository, a CI variable that jobs can read, or a container image. If Cloud KMS is your preferred key store, check whether a PKCS#11 bridge or a custom signer fits your OpenSSH version; this note does not cover it.

**Rotation.** `TrustedUserCAKeys` accepts a file with several public keys. Rotate by adding the new CA public key everywhere, switching the signer to the new key, waiting past the longest validity window, and then removing the old key. Plan this before the first deployment, because an emergency rotation without it is a flag-day.

## Create the CA keys

Run on the signing host, as a dedicated user, with a restrictive `umask`. Choose a passphrase from your password manager. Do not pass it on the command line.

```bash title="create-user-ca.sh"
#!/usr/bin/env bash
set -Eeuo pipefail
umask 077

CA_DIR="${CA_DIR:?set CA_DIR to the protected directory that will hold the CA keys}"
NAME="${1:?usage: create-user-ca.sh <ca-name>, for example user-ca-2026}"

mkdir -p "$CA_DIR"
# ssh-keygen prompts for the passphrase when -N is omitted.
ssh-keygen -t ed25519 -f "${CA_DIR}/${NAME}" -C "${NAME}"
ssh-keygen -l -f "${CA_DIR}/${NAME}.pub"   # record this fingerprint in the inventory
```

## Sign a user certificate

The signer enforces policy; the command is the mechanism.

```bash title="sign-user-cert.sh"
#!/usr/bin/env bash
# Sign a user's public key. Run by the signing service, never by hand for routine access.
set -Eeuo pipefail

usage() {
  echo "usage: sign-user-cert.sh <user-public-key> <key-id> <principals,comma-separated> <validity-hours>" >&2
  exit 2
}

[[ $# -eq 4 ]] || usage
PUBKEY="$1"; KEY_ID="$2"; PRINCIPALS="$3"; HOURS="$4"

CA_KEY="${CA_KEY:?set CA_KEY to the path of the user CA private key}"
SERIAL_FILE="${SERIAL_FILE:?set SERIAL_FILE to a file that holds the last serial number}"
MAX_HOURS=12

[[ -f "$PUBKEY" ]] || { echo "no such public key: $PUBKEY" >&2; exit 2; }
[[ "$HOURS" =~ ^[0-9]+$ ]] && (( HOURS >= 1 && HOURS <= MAX_HOURS )) \
  || { echo "validity must be 1..${MAX_HOURS} hours" >&2; exit 2; }
[[ "$KEY_ID" =~ ^[A-Za-z0-9@._/:-]+$ ]] || { echo "key id has unexpected characters" >&2; exit 2; }
[[ "$PRINCIPALS" =~ ^[a-z0-9_-]+(,[a-z0-9_-]+)*$ ]] || { echo "principals must be lowercase names" >&2; exit 2; }

# A monotonically increasing serial, so a certificate can be revoked by serial.
exec 9>"${SERIAL_FILE}.lock"
flock 9
SERIAL=$(( $(cat "$SERIAL_FILE" 2>/dev/null || echo 0) + 1 ))
echo "$SERIAL" > "$SERIAL_FILE"

# -V -5m:+Nh starts five minutes in the past to tolerate small clock skew.
ssh-keygen -s "$CA_KEY" \
  -I "$KEY_ID" \
  -n "$PRINCIPALS" \
  -V "-5m:+${HOURS}h" \
  -z "$SERIAL" \
  -O clear -O permit-pty \
  "$PUBKEY"

logger -t ssh-ca "signed serial=${SERIAL} id=${KEY_ID} principals=${PRINCIPALS} hours=${HOURS}"
echo "wrote ${PUBKEY%.pub}-cert.pub (serial ${SERIAL})"
```

Notes on the options, to confirm against `man ssh-keygen`:

- `-I` is the key ID. It appears in the server's log for every login, so make it a person and a ticket or session reference.
- `-n` lists principals. With `TrustedUserCAKeys`, `sshd_config(5)` says a certificate that lacks a list of principals is not permitted for authentication. With a `cert-authority` line in `authorized_keys` and no `principals=` option, such a certificate is accepted for that account. Always set principals, and confirm the behaviour against `man sshd_config` on your version.
- `-V` takes a validity interval. `+8h` is relative to now; `-5m:+8h` also moves the start into the past.
- `-O clear` removes the default extensions. Add `permit-pty` back for interactive sessions. Other restrictions include `force-command=` and `source-address=` (limit to your management network ranges, not to everything).
- `-z` sets the serial. Serial numbers enable revocation by serial, so never reuse them.

Inspect any certificate before you trust it:

```bash
ssh-keygen -L -f ~/.ssh/id_ed25519-cert.pub
```

The client uses `id_ed25519-cert.pub` automatically when it sits next to `id_ed25519`. To use another file: `ssh -o CertificateFile=/path/to/cert.pub -i /path/to/key host`.

## Configure the servers

Install the CA **public** key and a principals mapping. Use a drop-in file if your distribution's `sshd_config` has an `Include` for `sshd_config.d`. In `sshd_config`, the first value found for a directive wins, so a drop-in that sorts after a conflicting line may be ignored; check with `sshd -T`.

```text title="/etc/ssh/sshd_config.d/50-ssh-user-ca.conf"
TrustedUserCAKeys /etc/ssh/user_ca.pub
AuthorizedPrincipalsFile /etc/ssh/auth_principals/%u
```

`RevokedKeys` is added later, after the first revocation list exists (see Revocation).

```bash title="deploy-ca-on-host.sh (run on the host as root)"
#!/usr/bin/env bash
set -Eeuo pipefail

CA_PUB="${1:?usage: deploy-ca-on-host.sh <path-to-user-ca.pub>}"

install -m 0644 -o root -g root "$CA_PUB" /etc/ssh/user_ca.pub
install -d -m 0755 -o root -g root /etc/ssh/auth_principals
# Which principals may log in as the account "deploy". One principal per line.
printf 'deploy\nops-admin\n' > /etc/ssh/auth_principals/deploy
chmod 0644 /etc/ssh/auth_principals/deploy

sshd -t                      # validate the configuration before reloading
systemctl reload sshd        # unit name is ssh on Debian and Ubuntu
```

How the principal check works, per `sshd_config(5)`: without `AuthorizedPrincipalsFile`, the certificate must contain a principal equal to the account name. With it, the account's file lists the principals that are accepted, which lets one role principal map to several accounts. `AuthorizedPrincipalsCommand` is the dynamic variant.

**Do not remove existing access first.** Keep `authorized_keys` and a break-glass path while you verify. Only after certificates work for everyone who needs them, consider `AuthorizedKeysFile none` for ordinary accounts, with a documented emergency path (console access, a sealed break-glass key or a break-glass certificate) that is tested.

## Optional: host certificates

Host certificates remove the "trust this fingerprint?" prompt and the stale `known_hosts` entries after a rebuild.

```bash
# On the signing host, with the host CA key (a different key from the user CA)
ssh-keygen -s host_ca -I "web01" -h \
  -n web01.corp.example,10.20.30.40 \
  -V +52w -z 5001 \
  /path/to/web01/ssh_host_ed25519_key.pub
```

Copy `ssh_host_ed25519_key-cert.pub` to the host, then in `sshd_config`:

```text
HostCertificate /etc/ssh/ssh_host_ed25519_key-cert.pub
```

On clients, trust the host CA for your domain in `/etc/ssh/ssh_known_hosts` or `~/.ssh/known_hosts`:

```bash
printf '@cert-authority %s %s\n' '*.corp.example' "$(cut -d' ' -f1,2 host_ca.pub)" >> ~/.ssh/known_hosts
```

Replace `*.corp.example` with the DNS suffix of your hosts. The names in `-n` must match what clients type. Host certificates last longer than user certificates because reissuing means touching every host; schedule renewal.

## Revocation: what you can and cannot do

Certificates are verified without contacting the CA, so you cannot cancel one centrally and have every server notice. You have three levers.

1. **Expiry.** The main control. A validity window of hours means a stolen certificate is useless by the next morning.
2. **A key revocation list (KRL)** on each server via `RevokedKeys`. It can revoke a specific certificate by serial, a key ID or a public key. It works, but it is a file you must push to every host, and a host that is offline or missed keeps accepting.
3. **Stop issuing.** Disable the person in the identity provider; the signer refuses to sign. Existing certificates run out.

```bash
# Create a KRL that revokes one certificate (the CA public key is needed to scope by serial)
ssh-keygen -k -f revoked_keys -s user_ca.pub /path/to/user-cert.pub

# Add a serial range to an existing KRL from a spec file
printf 'serial: 1042-1050\n' > revoke.spec
ssh-keygen -k -u -f revoked_keys -s user_ca.pub revoke.spec

# Test whether a certificate is revoked
ssh-keygen -Q -f revoked_keys /path/to/user-cert.pub
```

The `-k`, `-u`, `-s` and `-Q` combination and the spec file syntax are in `ssh-keygen(1)`; confirm them on your version. To use the list, create it first and then add `RevokedKeys /etc/ssh/revoked_keys` to the drop-in; sshd may refuse to start when the file is missing or is not a valid KRL, so run `sshd -t` and keep a session open. A revoked **key** (not only a certificate) is blocked for any certificate made for it, which is what you want when a laptop is lost.

## Offboarding and emergency access removal

| Situation                        | Action                                                                                                   | Effect time                |
| -------------------------------- | -------------------------------------------------------------------------------------------------------- | -------------------------- |
| Normal leaver                    | Disable in the identity provider; signer refuses; remove from principal mapping                          | Within the validity window |
| Lost or stolen laptop            | Add the public key and any known serials to the KRL; push to hosts; check hosts that missed the push     | As fast as the push        |
| Suspected CA compromise          | Treat as an incident: [[runbooks/incident-response]]; rotate the CA (see custody) and review signer logs | Hours to days              |
| Contractor with a fixed end date | Short validity and a signer rule that caps requests at the contract end                                  | Automatic                  |

In every case, search the logs for the person's key ID to see what they accessed. A real compromise follows [[runbooks/leaked-credential-rotation]] for any credential that was reachable from those hosts.

## Validate

On a test host, with a second session already open:

```bash
set -Eeuo pipefail

# 1. The configuration parses, and the effective values are what you set
sudo sshd -t
sudo sshd -T | grep -Ei '^(trustedusercakeys|authorizedprincipalsfile) '

# 2. A certificate with the right principal logs in
ssh -o CertificateFile=./test-cert.pub -i ./test-key deploy@test-host true

# 3. A certificate with another principal is refused
ssh -o CertificateFile=./wrong-principal-cert.pub -i ./test-key deploy@test-host true || echo "refused as expected"

# 4. An expired certificate is refused (sign one with -V +1m and wait, or use a past window)
```

On the server, the successful login line in the auth log (journal unit `ssh` or `sshd`, or `/var/log/auth.log` or `/var/log/secure`) names the certificate. Expect something with the key type `ssh-ed25519-cert-v01@openssh.com`, the key ID, the serial and the CA fingerprint; the exact wording depends on the OpenSSH version. If the key ID and serial are missing from your logs, you cannot attribute access, so fix that before rollout.

Alert on logins by certificates whose key ID does not match an issued record in the signer's log, and on any login that uses `authorized_keys` once you are meant to be certificate-only.

## Troubleshooting

| Symptom                                               | Likely cause                                                                                    | Check and fix                                                                                            |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Permission denied, certificate never offered          | `-cert.pub` not next to the private key, or the agent holds a different key                     | `ssh -vvv` and look for "Offering public key ... cert"; use `CertificateFile` and `IdentitiesOnly=yes`   |
| Server log says the certificate is invalid or expired | Validity window passed, or clock skew between signer and host                                   | `ssh-keygen -L -f cert`; compare `date -u` on both; see [[runbooks/clock-skew-on-linux-hosts-and-nodes]] |
| Principal not accepted                                | The principal is not in `/etc/ssh/auth_principals/<account>`, or no file and name mismatch      | `sshd -T` shows the effective file; check the file path and its content                                  |
| The directive has no effect                           | A conflicting earlier line in `sshd_config`; the first value wins                               | `sshd -T`; move the drop-in or remove the conflicting line                                               |
| Works from one machine, not another                   | The second machine signs with a different CA key than the server trusts                         | Compare the CA fingerprint in the log with `ssh-keygen -l -f user_ca.pub`                                |
| sshd fails to start after the change                  | A bad path, permission or an invalid KRL file                                                   | `sshd -t`; fix; keep the existing session until it passes                                                |
| Host certificate ignored, prompt still appears        | The name in the certificate does not match the name typed, or `@cert-authority` pattern differs | `ssh-keygen -L -f host-cert.pub`; compare principals with the hostname                                   |

## Rollback

1. Keep an open session on the host. Remove or comment the `TrustedUserCAKeys` and `AuthorizedPrincipalsFile` directives, and `RevokedKeys` if you added it, from the drop-in (or delete the drop-in file).
2. Run `sshd -t`, then `systemctl reload sshd` (unit `ssh` on Debian and Ubuntu).
3. Confirm login with the previous method (`authorized_keys`) from a **new** session before closing the old one.
4. Remove `/etc/ssh/user_ca.pub` and the principals files once nobody relies on them.

If you had set `AuthorizedKeysFile none`, restore the line you removed first, because rollback depends on `authorized_keys` working. Because this is a configuration change on remote access, follow [[standards/production-change-checklist]] and roll out host by host.

## Pitfalls

- **Long-lived certificates.** A 30-day certificate is `authorized_keys` with extra steps, and revocation is weak.
- **No principals.** With `TrustedUserCAKeys`, sshd rejects a certificate with no principals; with a `cert-authority` line in `authorized_keys` and no `principals=` option, it is accepted for that account. Always set principals, and confirm against `man sshd_config` on your version.
- **Signing with a shared or unprotected CA key.** The CA key is the whole security of the design.
- **Same CA for users and hosts.** One compromise gives both user access and host impersonation.
- **Forgetting existing keys.** Leaving `authorized_keys` active means a stolen old key still works; inventory and retire them.
- **No serial numbers.** Without serials you can revoke only whole keys.
- **Ignoring clock skew.** Certificates are time-bound; a host with a wrong clock rejects valid ones.
- **Applying it to GCP VMs.** That conflicts with [[adr/0056-vm-access-through-os-login-and-iap]].

## Related

- [[learn/linux-users-permissions-sudo-and-ssh]]: key pairs, `authorized_keys` and a hardened `sshd`, the baseline this builds on.
- [[adr/0056-vm-access-through-os-login-and-iap]]: why GCP VMs use OS Login and IAP instead.
- [[runbooks/gce-vm-ssh-access-recovery]]: recovery when access to a GCP VM breaks.
- [[patterns/linux-host-hardening-with-chef-and-inspec]]: where the `sshd_config` baseline is enforced and tested.
- [[runbooks/leaked-credential-rotation]]: when a CA key or a signer credential may be exposed.
- [[runbooks/clock-skew-on-linux-hosts-and-nodes]]: why certificates fail on a host with a wrong clock.
- [[standards/production-change-checklist]]: change process for remote-access configuration.

## Sources

- OpenBSD / OpenSSH manual pages `ssh-keygen(1)` (sections on certificates, KRLs, `-s`, `-I`, `-n`, `-V`, `-z`, `-O`, `-h`, `-k`, `-Q`, `-L`) and `sshd_config(5)` (`TrustedUserCAKeys`, `AuthorizedPrincipalsFile`, `AuthorizedPrincipalsCommand`, `RevokedKeys`, `HostCertificate`). Not read for this note; read the pages for your installed version.
- OpenSSH `PROTOCOL.certkeys`, the certificate format specification.
- Documentation of any signing product you choose (Vault SSH secrets engine, Smallstep `step-ca`, Teleport).
