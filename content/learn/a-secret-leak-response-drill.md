---
title: "Career 57: A leaked-secret response drill with a stub provider, a history scanner and a purge"
description: "Drill a leaked key end to end in a local lab: scan every ref, audit use, rotate then revoke, weigh history cleanup options and write the first message."
type: guide
tags:
  - learning
  - security
  - incident-management
created: 2026-12-04
modified: 2026-12-04
draft: false
---

> [!info] Level: middle | Time: about 4 h | You need: [[learn/security-basics-for-devops|Security 01: Security basics every DevOps engineer must know]] (this lesson extends its exercise 2), [[learn/git-merge-rebase-and-undo|Git 02: Merge, rebase, conflicts and undoing mistakes]] and [[learn/lab-setup|Start 01: Set up your lab]] | Lab: Lab A, a Linux or macOS shell with Python 3.11 or newer, `git` and `curl`; everything is generated locally and bound to `127.0.0.1`, with no cloud account and no real credential

> [!info] What was run, and what only read
> The stub provider, the scanner, the repository builder and every step except the purge were run on a Linux machine with Python 3.13, git 2.43.0, curl 8.5.0 and Bash. The scanner and provider outputs below come from that run, except that commit IDs, timestamps and temporary paths differ on every run and the elapsed times are not measured. `zsh` was not available there, so zsh compatibility is by construction (no arrays, no `exit`, quoted expansions) and not tested; macOS was not tested either. The purge in exercise 7 uses `git filter-repo`, which was not installed, so that command and its output are not verified; the clone, force-push and stale-clone steps around it were checked with `git filter-branch` doing the rewriting instead. Not verified: `filter-repo` flags and behaviour for your version, what your Git host does to cached views and pull-request refs, and the current gitleaks rule IDs. This lesson uses no `kubectl` or `helm`, so the `kind-lab` context rule does not apply. Every "key" here is a fake built at run time from a seed; none opens anything real.

> [!warning] Local repositories only
> The purge rewrites history and force-pushes. In this lab the "remote" is a bare repository in a temporary directory. Do not point any of these commands at a shared remote, and do not run the scanner's output through a chat tool or a CI log without the redaction check in exercise 4.

> [!warning] Not legal or HR advice
> Whether a leak must be reported to customers, partners, a regulator or an insurer, and what an employment policy says about the person who committed it, are legal and organisational questions. This page covers the engineering side and the shape of the first internal message. Take the reporting question to your security contact and, where it applies, your legal team.

Deleting a file from the latest commit is the first thing almost everyone does after a leak, and it is the one step that fixes nothing. The key is in every earlier commit, in every clone, and possibly in a branch, a tag or a stash nobody remembers. [[learn/security-basics-for-devops|Security 01]] gives the order of operations, and [[runbooks/leaked-credential-rotation]] has the per-provider commands. This lesson is the rehearsal that connects them: a leak you can plant, find, contain, clean and write up on your laptop, so the first real one is not your first.

The case below is invented (an invented team and an invented provider). A small platform team kept a private repository for an invoice exporter. A weekly job scanned it for secrets and, one Monday, reported a single finding: a provider API key added to a settings file some weeks earlier and deleted a few commits later. The team's first reaction was relief that the file was gone. The second, from the person who wrote the scan, was that the file being gone was exactly why a tip-only check would never have found it, and that the real question was how many other copies existed and who had used the key meanwhile.

## What you will learn

- Why a leak response scans every ref and not only the current files, and what a server-side scan cannot see.
- How to build a small, redacted scanner with the standard library, and why it is a tripwire and not proof.
- Why you check the provider's audit trail and find every consumer before revoking, and how rotation and revocation are ordered.
- The three history-cleanup options, what each one does not reach, and why none of them replaces rotation.
- How to write the first-hour message and a post-incident checklist without repeating the secret in either.

## The decisions, before the story

### Scan scope

A scan of the working tree finds only what is in the files now. A scan of the default branch's history finds the deleted file. A scan of every ref also finds the feature branch, tags and remote-tracking branches. Use every ref. Two things stay invisible even then. A stash lives only in the clone that made it, so a scan of the server never sees it; run the scanner in your own clone as well. And `git log --all` follows refs, so a commit that no ref reaches any more (a branch deleted after a force-push, say) is missed until garbage collection removes it. Treat "the scan is clean" as "no ref reachable from here shows the shapes I know", which is a smaller claim.

### What the fake looks like

Build fakes at run time from parts, so no key-shaped text sits in the page or in your shell history. Make them deterministic, hashed from a fixed seed, so the expected output repeats from run to run and a fingerprint in this lesson matches the fingerprint on your screen. Avoid an `EXAMPLE` suffix: the pattern note explains that many default rule sets allowlist it, so the scanner would skip your own test data.

### Contain first or investigate first

Containment has two moves that people blur together. Rotation issues a new credential and switches consumers to it. Revocation makes the old one stop working. Revoking is what ends the exposure, and it breaks every consumer you did not find. The drill's order is: confirm the leak is real, read the provider's audit trail for use you do not recognise, list consumers, issue the new credential, switch, verify, and only then revoke. If the audit trail shows use you cannot explain, the order compresses, because an outage costs less than a live stolen key; you revoke at once and repair the consumers afterwards. That is a judgement made with a person on the keyboard, not a default.

One more point about confirming. Matching the leaked value's fingerprint against the fingerprints the provider lists tells you the key is real without presenting it to the provider. Using a found credential to see whether it works is a step you would never take with somebody else's, and the habit is better kept for your own as well.

### Rotation before cleanup

Rotation first, always. After rotation the leaked value opens nothing, so the history purge is tidiness: it stops the old value being copied around and keeps scanners quiet. A purge that goes wrong is an annoyance. A purge done in place of rotation is an open door with a tidier log. GitHub's own guidance on removing sensitive data says that rewriting history does not undo the exposure; "rotate regardless" is my reading of that, not a sentence in their page.

### Cleanup options

| Option                                                   | Effort                           | What it disrupts                                                        | What it does not reach                                                                 |
| -------------------------------------------------------- | -------------------------------- | ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Rotate only, leave history                               | Minutes                          | Nothing                                                                 | Nothing is removed, so scanners keep flagging it until it is allowlisted with a reason |
| Rewrite with `git filter-repo`, force-push, re-clone     | Hours, plus coordination         | Every open merge request, every signed tag and commit hash, every clone | Other people's clones, forks, CI caches, build logs, artifacts, container images       |
| Rewrite, then ask the host to drop cached views and refs | The above, plus a support ticket | The above                                                               | Anything already copied off the host; the host's own timing is theirs to state         |

