---
title: "Career 60: Reading and writing ~/.ssh/config safely in a sandboxed HOME"
description: "Rehearse Host blocks, first-match order, IdentityFile, ProxyJump, agent forwarding and known_hosts in a temp HOME, and prove the result with ssh -G."
type: guide
tags:
  - learning
  - linux
  - security
created: 2026-12-04
modified: 2026-12-04
draft: false
---

> [!info] Level: middle | Time: about 2 h | You need: [[learn/linux-users-permissions-sudo-and-ssh|Linux 02: Users, permissions, sudo and SSH access]] for keys, `authorized_keys`, the agent and a first bastion block | Lab: Lab A from [[learn/lab-setup|Start 01]], any shell with the OpenSSH client; the core needs no SSH server and no network

> [!info] What was run, and what only read
> The commands were not run for this page, and every output, path and fingerprint is illustrative. The option behaviour follows the `ssh_config`, `ssh`, `ssh-keygen` and `ssh-agent` manual pages, which were not re-checked for this page. Not verified: the exact wording of error messages on your OpenSSH version, whether a keyword that is Apple-only in one build is merely unsupported or fatal in yours, which defaults your distribution ships in `/etc/ssh/ssh_config`, whether `ssh -G` evaluates `Match exec` (this lesson avoids that keyword), and which release introduced `ProxyJump` and `accept-new` (look in the OpenSSH release notes before you quote a version). Run `ssh -V` and read the manual pages that your machine ships.

> [!warning] Lab names and lab keys only
> Every host here uses a reserved name (`example.com`, `.invalid`, `.test`) or a documentation address. Nothing connects anywhere, because the core exercises only parse configuration. Keys made in the lab are throwaway and have no passphrase, so they must never be added to a real `authorized_keys` or a real agent. Do not copy a real `~/.ssh/config` into the sandbox, and do not paste hostnames from work.

A client config answers one question for every connection you start: which settings apply to this name? The answer decides which key is offered, whether your agent is handed to the remote side, which machine you pass through, and which record of host keys your trust is measured against. None of that is visible when it goes right, and all of it matters when it goes wrong. The unpleasant part is that a config file is read top to bottom with a rule that surprises people, and the file grows by pasting.

The team in this lesson (invented for the lesson) is a small platform group that looks after an internal build farm and a staging cluster. A contractor had joined for a quarter and was given a starter config, copied from the wiki and then edited by three people. It began with a `Host *` block carrying `ForwardAgent yes`, `StrictHostKeyChecking no` and an `IdentityFile` for the deploy key, because someone once wanted fewer prompts. Below it sat tidy per-host blocks for the bastion and the build machines, each with its own settings. Everybody read the file the way a firewall rule set reads, as if the more specific rule below would win.

It does not. The first value ssh obtains for each keyword is the one it keeps, so the `Host *` block at the top won every argument it took part in. One afternoon the contractor connected to a vendor's hosted demo box to check a log format, using a name that matched `Host *` and nothing else. ssh offered the deploy key, forwarded the agent and silently accepted the vendor box's host key. The vendor's host did nothing wrong, and nobody found evidence that anything was misused. But a credential that can deploy to staging had been presented to a machine nobody on the team administers, with an agent socket open behind it for the length of the session. They rotated the key as a precaution, which cost an afternoon, and then asked what they should have been able to see before it happened. The answer was a one-line command, `ssh -G`, which they had never run.

## What you will learn

- How ssh chooses between blocks, why order is the whole story, and which keywords are the exception (`IdentityFile` accumulates).
- How to build a sandbox where the lab cannot reach your real `~/.ssh`, your agent or your real known_hosts.
- How to use `ssh -G` to read the effective configuration for a name, and what it cannot prove.
- How `ProxyJump`, `-J` and `ProxyCommand` differ, and what agent forwarding exposes that a jump does not.
- How to keep a lab's host keys in their own file and look entries up and remove them without touching a real one.
- A review checklist and a small audit function you can reuse on a real config, with its output read through `ssh -G` only.

## The sandbox comes first

Two protections are worth having, and they do different jobs. A temporary `HOME` keeps files you create in the lab away from the real ones. A scrubbed environment (`env -i`) keeps `SSH_AUTH_SOCK` out of the lab, so a command that does reach the network cannot sign with your real agent. The same trick appears in [[learn/cron-and-systemd-timers-failure-casebook]] to reproduce a bare cron environment.

Setting `HOME` alone is not enough, and the lab does not rely on it. As I understand ssh, it takes the home directory from the account database rather than from the `HOME` variable, so an unqualified `ssh` may still read the real `~/.ssh/config`. I have not verified that for every build and platform, and you do not have to: pass `-F` with an explicit config path on every command, and pass the known_hosts path as an option. With `-F` the user config is exactly the file you named, and the system-wide `/etc/ssh/ssh_config` is skipped, which is also why a lab result can differ from your real behaviour. That difference is worth remembering, and exercise 6 touches it.

## How ssh reads the file

For each keyword, ssh uses the first value it obtains. Command-line options come first, then the user config file, then the system-wide file. Inside one file, blocks are read top to bottom and every block whose pattern matches contributes, so a name can match three blocks and take one keyword from each. A `Host *` block is therefore a set of defaults only when it is last. Placed first, it is a set of overrides.

Three more pieces of syntax matter.

- **`Host` patterns** are matched against the name you typed on the command line. They support `*`, `?`, a space-separated list and `!` negation, for example `Host *.lab.invalid !bastion.lab.invalid`.
- **`Match`** is a conditional block. `Match host` compares against the target name after `HostName` has been applied, which is a different string from the one `Host` sees, and `Match user` compares against the login name. Both are useful and both are easy to read wrongly. Avoid `Match exec`: it runs a shell command whenever the file is evaluated.
- **`Include`** splices another file in at that point, so its position matters like any other line. The manual says relative paths are looked up in `~/.ssh` for a user config, and since `~` may not be the sandbox, use absolute paths in the lab.

`IdentityFile` is the exception to first-wins. Each occurrence adds to a list, and ssh tries the files in order. That is why a stray `IdentityFile` in an early block cannot be undone from a later one: you can only add more, or stop the list from mattering with `IdentitiesOnly`. Add `IdentityAgent none` to a block when a host should not be offered anything from an agent at all.

### Jumping, and what an agent does

`ProxyJump` (and `-J` on the command line) opens a connection to the first host, then runs the real session through it. The middle host sees an encrypted stream between you and the target and does not receive your agent. Your local ssh authenticates to it with signatures made locally. [[learn/linux-users-permissions-sudo-and-ssh|Linux 02]] makes this case against `ssh -A`; this lesson only adds the keyword-level detail. `ForwardAgent` defaults to no, and only a line you wrote can turn it on. A jump never needs it.

`ProxyCommand` runs an arbitrary command and wires its standard input and output to the connection, with `%h` and `%p` for the target. It can express things `ProxyJump` cannot, such as going through an HTTP proxy or a wrapper script, and it is code in a config file, so it earns a closer review. Prefer `ProxyJump` where it fits, and write down why when it does not.

### Host keys

`known_hosts` is where the client keeps what it believes about each server's identity. It matters as much as the key you present, because ssh trusts whatever the file says. The relevant keywords are `UserKnownHostsFile` (which file), `StrictHostKeyChecking` (what to do on an unknown or changed key) and `HashKnownHosts` (whether new entries store a hash of the name). Fingerprint comparison and the reasons for it are in Linux 02, and the host-certificate route that avoids per-host trust is in [[patterns/ssh-certificates-from-a-short-lived-user-ca]]. This lesson only builds a file you can break safely.

## What ssh -G proves, and what it does not

`ssh -G name` parses the configuration for that name, prints every keyword with its effective value in lowercase, and exits without connecting. It proves that your config parses, and which value wins for the name you typed under the options you gave. It does not prove that the host exists, that the key file exists or is readable, that the server accepts the key, that the host key matches known_hosts, or that a jump host is reachable. It cannot tell you what the system config would add on a machine where you did not pass `-F`. Treat it as a statement about what ssh intends to do, and a good one, but not as a test of whether the connection works.

| What you want to know                  | `ssh -G` can say | You need something else          |
| -------------------------------------- | ---------------- | -------------------------------- |
| Which user, port and hostname are used | Yes              |                                  |
| Which keys will be offered, in order   | Names only       | Whether the files exist and open |
| Whether agent forwarding is on         | Yes              |                                  |
| Which known_hosts file is consulted    | The path         | Whether the host is in it        |
| Whether the connection will succeed    | No               | A real connection, with `-v`     |

## Choices the team argued over

### HOME alone, or explicit paths as well

Setting `HOME` is one line and feels complete. Explicit `-F` and `UserKnownHostsFile` on every command is noisier, and it removes any dependence on how ssh finds your home. The team chose both, and wrapped the noise in a shell function in the first exercise. The price of explicitness is that the lab no longer shows what `/etc/ssh/ssh_config` adds, so it checks that as a separate step on the real machine, with `ssh -G` and no `-F`.

### ForwardAgent: never, or per host