For a small private repo with a handful of clones and a revoked key, the first row is a reasonable answer, written down with its reason. For anything that was public, or any repo that people fork, plan on the second and third rows and still treat the value as burnt. Rewriting also changes every commit ID after the first change, so old clones that pull or push can bring the old history straight back. That behaviour is what exercise 7 shows.

### Scanner output

The scanner prints the commit, file, line, rule name and a short hash fingerprint of the value, never the value. A report that includes the value is a second leak, delivered to whoever reads the CI log. Build the redaction into the tool rather than into the habits of whoever runs it. [[learn/building-a-searchable-personal-knowledge-base|Career 34]] and [[learn/writing-an-on-call-handover-note-and-shift-routine|Career 38]] describe the same rule for their own guards, and [[learn/reading-and-debugging-a-ci-pipeline-casebook|Career 44]] has the lesson that a validator's own output can leak what it was checking. Exit non-zero on a finding, so a pipeline can fail on it.

### Who is told, and in what order

Security contact first, because they own the process and the legal questions. Then the owner of the service the key belongs to, then the owners of anything that calls it. Vendors and customers only as policy and law require, decided by the people who own that decision. The first message states facts and unknowns, names the fingerprint instead of the value, and asks for the thing you need: the owners of every job that uses the provider. [[learn/writing-incident-status-updates-under-pressure|Career 32]] covers status craft in general. Only the leak-specific rules are here.

## What a pattern scanner can and cannot tell you

The scanner you build has two rules: a key shape, and an assignment to a name that contains `secret`, `token`, `password` or `api_key` whose value has high enough Shannon entropy. Both are heuristics. They find what their author remembered. A key in an unknown shape, a value split across two lines, a base64-encoded config file or a secret in a binary will pass. Entropy also misfires in the other direction: a 40-character hex string is mostly a Git commit ID or a checksum, and it scores like a token. The lab plants one such decoy so you handle a false positive the way you would in production, by allowlisting its fingerprint with a written reason and not by lowering the threshold. [[learn/regular-expressions-for-operators-without-footguns|Career 48]] makes the general point that a regex is not the only control, and [[patterns/secret-scanning-pre-commit-and-ci]] has the production setup. Use the scanner to learn the mechanics, and a maintained tool in the pipeline.

The mechanics worth copying are small. The scanner streams `git log --all -p -U0` and reads it line by line, so a large history does not sit in memory. It looks only at added lines, because a removed line is not a new exposure and the commit that added it is already in the stream. It tracks the commit, the file and the new-side line number from the hunk headers. It calls `git` with a list of arguments and never through a shell. For stash entries, which are merge commits, it asks git for the diff against the first parent; without that, a stash would show no diff at all and the scanner would miss it.

## The drill, day by day

None of the figures in this account were measured. They are the story's own, and none is a recommendation.

### Monday: is it real?

The scan reported one finding. The first fork was whether to spend time proving it was a real key. The engineer on duty took the fingerprint from the report, listed the fingerprints the provider held for the team's account, and found a match with a key marked active. That settled it in a few minutes without presenting the value anywhere. She then posted a short message to the security contact with the fingerprint, the file, the commit and the line, and said what was not known.

The second fork was scope. The weekly job had scanned the default branch's history. She reran the scan against every ref, and it found a second copy in a script on an old feature branch. A teammate ran the scanner in his own clone and found a third, in a stash made while testing locally. A server scan could not have seen that one. Three copies of the key, one of them never pushed, and the first report had said "one finding".

### Monday afternoon: who has been using it?

The provider's audit view listed calls by key, with a time and a client string. Most were the exporter's own client string. One, from a client string nobody recognised, had arrived after the commit date. The fork here was whether that call changed the order. It did. The team had been planning the careful sequence (new key, switch, verify, revoke) and decided that an unexplained use meant they would revoke as soon as the new key was in place, without waiting for a quiet hour. Nobody could say whether the call was a scanner, a curious teammate or something worse, and they agreed that not knowing was the answer.

They issued a new key, wrote it to the exporter's secret store, redeployed the exporter, confirmed that its next call succeeded, and revoked the old key.

### What went wrong: the job nobody listed

Two days later a weekly reporting job on a different host failed with an authentication error. It read its key from a file of its own, copied from the same source months before. The audit view the team had read covered only a recent window, and the job had not run inside it, so it never showed up as a consumer. The failure was caught because the job alerted on non-zero exit, and it was repaired in a short time once somebody searched that host for the provider's name. The lesson they took was to write the consumer list from the repositories and hosts, not from one provider screen, before any revocation, and to treat the audit trail as evidence of use, not as a complete inventory.

### The purge, and the clone that came back

With the key revoked, the team debated cleanup. One camp wanted nothing changed: the key was dead, history rewrites break open merge requests, and a note on the scanner's allowlist would do. The other camp wanted the value gone, because it would otherwise be flagged forever and copied into every new clone. They chose the rewrite, scheduled it for a quiet afternoon, and ran it on a fresh mirror clone. Their mistake was a missing mirror backup of the original. It did not matter this time. The one that did matter was the stale clone: a teammate who had not been told ran `git push --force` from an old working copy the next morning, restoring the old history and the old key to the remote. The weekly scan found it the following Monday. Because the key was already revoked, the cost was one more flagged finding and another rewrite, which is the reason rotation comes first.

Their changes afterwards were small. A branch protection rule blocked force-pushes to the default branch. The team's announcement for the rewrite told everyone to delete their clones and not to pull. And the checklist at the end of this page got a line about stale clones.

### What would change on a second try

They would take the consumer list from code and hosts before looking at the audit view. They would run the scanner in every clone that mattered, not only on the server. They would back up with `git clone --mirror` before the rewrite and announce it before it started. And they would record the cleanup decision, with its reason, in the incident notes, not in somebody's memory.

## What this drill cannot show

The stub provider is cleaner than any real one. A real provider has several kinds of credential, delayed revocation, rate limits on its own admin calls, an audit log with its own retention and a support route you cannot script. Your Git host has cached views, pull-request refs and forks that this lab's bare repository does not. Your CI has caches, logs and artifacts that may hold the value. Your container registry may hold an image with the file baked in. None of those is rehearsed here, and each belongs on the "not reached" list in the incident record, with an owner and a date to check.

The drill also assumes a team that can all be told. Open source projects and large organisations cannot be, and for them the force-push plan changes shape: a rewrite is rarely the answer and the key's death is the whole defence.

## When I would not do this

For a personal repository with no other consumers, the full drill is ceremony: rotate the key, delete the repo's copy, move on, and perhaps rewrite if the repo is public and tidy history matters to you. I would not run the purge at all where the host or policy forbids rewriting history; rotate, revoke, allowlist the fingerprint with a reason and document it. And I would not run the purge part of this lab against any shared remote, however convenient, because a mirror force-push to the wrong URL is a good way to turn a rehearsal into an incident.