"Never" is the safest rule to state, and it is the default. Some teams do need forwarding, for example to pull from a git remote while logged in to a build host. The team's rule became: no `ForwardAgent` in a wildcard block, ever, and a per-host line only with a comment naming who administers that host and why a jump is not enough. A per-host line is easy to review in a diff. A wildcard is not, because it silently covers every name added later.

### accept-new, a pasted fingerprint, or a host CA

`StrictHostKeyChecking ask` (the default) prompts on first contact, which people answer with muscle memory. `accept-new` records unknown hosts without a prompt and still refuses a changed key, which gives automation a first-connection trust-on-first-use with an alarm on change. Checking the fingerprint against a value you got through another channel is the strongest per-host option, and it does not scale. A host CA removes the question and costs you a CA to protect. `no` stops checking at all, which is why it is never right in a config file. The team picked `accept-new` for lab and CI names inside a dedicated known_hosts file, and kept the default for everything else. The `ProxyJump` paragraph of `ssh_config(5)` says options given on the command line generally apply to the destination and not to jump hosts, so an `accept-new` passed as a flag may not reach the jump host. I am quoting that from memory, so check the wording for your version, and put the option in the config block rather than depending on a flag.

### Hashing known_hosts

`HashKnownHosts yes` stops a stolen file from being a map of your hosts. It also makes the file unreadable to you, so you cannot `grep` a name and need `ssh-keygen -F` to find it. Some distributions turn it on in the system config. The team hashed the real file and left the lab file readable, so people could learn from it.

### ProxyJump, or ProxyCommand

The team used `ProxyJump` everywhere, and recorded the one exception: a vendor network that required a proxy wrapper script, which got a `ProxyCommand` with a comment and a link to the script, reviewed like code.

### Config only, or a real jump in a container

A real two-hop run needs two SSH servers and keys, which is a larger lab and mostly tests the servers. For this lesson the config-only version proves what the client intends. If you later want a real run, use a container with a pinned image digest and a throwaway key, and keep it on a loopback port.

## The second attempt

The team rebuilt the contractor's config in a sandbox before touching the real one. They wrote the old file as `old.conf`, listed every name they used with `ssh -G`, and printed the three keywords that had hurt them. The vendor name showed `forwardagent yes`, `stricthostkeychecking false` and the deploy key, which is what happened. They moved `Host *` to the bottom, cut it to harmless defaults, and put `IdentitiesOnly yes` in each specific block. Then they did the same listing against `new.conf` and diffed the two. The diff was short enough to read in a review, which was the point.

They also found two problems nobody had expected. The starter config had two `UseKeychain` lines pasted from a Mac, which made ssh on the Linux build host stop at the first one, so they added `IgnoreUnknown UseKeychain` at the top, which the manual says must come before the keyword it covers. And a relative `Include` in the split-out file resolved against a different directory than they assumed, which is why the exercises below use absolute paths.

One thing they did not solve: `ssh -G` gave them confidence, and the first real connection to a build host still failed on a changed host key, because the lab known_hosts had never contained it. The check passed and the connection did not, exactly as the table above says.

## What this lab cannot show

Whether a key is accepted by a server, or which key a server picks. Whether a jump host is reachable. What the system-wide config of your real machine adds. How an agent such as a hardware-key agent or a password-manager agent behaves, since `env -i` takes the agent away. What other tools that use ssh underneath (git, rsync, Ansible) add on their own command line. Anything about the server side, which is [[learn/linux-users-permissions-sudo-and-ssh|Linux 02]] and the sshd settings in it.

## Hands-on exercises

Run these in Lab A. Commands are zsh and Bash compatible, none uses `exit` or `set -e`, and each helper prints a message to standard error and returns non-zero when it cannot do its job. Outputs are illustrative. Your username, paths and fingerprints will differ, and `ssh -G` prints more keywords than the lines shown, so every check filters with `grep`.

1. **Build the sandbox and the helpers.** Make a temp directory with a marker file, a home inside it, and two helper functions that refuse to run outside it.

   ```bash
   command -v ssh ssh-keygen || echo "the OpenSSH client tools are missing; install them first" >&2
   ssh -V

   T="$(mktemp -d "${TMPDIR:-/tmp}/ssh-lab.XXXXXX")"
   if [ -n "$T" ] && [ -d "$T" ]; then
     touch "$T/.ssh-lab-sandbox"
     mkdir -p "$T/home/.ssh" "$T/cfg" "$T/keys"
     chmod 700 "$T/home/.ssh"
     echo "sandbox: $T"
   else
     echo "mktemp failed; do not continue" >&2
   fi

   # sshg CONFIG NAME [extra ssh options]: print the effective config, scrubbed environment, no connection.
   sshg() {
     [ -n "${T:-}" ] && [ -f "$T/.ssh-lab-sandbox" ] || { echo "no sandbox: run exercise 1" >&2; return 1; }
     [ -f "${1:-}" ] || { echo "sshg: config file '${1:-}' not found" >&2; return 1; }
     [ -n "${2:-}" ] || { echo "usage: sshg CONFIG NAME [options]" >&2; return 1; }
     local cfg="$1" name="$2"
     shift 2
     env -i PATH="$PATH" HOME="$T/home" ssh -F "$cfg" -G "$@" "$name"
   }

   # pick CONFIG NAME PATTERN: sshg, filtered to the keywords that matter.
   pick() {
     [ -n "${3:-}" ] || { echo "usage: pick CONFIG NAME PATTERN" >&2; return 1; }
     sshg "$1" "$2" | grep -E "^($3) "
   }
   ```

   Expected output (illustrative):

   ```text
   /usr/bin/ssh
   /usr/bin/ssh-keygen
   OpenSSH_9.6p1 Ubuntu-3ubuntu13, OpenSSL 3.0.13 30 Jan 2024
   sandbox: /tmp/ssh-lab.k3Jf9a
   ```

   If you see something else: `command not found` means the client tools are not installed (on Debian and Ubuntu they come from `openssh-client`). A path that does not start with a temp directory means `TMPDIR` is unusual; that is fine as long as the marker file exists. The pipeline `grep` in `pick` exits non-zero when nothing matches, which is also useful information.

2. **Reproduce first-match wins.** Write two configs for the same names, one with `Host *` first and one with it last.

   ```bash
   cat > "$T/cfg/wrong.conf" <<'EOF'
   Host *
       ForwardAgent yes
       StrictHostKeyChecking no

   Host build-1
       HostName build-1.example.com
       ForwardAgent no
       StrictHostKeyChecking yes
   EOF

   cat > "$T/cfg/right.conf" <<'EOF'
   Host build-1
       HostName build-1.example.com
       ForwardAgent no
       StrictHostKeyChecking yes

   Host *
       ForwardAgent no
       StrictHostKeyChecking ask
   EOF
   chmod 600 "$T/cfg/wrong.conf" "$T/cfg/right.conf"

   for f in wrong right; do echo "== $f"; pick "$T/cfg/$f.conf" build-1 'hostname|forwardagent|stricthostkeychecking'; done
   echo "== vendor name, wrong.conf"; pick "$T/cfg/wrong.conf" demo.vendor.invalid 'hostname|forwardagent|stricthostkeychecking'
   ```

   Expected output (illustrative):

   ```text
   == wrong
   hostname build-1.example.com
   forwardagent yes
   stricthostkeychecking false
   == right
   hostname build-1.example.com
   forwardagent no
   stricthostkeychecking true
   == vendor name, wrong.conf
   hostname demo.vendor.invalid
   forwardagent yes
   stricthostkeychecking false
   ```

   `HostName` came from the specific block in both files because no earlier block set it, while the two keywords the wildcard set first stayed set. `ssh -G` prints `yes` as `true` and `no` as `false` for `stricthostkeychecking`, and prints `ask` for the default. If you see something else: `forwardagent no` in the wrong file means your `Host *` is not first, or your ssh lists keywords differently. Check the file with `cat -vet` (works on GNU and BSD) for a stray tab or carriage return.

3. **Watch IdentityFile accumulate, and limit it.** Make two throwaway keys, then compare a block with and without `IdentitiesOnly`.

   ```bash
   ssh-keygen -q -t ed25519 -N '' -C 'lab-only-a' -f "$T/keys/lab_a" && ssh-keygen -q -t ed25519 -N '' -C 'lab-only-b' -f "$T/keys/lab_b" || echo "key generation failed" >&2

   cat > "$T/cfg/ids.conf" <<EOF
   Host ids-1
       HostName ids-1.example.com
       IdentityFile $T/keys/lab_a

   Host ids-*
       IdentityFile $T/keys/lab_b

   Host ids-2
       HostName ids-2.example.com
       IdentityFile $T/keys/missing_key
       IdentitiesOnly yes
       IdentityAgent none
   EOF
   chmod 600 "$T/cfg/ids.conf"

   for n in ids-1 ids-2; do echo "== $n"; pick "$T/cfg/ids.conf" "$n" 'identityfile|identitiesonly|identityagent'; done
   ```

   Expected output (illustrative):

   ```text
   == ids-1
   identitiesonly no
   identityfile /tmp/ssh-lab.k3Jf9a/keys/lab_a
   identityfile /tmp/ssh-lab.k3Jf9a/keys/lab_b
   == ids-2
   identitiesonly yes
   identityagent none
   identityfile /tmp/ssh-lab.k3Jf9a/keys/lab_b
   identityfile /tmp/ssh-lab.k3Jf9a/keys/missing_key
   ```

   Two lessons sit in this output. Both blocks contributed, in file order, so the wildcard's key was added behind the specific one and cannot be removed from below. And `missing_key` is listed without complaint, because `-G` reads names, not files. A real connection run with `ssh -v` is where a missing file shows up, as a line saying it could not load that identity. If you see something else: a tilde instead of an absolute path means you wrote `~` in the config, and the display of default paths differs between versions. The lab uses absolute paths to avoid the question.