## Hands-on exercises

Run these in Lab A. They are zsh and Bash compatible, none uses `exit`, `return` or `set -e` in your interactive shell (the scripts the exercises write do use them, and run as their own processes), and every loop is bounded and prints a message when it gives up. Outputs come from separate runs, so the short commit IDs in one block need not appear in another, your commit IDs, times and temporary paths will differ, and the fingerprints are the same as yours only because the fakes are deterministic. Run them in order in one shell.

1. **Build the stub provider and start it.** It accepts or rejects keys, lets you issue and revoke them, and keeps an audit log. It listens on `127.0.0.1` only and refuses to start without an admin token.

   ```bash
   WORK="$(mktemp -d)"
   [ -d "$WORK" ] || { echo "mktemp failed; do not continue" >&2; WORK=""; }
   [ -n "$WORK" ] && mkdir -p "$WORK/lab" "$WORK/secrets" && chmod 700 "$WORK/secrets"
   export LAB_PORT=18080
   curl -s -o /dev/null "http://127.0.0.1:$LAB_PORT/" && echo "something already answers on $LAB_PORT; choose another LAB_PORT" >&2

   cat > "$WORK/lab/fakes.py" <<'EOF'
   """Deterministic fake credentials for the drill. None of these is a real secret."""
   import hashlib
   import sys

   PREFIX = "lab" + "k_"  # joined at run time so the page never holds a key-shaped literal


   def fake_key(seed: str) -> str:
       """Same seed, same fake key, so the expected output repeats from run to run."""
       return PREFIX + hashlib.sha256(("drill:" + seed).encode()).hexdigest()[:32]


   def fake_token(seed: str) -> str:
       """A 40-character hex token for the generic rule."""
       return hashlib.sha256(("drill-token:" + seed).encode()).hexdigest()[:40]


   def fingerprint(value: str) -> str:
       return hashlib.sha256(value.encode()).hexdigest()[:8]


   if __name__ == "__main__":
       # usage: fakes.py key SEED | token SEED | fp-key SEED   (key and token write to stdout; use a redirect)
       kind, seed = sys.argv[1], sys.argv[2]
       if kind == "fp-key":
           print(fingerprint(fake_key(seed)))
       elif kind in ("key", "token"):
           print(fake_key(seed) if kind == "key" else fake_token(seed))
       else:
           sys.exit("usage: fakes.py key|token|fp-key SEED")
   EOF

   cat > "$WORK/lab/provider.py" <<'EOF'
   """A stub 'provider' for the drill: accepts or rejects keys and keeps an audit log.
   Listens on 127.0.0.1 only. State lives in memory, so a restart forgets rotations."""
   import hashlib
   import json
   import os
   import sys
   from datetime import datetime, timezone
   from http.server import BaseHTTPRequestHandler, HTTPServer

   import fakes

   ADMIN = os.environ.get("LAB_ADMIN_TOKEN", "")
   if len(ADMIN) < 16:
       sys.exit("LAB_ADMIN_TOKEN must be set (16+ characters); refusing to start")
   PORT = int(sys.argv[1])
   AUDIT = sys.argv[2]
   KEYS: dict[str, bool] = {}  # sha256 of a key -> active
   ISSUED = 0


   def digest(key: str) -> str:
       return hashlib.sha256(key.encode()).hexdigest()


   KEYS[digest(fakes.fake_key("leak-main"))] = True  # the key that will be leaked


   class Handler(BaseHTTPRequestHandler):
       def log_message(self, *args):  # no access log on stderr
           pass

       def reply(self, code: int, body: str = "") -> None:
           data = body.encode()
           self.send_response(code)
           self.send_header("Content-Length", str(len(data)))
           self.end_headers()
           self.wfile.write(data)

       def audit(self, fp: str, code: int) -> None:
           row = {"ts": datetime.now(timezone.utc).isoformat(timespec="seconds"), "fp": fp,
                  "status": code, "ua": self.headers.get("User-Agent", "-"), "path": self.path}
           with open(AUDIT, "a", encoding="utf-8") as fh:
               fh.write(json.dumps(row) + "\n")

       def admin_ok(self) -> bool:
           return self.headers.get("X-Admin", "") == ADMIN

       def do_GET(self):
           if self.path == "/v1/ping":
               auth = self.headers.get("Authorization", "")
               key = auth[7:] if auth.startswith("Bearer ") else ""
               code = 200 if KEYS.get(digest(key), False) else 401
               self.audit(fakes.fingerprint(key), code)
               self.reply(code, "ok\n" if code == 200 else "rejected\n")
           elif self.path == "/admin/keys" and self.admin_ok():
               self.reply(200, "".join(f"{h[:8]} {'active' if a else 'revoked'}\n" for h, a in KEYS.items()))
           else:
               self.reply(404)

       def do_POST(self):
           global ISSUED
           if not self.admin_ok():
               self.reply(403)
           elif self.path == "/admin/issue":
               ISSUED += 1
               key = fakes.fake_key(f"issued-{ISSUED}")
               KEYS[digest(key)] = True
               self.reply(200, key + "\n")
           elif self.path.startswith("/admin/revoke/"):
               target = self.path.rsplit("/", 1)[1]
               hits = [h for h in KEYS if h.startswith(target)] if len(target) >= 8 else []
               if len(hits) == 1:
                   KEYS[hits[0]] = False
                   self.reply(200, "revoked\n")
               else:
                   self.reply(404, "no single key with that prefix\n")
           else:
               self.reply(404)


   HTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
   EOF

   cat > "$WORK/lab/consumer.sh" <<'EOF'
   #!/usr/bin/env bash
   # usage: consumer.sh NAME KEYFILE   (prints the HTTP status the provider returned)
   set -Eeuo pipefail
   [ "$#" -eq 2 ] || { echo "usage: consumer.sh NAME KEYFILE" >&2; exit 2; }
   [ -r "$2" ] || { echo "cannot read key file: $2" >&2; exit 2; }
   : "${LAB_PORT:?LAB_PORT must be set}"
   # printf is a shell builtin and curl reads the header from stdin, so the key never appears in ps output
   printf 'Authorization: Bearer %s\n' "$(cat "$2")" |
     curl -s -o /dev/null -w '%{http_code}\n' -A "$1/1.0" -H @- "http://127.0.0.1:${LAB_PORT}/v1/ping"
   EOF
   chmod +x "$WORK/lab/consumer.sh"

   ADMIN="$(python3 -c 'import secrets; print(secrets.token_hex(16))')"
   ( cd "$WORK/lab" && LAB_ADMIN_TOKEN="$ADMIN" exec python3 provider.py "$LAB_PORT" "$WORK/audit.jsonl" ) > "$WORK/provider.log" 2>&1 &
   PROVIDER_PID=$!
   admin() { printf 'X-Admin: %s\n' "$ADMIN" | curl -s -H @- "$@"; }

   TRY=1; MAXTRY=20; READY=no
   while [ "$TRY" -le "$MAXTRY" ] && [ "$READY" = no ]; do
     if [ "$(admin -o /dev/null -w '%{http_code}' "http://127.0.0.1:$LAB_PORT/admin/keys" 2>/dev/null)" = 200 ]; then READY=yes; else TRY=$((TRY + 1)); sleep 0.5; fi
   done
   [ "$READY" = yes ] && echo "provider ready after $TRY attempt(s)" || echo "provider not ready after $MAXTRY attempts; read $WORK/provider.log" >&2
   admin "http://127.0.0.1:$LAB_PORT/admin/keys"
   ```

   Now give the two consumers their key, the way a team would: the exporter's secret file, and a copy that a weekly job on another host keeps. Both live outside any repository.

   ```bash
   python3 "$WORK/lab/fakes.py" key leak-main > "$WORK/secrets/invoice-exporter.key"
   cp "$WORK/secrets/invoice-exporter.key" "$WORK/secrets/weekly-report.key"
   chmod 600 "$WORK/secrets/"*.key
   "$WORK/lab/consumer.sh" invoice-exporter "$WORK/secrets/invoice-exporter.key"
   ```

   Expected output:

   ```text
   provider ready after 2 attempt(s)
   90409515 active
   200
   ```

   The first token is the fingerprint of the key that is about to leak, and `200` is the exporter working. In zsh an interactive shell may also print a job line such as `[1] 48213` when the provider starts. If you see something else: `not ready after 20 attempts` means the provider died, usually because the port is taken (change `LAB_PORT` and start again from the top), so read `provider.log`. A provider that never becomes ready with the right admin token means an older provider still holds the port, so find it with `pgrep -f provider.py`, stop it and start again from the top.