4. **Match and Include.** Show that `Match host` sees the name after `HostName`, and that an `Include` takes its position from where it sits.

   ```bash
   cat > "$T/cfg/split-parts.conf" <<'EOF'
   Host db-1
       User dbadmin
   EOF

   cat > "$T/cfg/match.conf" <<EOF
   Include $T/cfg/split-parts.conf

   Host db-1
       HostName db-1.lab.invalid
       User fallback

   Match host *.lab.invalid
       Port 2222

   Host *
       Port 22
       User nobody-in-particular
   EOF
   chmod 600 "$T/cfg/match.conf" "$T/cfg/split-parts.conf"

   echo "== db-1";    pick "$T/cfg/match.conf" db-1 'hostname|user|port'
   echo "== other";   pick "$T/cfg/match.conf" other.example.com 'hostname|user|port'
   ```

   Expected output (illustrative):

   ```text
   == db-1
   hostname db-1.lab.invalid
   user dbadmin
   port 2222
   == other
   hostname other.example.com
   user nobody-in-particular
   port 22
   ```

   `user dbadmin` shows the include was read first, so its value won over the later `fallback`. `port 2222` shows `Match host` seeing the substituted `db-1.lab.invalid`, though you typed `db-1`; a plain `Host *.lab.invalid` would not have matched the short name. If you see something else: a missing `port 2222` usually means your ssh evaluated `Match` differently, so read the `Match` section of `ssh_config` on your version. An error about the include means a relative path crept in.

5. **Compare the three ways to jump.** Show how each lands in the effective config.

   ```bash
   cat > "$T/cfg/jump.conf" <<'EOF'
   Host bastion
       HostName bastion.example.com
       User jumper
       ForwardAgent no

   Host app-1
       HostName 198.51.100.21
       User deploy
       ProxyJump bastion

   Host legacy-1
       HostName 203.0.113.17
       ProxyCommand ssh -W %h:%p bastion
   EOF
   chmod 600 "$T/cfg/jump.conf"

   echo "== app-1";     pick "$T/cfg/jump.conf" app-1 'hostname|proxyjump|proxycommand|forwardagent'
   echo "== legacy-1";  pick "$T/cfg/jump.conf" legacy-1 'hostname|proxyjump|proxycommand'
   echo "== -J on the command line"; sshg "$T/cfg/jump.conf" 198.51.100.30 -J bastion | grep -E '^(hostname|proxyjump) '
   ```

   Expected output (illustrative):

   ```text
   == app-1
   hostname 198.51.100.21
   proxyjump bastion
   forwardagent no
   == legacy-1
   hostname 203.0.113.17
   proxycommand ssh -W 203.0.113.17:22 bastion
   == -J on the command line
   hostname 198.51.100.30
   proxyjump bastion
   ```

   Note what the output does not contain: no agent socket, no forwarded anything for the jump. Depending on the version, `ProxyCommand` is printed with `%h` and `%p` already substituted or as you wrote them. Either way you can read the shell command in the output, which is why the review checklist asks about it. If you see something else: a `proxycommand` line that shows up for `app-1` means a wildcard block above you set it, because first value wins.

6. **Agent forwarding and the bare environment.** Confirm the default, a per-host opt-in, and that the sandbox has no agent.

   ```bash
   cat > "$T/cfg/agent.conf" <<'EOF'
   # Forwarding is on for exactly one host, with a reason on the line above it.
   # build-9 is run by the platform team; the git remote it needs has no jump option.
   Host build-9
       HostName build-9.example.com
       ForwardAgent yes

   Host *
       IdentityAgent none
   EOF
   chmod 600 "$T/cfg/agent.conf"

   for n in build-9 anywhere.example.com; do echo "== $n"; pick "$T/cfg/agent.conf" "$n" 'forwardagent|identityagent'; done
   echo "== environment seen by the lab"
   env -i PATH="$PATH" HOME="$T/home" sh -c 'echo "SSH_AUTH_SOCK=${SSH_AUTH_SOCK:-unset}"'
   echo "== your real shell"; echo "SSH_AUTH_SOCK=${SSH_AUTH_SOCK:-unset}"
   ```

   Expected output (illustrative):

   ```text
   == build-9
   forwardagent yes
   identityagent none
   == anywhere.example.com
   forwardagent no
   identityagent none
   == environment seen by the lab
   SSH_AUTH_SOCK=unset
   == your real shell
   SSH_AUTH_SOCK=/run/user/1000/keyring/ssh
   ```

   The default is `forwardagent no` without a line from you. The last line is why `env -i` matters: without it a socket path like that is inherited, and a command that does connect could sign with your real agent. Also run `ssh -G anywhere.example.com | grep -E '^(forwardagent|hashknownhosts) '` on your real machine with no `-F`, to see whether the system config changes defaults the lab does not see. If you see something else: a socket in the lab line means `env -i` was left off.

7. **A lab known_hosts, looked up and removed.** Build a host key with no server, write an entry, search it, hash the file and remove the entry.

   ```bash
   ssh-keygen -q -t ed25519 -N '' -C 'lab-host-key' -f "$T/keys/hostkey" || echo "key generation failed" >&2
   KH="$T/home/.ssh/known_hosts_lab"
   printf 'build-1.example.com %s\n' "$(cut -d' ' -f1,2 "$T/keys/hostkey.pub")" > "$KH"
   printf 'db-1.lab.invalid %s\n' "$(cut -d' ' -f1,2 "$T/keys/hostkey.pub")" >> "$KH"
   chmod 600 "$KH"

   cat > "$T/cfg/hosts.conf" <<EOF
   Host *.lab.invalid
       UserKnownHostsFile $KH
       StrictHostKeyChecking accept-new

   Host *
       UserKnownHostsFile $KH
       StrictHostKeyChecking yes
       HashKnownHosts yes
   EOF
   chmod 600 "$T/cfg/hosts.conf"

   echo "== config";  pick "$T/cfg/hosts.conf" db-2.lab.invalid 'userknownhostsfile|stricthostkeychecking|hashknownhosts'
   echo "== find";    ssh-keygen -F db-1.lab.invalid -f "$KH"
   echo "== hash";    ssh-keygen -H -f "$KH" >/dev/null 2>&1; cut -c1-40 "$KH"; ssh-keygen -F build-1.example.com -f "$KH" | head -n 1
   echo "== remove";  ssh-keygen -R build-1.example.com -f "$KH"; ls "$T/home/.ssh"
   ```

   Expected output (illustrative):

   ```text
   == config
   userknownhostsfile /tmp/ssh-lab.k3Jf9a/home/.ssh/known_hosts_lab
   stricthostkeychecking accept-new
   hashknownhosts yes
   == find
   # Host db-1.lab.invalid found: line 2
   db-1.lab.invalid ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIB...
   == hash
   |1|hZ0bQeX1cJt8mR3sY2kTq1u4VwA=|N7kP2a9G
   |1|r5Jd0cLw3eVbT8mUqQ1x7oYhS2g=|E3tR6w1K
   # Host build-1.example.com found: line 1
   == remove
   # Host build-1.example.com found: line 1
   /tmp/ssh-lab.k3Jf9a/home/.ssh/known_hosts_lab updated.
   Original contents retained as /tmp/ssh-lab.k3Jf9a/home/.ssh/known_hosts_lab.old
   known_hosts_lab
   known_hosts_lab.old
   ```

   A name ending in `.lab.invalid` takes `accept-new` and the file path from the first block, while `hashknownhosts` comes from the wildcard and the wildcard's `yes` for host key checking never applies. After hashing, the names are gone from the file and `-F` still finds them, while a `grep` for the name finds nothing. `-R` kept a `.old` copy, so the removal is reversible in the lab, and the `-f` option kept it away from your real file. If you see something else: no `-f` on a real `ssh-keygen -R` edits `~/.ssh/known_hosts`, so always include it.

8. **Portability, and an unknown option.** Show the Mac-only paste problem and the guard that fixes it.

   ```bash
   cat > "$T/cfg/mac.conf" <<'EOF'
   Host *
       AddKeysToAgent yes
       UseKeychain yes
   EOF
   cat > "$T/cfg/mac-guarded.conf" <<'EOF'
   IgnoreUnknown UseKeychain

   Host *
       AddKeysToAgent yes
       UseKeychain yes
   EOF
   chmod 600 "$T/cfg/mac.conf" "$T/cfg/mac-guarded.conf"

   for f in mac mac-guarded; do echo "== $f"; sshg "$T/cfg/$f.conf" build-1 >/dev/null; echo "exit=$?"; done
   ```

   Expected output on Linux (illustrative, the message wording varies by version):

   ```text
   == mac
   /tmp/ssh-lab.k3Jf9a/cfg/mac.conf line 3: Bad configuration option: usekeychain
   /tmp/ssh-lab.k3Jf9a/cfg/mac.conf: terminating, 1 bad configuration options
   exit=255
   == mac-guarded
   exit=0
   ```

   On macOS the first file parses and both give `exit=0`. A config shared between machines needs the guard, because an unknown option stops ssh before it connects. If you see something else: `Unsupported option` instead of `Bad configuration option` is the same class of failure with a different wording, and a clean first run means your build knows the keyword.