2. **Write the scanner and test it on a text file.** The scanner is the tool the drill leans on, so read it before you run it. It prints a fingerprint and never the value, and its `--text` mode exists so you can check your own messages before you post them.

   ```bash
   cat > "$WORK/lab/scanner.py" <<'EOF'
   """History scanner for the drill. A tripwire, not proof: it finds only the shapes it knows.
   It never prints a matched value, only a short hash fingerprint.
   Exit codes: 0 nothing found, 1 findings, 2 usage or git error."""
   import argparse
   import json
   import math
   import re
   import subprocess
   import sys
   from collections import Counter
   from pathlib import Path

   import fakes

   KEY_RULE = ("lab-key", re.compile(r"\blabk_[0-9a-f]{32}\b"))
   GENERIC = re.compile(
       r"""(?ix)\b[\w.-]*(?:secret|token|passw(?:or)?d|api[_-]?key)[\w.-]*\s*[=:]\s*["']?([A-Za-z0-9+/=_-]{20,})["']?""")
   ENTROPY_MIN = 3.5
   MAX_LINE = 2000


   def entropy(text: str) -> float:
       counts = Counter(text)
       return -sum(n / len(text) * math.log2(n / len(text)) for n in counts.values())


   def scan_line(line: str) -> list[tuple[str, str]]:
       """Return (rule, fingerprint) pairs for one line. The value never leaves this function."""
       if len(line) > MAX_LINE:
           return []
       found: dict[str, str] = {}
       for m in KEY_RULE[1].finditer(line):
           found[fakes.fingerprint(m.group(0))] = KEY_RULE[0]
       for m in GENERIC.finditer(line):
           value = m.group(1)
           fp = fakes.fingerprint(value)
           if fp not in found and entropy(value) >= ENTROPY_MIN:
               found[fp] = "generic-assignment"
       return [(rule, fp) for fp, rule in found.items()]


   def scan_history(repo: str):
       cmd = ["git", "-C", repo, "log", "--all", "-p", "-U0", "--no-color", "--no-ext-diff",
              "--no-textconv", "--diff-merges=first-parent", "--format=COMMIT %H %cI"]
       proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, errors="replace")
       commit = when = path = ""
       lineno = 0
       for raw in proc.stdout:
           line = raw.rstrip("\n")
           if line.startswith("COMMIT "):
               _, commit, when = line.split(" ", 2)
           elif line.startswith("+++ "):
               path = line[6:] if line.startswith("+++ b/") else ""
           elif line.startswith("@@"):
               m = re.search(r"\+(\d+)", line)
               lineno = int(m.group(1)) if m else 0
           elif line.startswith("+") and path:
               for rule, fp in scan_line(line[1:]):
                   yield {"commit": commit[:10], "when": when, "path": path, "line": lineno, "rule": rule, "fp": fp}
               lineno += 1
       err = proc.stderr.read()
       if proc.wait() != 0:
           raise RuntimeError("git log failed: " + err.strip()[:200])


   def scan_text(path: str):
       with open(path, encoding="utf-8", errors="replace") as fh:
           for n, line in enumerate(fh, 1):
               for rule, fp in scan_line(line.rstrip("\n")):
                   yield {"commit": "-", "when": "-", "path": path, "line": n, "rule": rule, "fp": fp}


   def main() -> int:
       ap = argparse.ArgumentParser(description=__doc__)
       ap.add_argument("--repo", help="scan every ref of this repository, added lines only")
       ap.add_argument("--text", help="scan one plain text file instead (for messages and reports)")
       ap.add_argument("--allow", help="file of 'fingerprint reason' lines to ignore")
       ap.add_argument("--json", dest="json_out", help="also write a redacted JSON report here")
       args = ap.parse_args()
       if bool(args.repo) == bool(args.text):
           ap.error("give exactly one of --repo or --text")
       allowed: set[str] = set()
       if args.allow:
           for row in Path(args.allow).read_text(encoding="utf-8").splitlines():
               if row.strip() and not row.startswith("#"):
                   allowed.add(row.split()[0])
       try:
           findings = list(scan_history(args.repo) if args.repo else scan_text(args.text))
       except (OSError, RuntimeError) as exc:
           print(f"scan failed: {exc}", file=sys.stderr)
           return 2
       findings = [f for f in findings if f["fp"] not in allowed]
       for f in findings:
           print(f"{f['commit']:10}  {f['path']}:{f['line']}  {f['rule']}  fp={f['fp']}  {f['when']}")
       print(f"{len(findings)} finding(s); {len({f['fp'] for f in findings})} distinct fingerprint(s)")
       if args.json_out:
           Path(args.json_out).write_text(json.dumps(findings, indent=2) + "\n", encoding="utf-8")
       return 1 if findings else 0


   if __name__ == "__main__":
       sys.exit(main())
   EOF

   printf 'nothing secret on this line\n' > "$WORK/clean.txt"
   printf 'my key is %s\n' "$(python3 "$WORK/lab/fakes.py" key leak-main)" > "$WORK/dirty.txt"
   ( cd "$WORK/lab" && python3 scanner.py --text "$WORK/clean.txt"; echo "exit=$?" )
   ( cd "$WORK/lab" && python3 scanner.py --text "$WORK/dirty.txt"; echo "exit=$?" )
   ```

   Expected output (your temporary path will differ):

   ```text
   0 finding(s); 0 distinct fingerprint(s)
   exit=0
   -           /tmp/tmp.Qm3vXk9d2R/dirty.txt:1  lab-key  fp=90409515  -
   1 finding(s); 1 distinct fingerprint(s)
   exit=1
   ```

   The finding carries the same `90409515` the provider listed, so you can match a finding to a provider key without the value ever appearing. If you see something else: `ModuleNotFoundError: fakes` means you ran the scanner from another directory, so run it from `$WORK/lab` as shown. A syntax error on the type hints means Python older than 3.9.

3. **Plant the leaks.** This script builds a repository with four real leaks and one decoy: a key committed then deleted, a generic token still at the tip, a key on a side branch, and a key in a stash. Its commits use a fixed fake identity set per command, with hooks off, so it touches no Git configuration.

   ```bash
   cat > "$WORK/lab/make_repo.sh" <<'EOF'
   #!/usr/bin/env bash
   # usage: make_repo.sh DEST   (DEST must not exist). Plants four fake leaks and one decoy.
   set -Eeuo pipefail
   [ "$#" -eq 1 ] || { echo "usage: make_repo.sh DEST" >&2; exit 2; }
   [ ! -e "$1" ] || { echo "$1 already exists; refusing to touch it" >&2; exit 2; }
   HERE="$(cd "$(dirname "$0")" && pwd)"
   DEST="$1"
   g() { git -C "$DEST" -c user.name='Drill User' -c user.email='drill@example.invalid' -c commit.gpgsign=false -c core.hooksPath=/dev/null "$@"; }
   git init -q -b main "$DEST"
   mkdir -p "$DEST/config" "$DEST/scripts"
   printf 'def main():\n    print("exporting invoices")\n' > "$DEST/app.py"
   printf '# invoice-exporter (invented)\n' > "$DEST/README.md"
   g add -A && g commit -q -m "Add exporter skeleton"

   { printf 'PROVIDER_URL=http://127.0.0.1:18080\nPROVIDER_KEY='; python3 "$HERE/fakes.py" key leak-main; } > "$DEST/config/prod.env"
   g add -A && g commit -q -m "Add production settings"

   printf 'build_token = %s\n' "$(python3 -c 'import hashlib; print(hashlib.sha256(b"decoy").hexdigest()[:40])')" > "$DEST/config/build.ini"
   { printf 'api_token = '; python3 "$HERE/fakes.py" token leak-head; } >> "$DEST/config/build.ini"
   g add -A && g commit -q -m "Add build settings"

   g rm -q config/prod.env && printf 'PROVIDER_URL=http://127.0.0.1:18080\n' > "$DEST/config/prod.env.example"
   g add -A && g commit -q -m "Remove production settings"

   g switch -q -c feature/report
   { printf '#!/bin/sh\nKEY='; python3 "$HERE/fakes.py" key leak-branch; } > "$DEST/scripts/report.sh"
   g add -A && g commit -q -m "Add report script"
   g switch -q main

   { printf 'TEST_KEY='; python3 "$HERE/fakes.py" key leak-stash; } >> "$DEST/app.py"
   g stash push -q -m "wip: local test"
   echo "built $DEST"
   EOF
   chmod +x "$WORK/lab/make_repo.sh"
   "$WORK/lab/make_repo.sh" "$WORK/repo"
   git -C "$WORK/repo" log --all --oneline --graph
   git -C "$WORK/repo" stash list
   ```

   Expected output (your commit IDs will differ):

   ```text
   built /tmp/tmp.Qm3vXk9d2R/repo
   * dbc874e Add report script
   | * 83a4afd On main: wip: local test
   |/|
   | * 03cf68a index on main: 712a2d0 Remove production settings
   |/
   * 712a2d0 Remove production settings
   * a804d2d Add build settings
   * ec09172 Add production settings
   * f5d7d2c Add exporter skeleton
   stash@{0}: On main: wip: local test
   ```

   The two commits with `index on main` and `On main` are the stash, and `--all` includes them because `refs/stash` is a ref. If you see something else: `already exists; refusing to touch it` means `$WORK/repo` is left over, so start a fresh `WORK` from exercise 1. `unknown option 'initial-branch'` or `switch` not found means a Git older than 2.28 or 2.23.

4. **Scan every ref, and check that the report holds no values.** Run it, save a JSON report, and then prove that neither output contains anything key-shaped.

   ```bash
   ( cd "$WORK/lab" && python3 scanner.py --repo "$WORK/repo" --json "$WORK/report.json" > "$WORK/scan.txt"; echo "exit=$?" )
   cat "$WORK/scan.txt"
   echo "key-shaped strings in the output: $(cat "$WORK/scan.txt" "$WORK/report.json" | grep -c 'labk_[0-9a-f]\{8\}' || true)"
   ```

   Expected output (your commit IDs and timestamps will differ):

   ```text
   exit=1
   dbc874ebba  scripts/report.sh:2  lab-key  fp=0593b266  2026-12-04T00:37:55+00:00
   83a4afdd5a  app.py:3  lab-key  fp=a302b40f  2026-12-04T00:37:55+00:00
   1983ce227c  config/build.ini:1  generic-assignment  fp=4cdbe8e1  2026-12-04T00:37:55+00:00
   1983ce227c  config/build.ini:2  generic-assignment  fp=7de81fb0  2026-12-04T00:37:55+00:00
   a9d2f3310f  config/prod.env:2  lab-key  fp=90409515  2026-12-04T00:37:55+00:00
   5 finding(s); 5 distinct fingerprint(s)
   key-shaped strings in the output: 0
   ```

   Five findings: the key deleted from `prod.env` (`90409515`, the one the provider holds), the branch copy, the stash copy, and two in `build.ini`. Line 1 of `build.ini` is the decoy: a hash that happens to sit beside the word `token`. Line 2 is a real token. Allowlist the decoy by fingerprint, with the reason written next to it, and scan again.

   ```bash
   printf '# fingerprint reason\n4cdbe8e1 build_token on config/build.ini line 1 is a commit hash, not a secret\n' > "$WORK/allow.txt"
   ( cd "$WORK/lab" && python3 scanner.py --repo "$WORK/repo" --allow "$WORK/allow.txt" > "$WORK/scan2.txt"; echo "exit=$?"; tail -n 1 "$WORK/scan2.txt" )
   ```

   Expected: `exit=1`, then `4 finding(s); 4 distinct fingerprint(s)`. If you see something else: `3 finding(s)` means the stash was not created in exercise 3. `exit=0` with no findings means the scan did not see the repository, so check the path. A count of key-shaped strings above zero means a value reached the output, which is a defect in the scanner, not in your repo: stop and fix it before using the tool anywhere real.