9. **Audit, diff and clean up.** Turn the review into a function you can run on a real config, compare two configs, then remove the sandbox with a guard.

   ```bash
   # audit CONFIG NAME...: fail if any name gets agent forwarding or no host key checking.
   audit() {
     [ -n "${T:-}" ] && [ -f "$T/.ssh-lab-sandbox" ] || { echo "no sandbox: run exercise 1" >&2; return 1; }
     [ -f "${1:-}" ] || { echo "audit: config '${1:-}' not found" >&2; return 1; }
     [ -n "${2:-}" ] || { echo "usage: audit CONFIG NAME..." >&2; return 1; }
     local cfg="$1" name out bad=0
     shift
     for name in "$@"; do
       out="$(sshg "$cfg" "$name")" || { echo "audit: ssh -G failed for $name" >&2; bad=1; continue; }
       echo "$out" | grep -E '^forwardagent ' | grep -qvxF 'forwardagent no' && { echo "FAIL $name: agent forwarding is on"; bad=1; }
       echo "$out" | grep -qE '^stricthostkeychecking (false|no|off)$' && { echo "FAIL $name: host key checking is off"; bad=1; }
     done
     [ "$bad" -eq 0 ] && echo "audit: ok ($# names)"
     return "$bad"
   }

   audit "$T/cfg/wrong.conf" build-1 demo.vendor.invalid
   audit "$T/cfg/right.conf" build-1 demo.vendor.invalid

   echo "== diff of the effective config for one name"
   diff <(sshg "$T/cfg/wrong.conf" demo.vendor.invalid) <(sshg "$T/cfg/right.conf" demo.vendor.invalid)
   ```

   Expected output (illustrative):

   ```text
   FAIL demo.vendor.invalid: agent forwarding is on
   FAIL demo.vendor.invalid: host key checking is off
   audit: ok (2 names)
   == diff of the effective config for one name
   41c41
   < forwardagent yes
   ---
   > forwardagent no
   177c177
   < stricthostkeychecking false
   ---
   > stricthostkeychecking ask
   ```

   The first `audit` finds the vendor name, which only the wildcard covers, and `build-1` passes in both files because its own block set the values. The diff is also your rollback evidence: restore the old file and the diff shows nothing, because client config has no reload step and every new connection reads the file again. Keep the config at mode 600 and `~/.ssh` at 700; the lab sets both, and the permission rules are in Linux 02. Finally remove the sandbox, but only if the path is the one this lesson made.

   ```bash
   if [ -n "${T:-}" ] && [ -f "$T/.ssh-lab-sandbox" ] && case "$T" in */ssh-lab.*) true ;; *) false ;; esac; then
     rm -rf -- "$T" && echo "removed $T" && unset T
   else
     echo "refusing to remove: '${T:-}' is not the sandbox from exercise 1" >&2
   fi
   ```

   If you see something else: a `FAIL` for `build-1` in `right.conf` means a `Host *` block above the specific one is overriding it. Line numbers in the diff vary by version because `-G` prints a long list. A `refusing to remove` message is the guard working, so do not bypass it by hand.

## A review checklist for a real config

Copy this into a change ticket before you edit a real `~/.ssh/config`, and run `audit` against a copy of it in a new sandbox first.

```text
[ ] The file is in order: specific blocks first, "Host *" last, only harmless defaults in it.
[ ] No "ForwardAgent yes" outside a block for one named host, with a comment saying who runs it.
[ ] No "StrictHostKeyChecking no" or "UserKnownHostsFile /dev/null" anywhere.
[ ] Every block with an IdentityFile also has IdentitiesOnly yes.
[ ] Each ProxyCommand has a comment and a link to what it runs; ProxyJump is used where it can be.
[ ] Lab and CI names use their own UserKnownHostsFile.
[ ] Includes use absolute paths, or the sandbox run used the same layout as the real one.
[ ] "ssh -G name" was read for three names: the most specific, a typical one and one that only matches "Host *".
[ ] The previous file is saved, so the rollback is a copy back.
```

## Common mistakes