5. **Read the audit trail and find who used the key.** Simulate use: the exporter calls twice with the leaked key, and a client nobody recognises calls once from a copy of it. Then summarise the provider's log by client and key.

   ```bash
   "$WORK/lab/consumer.sh" invoice-exporter "$WORK/secrets/invoice-exporter.key" > /dev/null
   "$WORK/lab/consumer.sh" invoice-exporter "$WORK/secrets/invoice-exporter.key" > /dev/null
   python3 "$WORK/lab/fakes.py" key leak-main > "$WORK/probe.key"
   "$WORK/lab/consumer.sh" curl-probe "$WORK/probe.key"
   rm -f "$WORK/probe.key"

   python3 - "$WORK/audit.jsonl" <<'PY'
   import json, sys
   from collections import defaultdict
   rows = [json.loads(line) for line in open(sys.argv[1], encoding="utf-8")]
   groups = defaultdict(list)
   for r in rows:
       groups[(r["ua"], r["fp"], r["status"])].append(r["ts"])
   for (ua, fp, status), stamps in sorted(groups.items()):
       print(f"{ua:24} fp={fp} status={status} calls={len(stamps)} first={min(stamps)}")
   PY
   git -C "$WORK/repo" log --all --diff-filter=A --format='first commit of prod.env: %cI' -- config/prod.env
   admin "http://127.0.0.1:$LAB_PORT/admin/keys"
   ```

   Expected output (timestamps are your own):

   ```text
   200
   curl-probe/1.0           fp=90409515 status=200 calls=1 first=2026-12-04T00:38:41+00:00
   invoice-exporter/1.0     fp=90409515 status=200 calls=3 first=2026-12-04T00:38:40+00:00
   first commit of prod.env: 2026-12-04T00:37:55+00:00
   90409515 active
   ```

   Three consumers' worth of questions come out of that table. The exporter is expected. `curl-probe` is not on your list of known clients, and it has the leaked key's fingerprint, so some copy of the key is being used by something unknown. The `calls=3` includes the exercise 1 check. The weekly job does not appear at all, because it has not run in this window: that absence is the trap in the story. Do not read the audit trail as a list of consumers. If you see something else: an empty table means the provider logged to another path, so check `$WORK/audit.jsonl` exists. A `status=401` row for the leaked key means it is already revoked.

6. **Rotate, switch, revoke, and meet the job you forgot.** Issue a new key, write it where the exporter reads it, check the exporter, then revoke the old one by fingerprint and check that the job you did not list now fails.

   ```bash
   admin -X POST "http://127.0.0.1:$LAB_PORT/admin/issue" > "$WORK/secrets/invoice-exporter.key.new"
   chmod 600 "$WORK/secrets/invoice-exporter.key.new"
   mv "$WORK/secrets/invoice-exporter.key.new" "$WORK/secrets/invoice-exporter.key"
   echo "exporter with the new key: $("$WORK/lab/consumer.sh" invoice-exporter "$WORK/secrets/invoice-exporter.key")"

   OLD_FP="$(python3 "$WORK/lab/fakes.py" fp-key leak-main)"
   admin -X POST "http://127.0.0.1:$LAB_PORT/admin/revoke/$OLD_FP"
   admin "http://127.0.0.1:$LAB_PORT/admin/keys"
   echo "exporter after revoking:  $("$WORK/lab/consumer.sh" invoice-exporter "$WORK/secrets/invoice-exporter.key")"
   echo "weekly job (old copy):    $("$WORK/lab/consumer.sh" weekly-report "$WORK/secrets/weekly-report.key")"
   ```

   Expected output:

   ```text
   exporter with the new key: 200
   revoked
   90409515 revoked
   ccc411c1 active
   exporter after revoking:  200
   weekly job (old copy):    401
   ```

   The `401` is two things at once: proof that the old key is dead, and the outage you caused by not listing the weekly job. Repair it, then check that every consumer you know of works and that the old value fails from a second copy, which `weekly-report.key` was until now.

   ```bash
   cp "$WORK/secrets/invoice-exporter.key" "$WORK/secrets/weekly-report.key"
   echo "weekly job after repair: $("$WORK/lab/consumer.sh" weekly-report "$WORK/secrets/weekly-report.key")"
   python3 "$WORK/lab/fakes.py" key leak-main > "$WORK/probe.key"
   echo "old value from a probe:   $("$WORK/lab/consumer.sh" curl-probe "$WORK/probe.key")"
   rm -f "$WORK/probe.key"
   ```

   Expected: `200` for the weekly job and `401` for the probe. The new key's fingerprint (`ccc411c1` here) matches yours because the fakes are deterministic. In a real provider, take the new credential from the provider's own issuance flow into the secret manager directly, never through a terminal or a chat. If you see something else: `403` from `admin` means the token variable is missing in this shell. `no single key with that prefix` means the fingerprint did not resolve to one key. A `401` for the exporter after the switch means the key file does not hold the new key, so check the `mv`.

7. **Rewrite the history on a mirror, push, and watch a stale clone.** Make the "remote", take a mirror backup, clone a colleague's working copy, then purge on a separate mirror clone. This step uses `git filter-repo`, which is a separate install; read its manual before you run it, and note that it is not part of Git itself.

   ```bash
   git clone -q --bare --no-local "$WORK/repo" "$WORK/origin.git"
   git clone -q --no-local "$WORK/origin.git" "$WORK/colleague"
   git clone -q --mirror --no-local "$WORK/origin.git" "$WORK/backup.git"
   git clone -q --mirror --no-local "$WORK/origin.git" "$WORK/scrub.git"
   ( cd "$WORK/lab" && python3 - > "$WORK/replace.txt" <<'PY'
   import fakes
   for seed in ("leak-main", "leak-branch", "leak-stash"):
       print(f"literal:{fakes.fake_key(seed)}==>REDACTED_KEY")
   print(f"literal:{fakes.fake_token('leak-head')}==>REDACTED_TOKEN")
   PY
   )
   chmod 600 "$WORK/replace.txt"

   if git filter-repo --version >/dev/null 2>&1; then
     git -C "$WORK/scrub.git" filter-repo --replace-text "$WORK/replace.txt"
     git -C "$WORK/scrub.git" remote add origin "$WORK/origin.git"
     git -C "$WORK/scrub.git" push --force --mirror origin
   else
     echo "git filter-repo is not installed; install it from its own project page and read its manual, or stop here" >&2
   fi
   ```

   Expected output when `filter-repo` is installed (not verified for this page; its progress lines differ by version):

   ```text
   Parsed 5 commits
   New history written in 0.05 seconds; now repacking/cleaning...
   Completely finished after 0.12 seconds.
   To /tmp/tmp.Qm3vXk9d2R/origin.git
    + 712a2d0...e90b1c4 main -> main (forced update)
    + dbc874e...5fa21b8 feature/report -> feature/report (forced update)
   ```

   `filter-repo` removes the `origin` remote on purpose, as a guard against pushing a rewritten history by accident, which is why the lab adds it back by hand. `--replace-text` swaps the listed strings in file contents everywhere in history. It does not touch commit messages; a secret there needs the separate message option, so check the manual for your version. Two reasons for the shape of the push. `--mirror` carries every ref, so tags and the other branch are rewritten along with `main`, and a push of one branch would leave the leaked copy reachable from the others. And the mirror backup in `backup.git` is how you undo all of it.

   Now compare three clones with the scanner, using the allowlist for the decoy.

   ```bash
   git clone -q --no-local "$WORK/origin.git" "$WORK/fresh"
   for c in fresh colleague repo; do
     echo "--- $c"
     ( cd "$WORK/lab" && python3 scanner.py --repo "$WORK/$c" --allow "$WORK/allow.txt" > "$WORK/scan3.txt"; rc=$?; sed 's/  20[0-9-]*T[0-9:+]*$//' "$WORK/scan3.txt"; echo "exit=$rc" )
   done
   git -C "$WORK/colleague" pull --no-rebase 2>&1 | tail -n 2
   git -C "$WORK/colleague" merge --abort
   ```

   Expected output (not verified end to end with `filter-repo`; the pattern was checked with `git filter-branch`):

   ```text
   --- fresh
   0 finding(s); 0 distinct fingerprint(s)
   exit=0
   --- colleague
   a9d2f3310f  config/prod.env:2  lab-key  fp=90409515
   dbc874ebba  scripts/report.sh:2  lab-key  fp=0593b266
   1983ce227c  config/build.ini:2  generic-assignment  fp=7de81fb0
   3 finding(s); 3 distinct fingerprint(s)
   exit=1
   --- repo
   a9d2f3310f  config/prod.env:2  lab-key  fp=90409515
   dbc874ebba  scripts/report.sh:2  lab-key  fp=0593b266
   83a4afdd5a  app.py:3  lab-key  fp=a302b40f
   1983ce227c  config/build.ini:2  generic-assignment  fp=7de81fb0
   4 finding(s); 4 distinct fingerprint(s)
   exit=1
   CONFLICT (add/add): Merge conflict in config/build.ini
   Automatic merge failed; fix conflicts and then commit the result.
   ```

   The fresh clone is clean. The colleague's clone, made before the rewrite, still holds three copies, and the original working repository holds all four because the stash never left it. The pull does not refuse. A rewrite keeps the IDs of commits before the first change, so the old and new histories still share the root commit and Git starts a merge, which stops on a conflict in the file that held the token. The danger is the next step a hurried person takes: resolving that conflict and pushing, or a forced push from the old clone, either of which puts the old commits and the old values straight back on the remote. That is how the story's team lost a morning. The remedy is a fresh clone, after saving any uncommitted work by hand, plus a rule on the remote that rejects non-fast-forward pushes to the default branch. If you see something else: `0 finding(s)` for the colleague means the clone was made after the rewrite. `exit=1` for `fresh` means the rewrite missed a copy, so look at the finding's file and line and the replace list. A `filter-repo` complaint that this is not a fresh clone means the local clone shared objects, which is why the lab passes `--no-local`.

8. **Write the first message and the post-incident checklist, then scan them.** The message states facts and unknowns and uses a fingerprint, never a value. Fill the bracketed parts from your own facts, which is the only reason they are brackets.

   ```bash
   cat > "$WORK/first-message.md" <<'EOF'
   Subject: Possible credential exposure in [repository name], investigating

   What we know: a scan of [repository name] found a [provider] API key, fingerprint [fp], added in
   commit [short id] on [date] in [path]. It is deleted from the current files but present in history
   and in [number] other places ([branches, stash, other]).

   What we do not know yet: whether anyone outside the team has used it.

   What we are doing: reading the provider's audit trail from [date], listing every job and host that
   uses the key, then issuing a replacement, switching consumers, verifying, and revoking the old key.

   What we need from you: if you own a job or script that calls [provider], tell [name] in this thread
   by [time]. Please do not paste the key, or output that contains it, here.

   Next update: [time].
   EOF

   cat > "$WORK/post-incident-checklist.md" <<'EOF'
   # Post-incident checklist: leaked secret

   - [ ] Evidence kept: the scan report (fingerprints only), the provider's audit export, commit times.
   - [ ] Every consumer listed from repositories and hosts, not only from the provider's audit view.
   - [ ] New credential issued through the provider's flow, into the secret store, never through chat.
   - [ ] Every consumer verified on the new credential.
   - [ ] Old credential revoked, and a call with it confirmed rejected from a second copy.
   - [ ] Use by unknown clients checked, and the finding passed to the security contact.
   - [ ] Cleanup choice recorded with its reason: rotate only, rewrite, or rewrite plus host cache request.
   - [ ] If rewritten: mirror backup kept, everyone told before it started, every clone replaced, force-pushes blocked.
   - [ ] Not reached recorded with an owner: other clones, forks, CI caches, logs, artifacts, images.
   - [ ] Prevention added, each with an owner: pre-commit scan, CI scan, push protection, a short-lived credential.
   - [ ] Postmortem written from the timeline, blameless, with the weak signals that were missed.
   EOF

   ( cd "$WORK/lab" && python3 scanner.py --text "$WORK/first-message.md"; echo "exit=$?" )
   ( cd "$WORK/lab" && python3 scanner.py --text "$WORK/post-incident-checklist.md"; echo "exit=$?" )
   ```

   Expected output:

   ```text
   0 finding(s); 0 distinct fingerprint(s)
   exit=0
   0 finding(s); 0 distinct fingerprint(s)
   exit=0
   ```

   To see the check do its job, append a line with a value you built and rescan: `printf 'it was %s\n' "$(python3 "$WORK/lab/fakes.py" key leak-branch)" >> "$WORK/first-message.md"`, run the first scan again and expect `exit=1` with a fingerprint and no value. Then delete that line. If you see something else: `exit=0` after you added the line means the line was not appended, so print the file with `tail -n 2`. The scanner proves only that the shapes it knows are absent; read the message yourself too, and keep [[learn/writing-a-postmortem-people-actually-read|Career 28]] open for the write-up.