- Putting `Host *` first and reading the file as if the specific block would win. It is first value wins.
- Setting only `HOME` in a lab and assuming the real `~/.ssh` is out of reach. Pass `-F` and the known_hosts path.
- Running the lab without `env -i`, so an inherited `SSH_AUTH_SOCK` lets a command that connects sign with your real agent.
- Treating `ssh -G` as a connection test. It reads names; it does not open files or sockets.
- Copying `StrictHostKeyChecking no` from a forum to silence a prompt. Use `accept-new` in a dedicated file, or fix the trust.
- Adding `ForwardAgent yes` to a wildcard block. Per host, with a reason, or not at all.
- Relying on a relative `Include` path, or one that only works because of where you ran the command.
- Pasting a Mac config onto Linux without `IgnoreUnknown`, and learning about it from a failed connection.
- Running `ssh-keygen -R` or `-H` without `-f` on a real file, which changes your real known_hosts.

## Check your understanding

1. A file has `Host *` with `ForwardAgent yes` at the top and a `Host build-1` block with `ForwardAgent no` below it. What does `ssh -G build-1` print, and why?
2. Why can a later block not remove an `IdentityFile` added by an earlier one, and what limits its effect?
3. Does a successful `ssh -G` mean the key exists and the host will accept it? What shows that?
4. What does a `ProxyJump` expose to the jump host that `ssh -A` would, and what does it not?
5. Why does the lab pass `-F` and a known_hosts path when `HOME` is already set?
6. What is the trade-off in `HashKnownHosts yes`, and how do you find an entry afterwards?

> [!question]- Answers
>
> 1. `forwardagent yes`. The first obtained value wins, and the wildcard block was read first. Move the specific block above the wildcard.
> 2. `IdentityFile` accumulates into a list, so every matching block adds to it. `IdentitiesOnly yes` limits ssh to the listed files rather than every key in the agent, and `IdentityAgent none` removes the agent as a source.
> 3. No. `ssh -G` reads configuration and never opens a key file, a socket or a connection. A real connection with `-v` shows whether the key was readable, offered and accepted.
> 4. Not your agent. The jump host only sees the encrypted stream and the signatures made on your own machine for its own login. `ssh -A` hands it a socket it could use for as long as you are connected.
> 5. ssh may take the home directory from the account database instead of `HOME`, so `-F` and the option are the reliable way to name the files, and they also skip the system-wide config.
> 6. Hashing hides the names from anyone who reads the file, and it stops you from grepping for them. Use `ssh-keygen -F name -f file` to look an entry up.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/http-caching-and-cdn-basics-in-a-lab|Career 59: HTTP caching in a lab, with Cache-Control, validators, Vary and a stand-in CDN]]. Next optional lesson: [[learn/terraform-state-surgery-in-a-local-lab|Career 61: Terraform state surgery in a local lab]].

Take your own config through the checklist in a sandbox, and keep the audit function somewhere you can reuse it, perhaps with the helpers from [[learn/building-a-personal-ops-toolkit-of-scripts-and-aliases]]. If you manage hosts at scale, read [[patterns/ssh-certificates-from-a-short-lived-user-ca]] for removing per-host trust questions, and [[runbooks/leaked-credential-rotation]] for what to do when a key may have gone somewhere it should not. For a locked-out Compute Engine VM, see [[runbooks/gce-vm-ssh-access-recovery]], and for the wider habits, [[learn/security-basics-for-devops]].

## Sources

- OpenBSD `ssh_config(5)` manual (https://man.openbsd.org/ssh_config): first obtained value, `Host`, `Match`, `Include`, `IdentityFile`, `IdentitiesOnly`, `IdentityAgent`, `ProxyJump`, `ProxyCommand`, `ForwardAgent`, `StrictHostKeyChecking`, `UserKnownHostsFile`, `HashKnownHosts`, `IgnoreUnknown`.
- OpenBSD `ssh(1)` manual (https://man.openbsd.org/ssh): `-F`, `-G`, `-J`, and the order of option sources.
- OpenBSD `ssh-keygen(1)` manual (https://man.openbsd.org/ssh-keygen): `-F`, `-R`, `-H` and `-f`.
- OpenSSH release notes (https://www.openssh.com/releasenotes.html): where to find the release that added `ProxyJump` and `accept-new`.
- RFC 2606 (https://www.rfc-editor.org/rfc/rfc2606) and RFC 5737 (https://www.rfc-editor.org/rfc/rfc5737): reserved names and documentation addresses used in the lab.

The sources were not re-checked on 2026-12-03.

## Related

- [[learn/linux-users-permissions-sudo-and-ssh]]
- [[patterns/ssh-certificates-from-a-short-lived-user-ca]]
- [[runbooks/leaked-credential-rotation]]
- [[learn/cron-and-systemd-timers-failure-casebook]]
- [[learn/lab-setup]]