9. **Clean up.** Stop the provider, remove the secrets and the temporary directory (all fake, but treat the habit seriously), and drop the shell functions.

   ```bash
   kill "$PROVIDER_PID" 2>/dev/null && echo "provider stopped" || echo "provider already stopped"
   unset ADMIN PROVIDER_PID LAB_PORT
   unset -f admin
   case "${WORK:-}" in */tmp.*) [ -d "$WORK" ] && rm -rf "$WORK" ;; *) echo "WORK is not a mktemp path; not removing anything" >&2 ;; esac
   ```

   Expected output:

   ```text
   provider stopped
   ```

   If you see something else: in a new shell `WORK` and `PROVIDER_PID` are empty, so the guard removes nothing and `kill` reports nothing to stop; find the process with `pgrep -f provider.py` and delete the directory from exercise 1 by hand.

## Common mistakes

- Deleting the file and calling it done. The key is in history, in clones and perhaps in a stash. [[learn/security-basics-for-devops|Security 01]] has the short version.
- Scanning the tip or only the default branch. Scan every ref, then run the scanner in a clone to see the stash.
- Printing the value into a report, a CI log or a chat. This includes `set -x` in a shell script that holds it in a variable, and a `git show` pasted into an incident channel. Use fingerprints.
- Revoking before listing consumers, or listing them only from the provider's audit view. A weekly job that has not run lately will not be there.
- Presenting a found credential to the provider to see whether it works. Compare fingerprints.
- Rewriting history with no mirror backup, without `--mirror` on the push, or without telling everyone to discard their clones. The first loses your way back, the second leaves the old value on the refs you did not push, and the third lets a stale clone put it back.
- Assuming the host's cached views and pull-request refs are gone because you pushed. Ask, and record the answer.
- Treating a clean scan as proof. It is a tripwire for the shapes you wrote.
- Letting the cleanup decision live only in somebody's head. Write it down with the reason.

## Check your understanding

1. Why does a server-side scan never find a secret that sits in a developer's stash, and what do you do about it?
2. Rotation and revocation are two steps. What does each do, and in what order does the drill put them when the audit trail shows only expected use?
3. The audit trail lists two clients and the weekly job is missing from it. Why can that happen, and how else do you find the job?
4. Name two things a history rewrite does not reach, and the step that makes them harmless anyway.
5. A teammate says "the scan is clean, so we are done". What are two reasons that does not follow?
6. What goes in the first message, and what does not?

> [!question]- Answers
>
> 1. A stash is a local ref that is never pushed, so only the clone that made it contains it. Run the scanner in each clone that matters, and drop the stash after rotating.
> 2. Rotation issues a replacement and moves consumers to it; revocation makes the old credential stop working. With only expected use, issue, switch, verify, then revoke. If unexplained use appears, revoke early and accept the outage.
> 3. The audit view may cover only a recent window, or the job may not have run in it. Search repositories, hosts, cron entries and secret stores for the provider's name, and ask owners in the first message.
> 4. Any two of: other people's clones, forks, CI caches, build logs, artifacts, container images, the host's cached views. Rotation and revocation make the leaked value useless wherever it remains.
> 5. The scanner knows only certain shapes, so an unfamiliar format passes. And it sees only the refs reachable from where it ran, so a stash, a clone elsewhere or an unreachable commit is outside the claim. Also, the scan result says nothing about use of the key before it was found.
> 6. Facts and unknowns, the fingerprint, the actions underway, what you need from readers and when the next update comes. Not the value, not command output that contains it, and not guesses about who is to blame or whether a notification duty applies.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/a-gitops-reconcile-loop-from-scratch-in-a-lab|Career 56: A GitOps-style reconcile loop from scratch, over local files]]. Next optional lesson: [[learn/building-a-tiny-ci-runner-in-bash-to-understand-ci|Career 58: Building a minimal CI pipeline runner in Bash from a job list]].

Senior reading: [[runbooks/leaked-credential-rotation]] for the per-credential procedure, the history search and the purge steps, [[patterns/secret-scanning-pre-commit-and-ci]] for the production scanner, hooks and push protection, [[learn/git-history-archaeology-for-operators|Career 30]] for searching history with `-S` and `-G`, [[learn/gcp-keyless-ci-with-workload-identity-federation|GCP 05]] for removing the long-lived key in the first place, and [[learn/running-an-incident-as-commander-a-tabletop-drill|Career 27]] and [[learn/on-call-incidents-and-postmortems|Incidents 02]] for the incident process around a security event. Back to [[learn/index|the learning path]].

## Sources

- GitHub Docs, Removing sensitive data from a repository (https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository): rewriting history changes commit IDs, does not remove data from other people's clones, and cached views and pull-request references can be removed by contacting GitHub support.
- git-filter-repo manual (https://github.com/newren/git-filter-repo/blob/main/Documentation/git-filter-repo.txt): `--replace-text`, the fresh-clone check, the removal of the `origin` remote and the `--force` override.
- gitleaks README (https://github.com/gitleaks/gitleaks): the `git`, `dir` and `stdin` commands that replaced `detect` and `protect` in v8.19, and the redaction option.
- NIST, Revises SP 800-61 incident response recommendations (https://nist.gov/news-events/news/2025/04/nist-revises-sp-800-61-incident-response-recommendations-and-considerations) and the NIST incident response project page (https://csrc.nist.gov/projects/incident-response): the current incident response guidance, which is organised around CSF 2.0 functions and not a linear lifecycle.
- Git documentation for `git log` (`--diff-merges`, `-U0`, `-p`), `git clone` (`--mirror`, `--bare`, `--no-local`) and `git stash`.

The sources were not re-checked on 2026-12-03, and I read only parts of the filter-repo and NIST pages, so check exact flags and section wording for the version you use. Not verified: whether `git reflog expire` and `git gc --prune=now` are needed after a rewrite in your setup, which this lesson does not claim, and which gitleaks rule IDs and allowlist defaults your version ships.

## Related

- [[runbooks/leaked-credential-rotation]]
- [[patterns/secret-scanning-pre-commit-and-ci]]
- [[learn/security-basics-for-devops]]
- [[learn/git-history-archaeology-for-operators]]
