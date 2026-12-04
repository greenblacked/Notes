---
title: "Career 31: Building a small, safe, versioned personal toolkit"
description: "Build a few shell helpers pinned to the lab context, test them with stubs and plain shell, keep an operations log, and decide what never to automate."
type: guide
tags:
  - learning
  - linux
  - kubernetes
  - career
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: middle | Time: about 4 h (estimate, not measured) | You need: [[learn/safe-bash-scripts|Scripting 02: Safe Bash: strict mode, traps and ShellCheck]] and [[learn/kubernetes-architecture-and-kind|Kubernetes 01: Architecture, kind and the kubectl workflow]] | Lab: any macOS or Linux machine with Bash and `jq`; `kubectl` only for exercise 2 and the optional smoke check in exercise 9, and no cluster is needed for the rest

> [!info] What was run, and what only read
> The toolkit files in this lesson (the shared library, the three tools, the shell file, the stub and the harness) were run under Bash on a Linux machine with a stubbed `kubectl`, and the harness passed all 28 of its checks. That run had no real `kubectl`, no `zsh`, no ShellCheck and no macOS, so the following are unverified: the real `kubectl` flags and messages, `kubectl config` output in exercise 2, the zsh and BSD behaviour, the git commands in exercise 10 and every ShellCheck result. All outputs below are illustrative, and the timestamps and temporary paths will differ. The kubectl behaviour comes from its documentation, which I did not re-check for the version you run.

> [!warning] Lab only
> Every mutating example pins `--context kind-lab`, and the one mutating tool refuses any other context by name. Exercise 2 edits a throwaway kubeconfig through `--kubeconfig` and never touches `~/.kube/config`. Do not point any of this at a shared or production cluster, and do not put credentials, tokens or `kubectl config view --raw` output in the toolkit or its log.

Aliases pile up. After a year of copying lines from tickets and chat threads into a shell startup file, you own a few dozen shortcuts that nobody reviewed, that behave differently in the two terminals you keep open, and that you trust because they have always worked. Each shortcut quietly widens what a typo can do, and no one, including you, can say what the set does as a whole.

The case in this lesson is invented. One engineer looked after a lab cluster and a separate, shared staging cluster from the same laptop, and her startup file held a long run of lines of this kind. Two of them caused trouble in one week. A helper file she had pasted from a notes page began with `set -e`; she sourced it from the startup file, and from then on the first failing `grep` in any terminal closed that terminal and took the scrollback with it. And an alias named `kctx` switched the active context with `kubectl config use-context`, which writes to the kubeconfig file that every terminal reads. She switched to staging in one terminal to look at something, forgot, and ran a cleanup function named `nuke` in another terminal that she believed was on the lab. It deleted every pod in a namespace on staging. Controllers recreated most of them within minutes. One bare debugging pod, created by hand and owned by nothing, did not come back, and the state it held was gone.

Nobody was hurt and no data of value was lost. It was still enough to make her stop adding lines and design something small on purpose. This lesson follows that rebuild: three helpers, a guard, a test harness with no test framework, a log of operations, a few review rules and a short list of things she decided never to automate. Then you build the same kit in a temporary directory and break it deliberately.

## What you will learn

- How to choose between one sourced file of functions and a directory of small executables, and what each choice costs.
- How a context guard works, why it needs two checks that look redundant, and why a tool must never switch the global context.
- How to test shell tools with a stub `kubectl` and assertions you write yourself, including how to prove that a refusal happened before the real command could run.
- How to keep an append-only operations log that cannot be confused with a learning log, and what must never go in it.
- How to version, install and uninstall by symlink, and which review rules apply to every change, whoever or whatever wrote it.
- How to decide what stays out of the toolkit.

## Two shapes for a toolkit

The first decision was where the code lives, and there are two honest answers.

**One sourced file.** Everything is a function in a file loaded from `~/.zshrc`. It is the simplest thing that works, calls are instant and functions can change the current shell, which `cd` helpers need. But sourced code shares the shell's state. An option set inside a function stays set in your interactive shell, a stray `exit` closes the terminal, and a function named `kubectl` that calls `kubectl` recurses unless it uses `command kubectl`. It is also written for one shell: a file full of zsh array habits will not source cleanly in Bash.

**A directory of executables plus a thin sourced file.** Each tool is a file with its own shebang and its own strict mode, run in a child process that cannot damage your shell however badly it fails. The sourced file only adds the directory to `PATH` and defines a couple of conveniences. Tools can be tested by running them, from any shell, with a controlled environment.

| Question                     | One sourced file                          | Executables plus a thin file                     |
| ---------------------------- | ----------------------------------------- | ------------------------------------------------ |
| Can a bug close my terminal? | Yes: `exit`, `set -e` and options persist | No: the tool runs in a child process             |
| Strict mode                  | Unsafe in an interactive shell            | Safe, and the default in each tool               |
| Testing                      | Awkward: tests source it into their shell | Run the file with `env -i` and a stub on `PATH`  |
| Shell portability            | Tied to the shell the author used         | The shebang decides; the thin file stays trivial |
| Startup cost                 | None                                      | A `PATH` entry and a process per call            |
| Changing the current shell   | Possible (`cd`, `export`)                 | Impossible, by design                            |

I lean firmly to the second shape for anything that talks to a cluster, and the sourced file is best kept down to the few things that must change the shell, which here is one function that pins the toolkit to a context. If a tool grows past a screenful of logic or needs real data structures, that is the signal to move it to [[learn/python-for-ops|Scripting 03: Python for ops]] rather than keep stretching shell.

The caveat that decides it is worth stating once, because it is where most personal toolkits go wrong. Strict mode, as [[learn/safe-bash-scripts|Scripting 02]] sets it out, is right for a script and wrong for a sourced file. Options set in a sourced function persist in your interactive shell, and with `set -e` active the first non-zero exit closes the terminal. So sourced code in this lesson uses `return`, never `exit`, never `set -e` or `set -u`, and every tool that does want strict mode is a separate file. The exercises that run in your own shell follow the same rule, and every file that uses strict mode runs in a child process.

## The guard

The earlier kubeconfig notes explain where contexts live. [[learn/kubernetes-architecture-and-kind|Kubernetes 01]] introduces the `kind-lab` context and the warning that the file holds credentials, and [[learn/kubernetes-config-secrets-and-namespaces|Kubernetes 04]] shows the habit of changing a default namespace and switching back. This lesson turns that habit into code that does not rely on memory. If you work in several terminals, the current context is shared state, the worst kind: set it in one place and every other terminal inherits the change without telling you.

The guard has four rules.

1. **The context is named explicitly, with no default.** The tools read `OKIT_CONTEXT` and stop if it is empty. A default of `kind-lab` would be convenient, and it would also mean a tool that works silently on whatever machine has such a context. A fail-loudly tool is one where forgetting to say where you are aiming produces an error and not a guess.
2. **Every cluster call carries `--context "$OKIT_CONTEXT"`.** The command goes where you named, whatever the current context says. [[ai/runaway-or-compromised-ai-agent-response]] uses the same explicit flag for a different reason: it keeps a call from depending on ambient state.
3. **The tool refuses if `kubectl config current-context` differs from `OKIT_CONTEXT`.** This looks redundant with rule 2, and it catches a different failure. Rule 2 makes the call correct. Rule 3 makes you notice that your terminal's idea of where you are, the one in your head and your prompt, disagrees with the file. In the invented incident the two disagreed and nothing said so.
4. **Callers cannot override it.** Tools reject `--context`, `--kubeconfig`, `--cluster`, `--user` and `--server`, because a guard that checks one context while the command uses another is worse than no guard. It protects against the wrong thing and looks like it works.

Tools never run `kubectl config use-context`. Setting the context writes the kubeconfig, which is global, and a tool that does it for you is the `kctx` alias again with better manners. Pinning a terminal is a shell variable. It affects one terminal and disappears with it.

One caveat I cannot settle for you: if `KUBECONFIG` lists several files, kubectl merges them, and which file defines a given context name depends on the merge rules in the kubectl documentation (not re-checked here). Check which file defines `kind-lab` before you trust the guard on a machine with a merged configuration.

### Read-only by default

The next decision was which helpers exist at all. She listed what she actually did in the lab in a week and sorted it. Most of it was looking: which pods are unhealthy, what restarted, what an event says. A little of it was a single, reversible change: deleting one pod so its controller starts a fresh one. Almost none of it needed the rest of what her aliases could do.

So the kit has two read-only tools (`okit-pods` lists pods that are not Running, and `okit-note` appends to the log, which is local state and not a cluster) and one mutating tool, `okit-delete-pod`. The mutating tool works on exactly one named pod, refuses names with wildcards or flags, refuses `kube-system`, runs `kubectl delete --dry-run=server` first and prints the plan, and only deletes when you add `--apply`. It also checks the literal string `kind-lab`, not a variable. If you ever need it elsewhere, you change that line in a reviewed commit, and the diff shows exactly what you widened.

## Testing without a framework

Test frameworks for shell exist, and a good one earns its place on a big project. A toolkit of three small tools does not need one, and a plain script teaches the one idea that matters: **a test of a guard must prove that the dangerous command was never reached.**

The pieces are small.

- **A stub `kubectl`** that appends its arguments to a log file and answers from fixtures. It never contacts anything.
- **A controlled environment.** Each tool runs under `env -i` with a `PATH` that puts the stub first, a throwaway `HOME`, and a fake `KUBECONFIG`. Nothing from your real shell leaks in, including the real kubeconfig.
- **A check that the stub is what runs.** The harness asks which `kubectl` the controlled `PATH` resolves to and refuses to proceed unless it is the stub. Without this, a mistake in the `PATH` lets the real binary answer, and the tests pass against a real cluster by accident.
- **Assert functions that count.** `assert_eq`, `assert_contains` and `assert_lacks` bump a pass or fail counter and print a line. The script exits non-zero if any failed.

The stub's log is what proves a refusal. A test that says "the tool exited 2" shows only that it exited. A test that says "exited 2 and the log has no `get` call" shows the guard fired before the command ran. In the harness, `assert_lacks " get " "$CALLS"` after a context mismatch is the line that matters.

The harness has one more job, which is easy to forget: the tests need testing. After the harness passes, remove the guard on purpose and see it fail. A suite that stays green when its protection is gone is decoration. Exercise 7 does this.

## The operations log

The idea comes from "write down what you did" in [[learn/lab-setup|Start 01: Set up your lab]], and it is easy to confuse with the learning log from [[learn/study-system-retrieval-and-deliberate-practice|Career 02]], which lives in `~/lab-notes/` and records what you studied and when to review it. They have different jobs and different readers, so they get different files and different folders. This log records operations: what you ran against which context, and how it ended. It lives under `~/.local/state/ops-kit/ops-log.tsv`, never in `~/lab-notes/`.

Each row is a UTC timestamp, the context (or `-` when none is pinned), and one sentence. UTC with a `Z` suffix sorts as text and survives travel and daylight saving, and `date -u +%Y-%m-%dT%H:%M:%SZ` behaves the same on GNU and BSD `date`, which `date -d` and `date -v` do not. It is append-only: the tool only ever adds a line, so an old row cannot be quietly improved.

The rule that matters more than the format is what stays out. Write what you did and what happened, not what you saw. Never paste command output, `config view --raw`, an environment dump or a token. The tool refuses text that matches an obvious secret pattern, which is a tripwire and nothing more: it catches the careless paste and not the determined one. On a local POSIX filesystem short appends do not interleave in practice, but I have not verified that for network filesystems, so keep the log on local disk and check your filesystem before putting it anywhere shared. The directory is created with mode 700 and the file with mode 600.

## Versioning, installing, reviewing

The toolkit is a git repository with a `VERSION` file, and each tool prints it for `--version`. A release is a tag that matches the file. Installing is a symlink, `~/.local/share/ops-kit/current`, pointing at a checkout, and the startup file sources `current/shell/okit.sh`. Moving between versions means repointing one link, and uninstalling means removing it and one line from your startup file. Copying files into `~/bin` makes upgrades invisible and rollbacks guesses, and an auto-updater makes whoever controls the source your shell's author. There is none.

The review rules are short, and the one that sounds optional is not.

- **Every change goes through a branch and a read-through before it lands**, even when you are the only reader. Read the diff the next day, or hand it to someone for ten minutes. The purpose is the second look.
- **Tests pass, including the harness under the shell you claim.** If the shell file claims to work in zsh and Bash, source it in both.
- **ShellCheck is clean**, with every suppression explained in a comment. [[standards/bash-scripts]] is the standard it follows.
- **No secrets, no real hostnames, no real project IDs** in the repo, and a look at the diff for them before you commit.
- **A new mutating tool needs a line in the README** saying what it changes, in which context, and how to undo it.
- **The author does not matter.** Code you wrote, code you copied from a notes page and code an AI assistant drafted pass the same checks, and an assistant never marks its own work safe. The guard tests above are exactly the kind of check that does not depend on trusting the author.

The README also carries a table with one row per tool, whether it mutates, and who owns it. A toolkit becomes an unreviewed pile when nobody can say why a function exists, and a one-line owner entry is cheap protection.

## What the toolkit cannot show

The tests prove that the guard logic behaves against a stub, and that is all. They do not prove that real `kubectl` accepts these flags in this order, that its messages look like the stub's, or that `--dry-run=server` behaves for your version and your admission setup. The stub is also something you wrote, so it can drift from reality without anyone noticing. That is why exercise 9 has an optional smoke check against the real lab, and why the first run of a new tool on a real cluster should be its read-only form.

They do not prove zsh or BSD behaviour unless you ran them there. `date`, `sed`, `stat` and `ls` differ across systems, and zsh differs from Bash on arrays (zsh counts from 1 by default) and on how unquoted variables split. The harness here runs under Bash, as the tools themselves do. Source the shell file under zsh before you claim it works there.

They do not cover people. A guard cannot stop you from exporting the wrong value of `OKIT_CONTEXT`, or from putting a secret in a note in a form the tripwire misses. And a kubeconfig that uses an exec plugin to fetch credentials can behave differently from the static one in the lab. None of that is a reason to skip the tests. It is the list of things the README should say the kit does not check.

## What she decided never to automate

The most useful hour of the rebuild went on what stays out. Writing a helper is satisfying, and each one that touches a cluster is a small act of trust in your future self. She put it as a table.

| Step                                                         | In the toolkit? | Reasoning                                                                                         |
| ------------------------------------------------------------ | --------------- | ------------------------------------------------------------------------------------------------- |
| Listing unhealthy pods, restarts, events                     | Yes             | Read-only, safe to repeat, easy to test                                                           |
| Deleting one named pod in the lab                            | Yes, gated      | Reversible by the controller, dry run first, `--apply` to act, pinned to the lab                  |
| Deleting a namespace, a CRD, or using `--all`                | No              | Blast radius is the whole set, and the undo is a restore; type it by hand, slowly, once           |
| Anything that needs a human judgement (is this safe to run?) | No              | A script can check conditions; it cannot decide that a change is acceptable                       |
| Fetching, storing or rotating credentials                    | No              | Credentials in a toolkit end up in logs, shells and backups; use the tool built for them          |
| A scheduled job that writes to a cluster, unattended         | No              | No one is watching when it goes wrong; see [[standards/scheduled-jobs-standard]] before any       |
| Anything with a point of no return                           | No, or gated    | Automate the reversible steps and keep a person on the irreversible one, as in the Career 21 note |

The tempting item was a small scheduled job that restarted any pod stuck in a crash loop. It would have run unattended and felt like progress, and it would have hidden the very signal she wanted: a service that keeps failing is information, and a loop that keeps restarting it removes the information while leaving the cause. It stayed out, and a read-only listing of crash-looping pods stayed in. The pattern is the same as the choice in [[learn/rehearsing-a-zero-downtime-schema-migration|Career 21: Rehearsing a zero-downtime schema migration]]: automate the steps you can undo, and keep a person on the step you cannot. Automation also hides the steps. If you never type the commands, you lose the habit of reading what each one does, and the first time the tool is unavailable you cannot do the job by hand. Use [[learn/writing-a-safe-change-plan|Career 09]] and [[standards/production-change-checklist]] for anything bigger, and [[learn/writing-runbooks-and-technical-docs|Career 04]] for the steps that stay manual.

## What went wrong in the rebuild

The rebuild was not clean, and the failures are the useful part.

First, the earliest harness ran the tools with the engineer's normal `PATH`, so a typo in the stub's directory name let the real `kubectl` answer. The suite passed, and the cluster that answered was the lab, which made it look right. The fix was the check that the stub is what resolves, plus `env -i` with a `PATH` built from scratch. A test that passes because the wrong thing answered is the worst result a test can give.

Second, the first guard compared the current context and then ran the command with whatever arguments she had passed. A call with `--context staging` sailed through. That is why the tools now reject the override flags, and why a test for it exists.

Third, a test failed for a reason that was not the code. The note-count check expected one row in the log, found two, and she spent a while on it. The delete-pod test with `--apply` had written a row, as it should, into the same state directory. The test was wrong. Resetting the state directory before the notes tests fixed it, and the lesson is that a shared fixture is a hidden dependency between tests.

Fourth, the first notes log captured the output of a command, not a sentence about it, and that output contained a secret from a different tool. Nothing leaked beyond a laptop, but the file had to be scrubbed and the old rows treated as sensitive. The tripwire, the one-sentence rule and the file mode all came from that.

Fifth, she tried to write the shell file as one big function that also set strict mode, and the first terminal she opened with it closed itself. It was the same mistake as before, repeated at the new place.

## When I would not do this

For three commands a month, a few lines in your notes and some care are enough, and the toolkit is more upkeep than it saves. I would not build it on a machine you share, where a symlinked directory of tools is a surprise for the next user. I would not use shell for anything that parses nested data, retries with back-off or talks to an API, because that is where Python earns its keep. And I would not put the kit anywhere that auto-syncs, such as a cloud drive that merges edits, because a half-synced script that runs is worse than no script.

## Hands-on exercises

Run these on any macOS or Linux machine. They work in zsh and Bash, none of the code that runs in your interactive shell uses `exit`, `return` (outside the toolkit's own functions), `set -e` or `set -u`, and every file that uses strict mode is run as a child process. Outputs are illustrative; your paths, timestamps and counts will differ. Nothing here touches your real kubeconfig, your startup files or `~/lab-notes/`.

1. **Make a workspace and the skeleton.** Everything goes under one temporary directory, with a fake home inside it.

   ```bash
   LAB="$(mktemp -d)"
   KIT="$LAB/ops-kit"
   mkdir -p "$KIT/bin" "$KIT/lib" "$KIT/shell" "$KIT/tests/stub" "$KIT/tests/fixtures" "$LAB/home"
   echo "0.1.0" > "$KIT/VERSION"
   command -v jq && echo "jq found" || echo "install jq before going on" >&2
   echo "$LAB"
   ```

   Expected output (illustrative):

   ```text
   /usr/bin/jq
   jq found
   /tmp/tmp.k3LxQ9aB1c
   ```

   If you see something else: no `jq` line means install it with your package manager before exercise 4. A `LAB` path that does not end in something like `tmp.XXXXXXXX` means your `TMPDIR` is unusual; the cleanup in exercise 12 will then refuse to delete it, which is the intent.

2. **See the global state that the guard avoids.** This needs `kubectl` and a throwaway kubeconfig. Every command passes `--kubeconfig` so your real file is never read or written. Nothing here contacts a cluster; the server address is never dialled.

   ```bash
   FAKE="$LAB/home/kubeconfig"
   kubectl config --kubeconfig "$FAKE" set-cluster lab --server=https://127.0.0.1:6443
   kubectl config --kubeconfig "$FAKE" set-context kind-lab --cluster=lab
   kubectl config --kubeconfig "$FAKE" set-context prod-eu --cluster=lab
   kubectl config --kubeconfig "$FAKE" use-context kind-lab
   kubectl config --kubeconfig "$FAKE" get-contexts -o name
   echo "terminal A switches:"
   kubectl config --kubeconfig "$FAKE" use-context prod-eu
   echo "terminal B reads the same file:"
   kubectl config --kubeconfig "$FAKE" current-context
   kubectl config --kubeconfig "$FAKE" use-context kind-lab
   ```

   Expected output (illustrative):

   ```text
   Cluster "lab" set.
   Context "kind-lab" created.
   Context "prod-eu" created.
   Switched to context "kind-lab".
   kind-lab
   prod-eu
   terminal A switches:
   Switched to context "prod-eu".
   terminal B reads the same file:
   prod-eu
   Switched to context "kind-lab".
   ```

   This is the whole reason tools must not run `use-context`: the second read comes from a different terminal in real life, and it sees the change. If you see something else: a `kubectl: command not found` means skip this exercise, since nothing later needs it. Message wording differs between kubectl versions; check the `kubectl config` reference for yours.

3. **Write the stub, the fixture and the harness first.** The tests come before the tools, so you watch them fail. The stub records every call and answers from fixtures.

   ```bash
   cat > "$KIT/tests/stub/kubectl" <<'EOF'
   #!/usr/bin/env bash
   # Test double: records every call and answers from fixtures. It never reaches a cluster.
   printf '%s\n' "$*" >> "${STUB_LOG:?STUB_LOG is not set}"
   case "$*" in
     "config current-context") printf '%s\n' "${STUB_CURRENT:-kind-lab}" ;;
     "config get-contexts -o name") printf 'kind-lab\nprod-eu\n' ;;
     *" get pods"*) cat "${STUB_FIXTURE:?STUB_FIXTURE is not set}" ;;
     *" delete pod "*) echo "stub: delete accepted" ;;
     *) echo "stub: unexpected call: $*" >&2; exit 99 ;;
   esac
   EOF
   ```

   ```bash
   cat > "$KIT/tests/fixtures/pods.json" <<'EOF'
   {"items":[
    {"metadata":{"name":"web-7d9f"},"status":{"phase":"Running","containerStatuses":[{"restartCount":0}]}},
    {"metadata":{"name":"job-x1"},"status":{"phase":"Pending"}},
    {"metadata":{"name":"api-5c2"},"status":{"phase":"Failed","containerStatuses":[{"restartCount":3},{"restartCount":2}]}}
   ]}
   EOF
   ```

   Now the harness. It builds a clean environment for each call, checks that the stub is what resolves, and counts passes and failures.

   ```bash
   cat > "$KIT/tests/run.sh" <<'EOF'
   #!/usr/bin/env bash
   # Plain-shell test harness: no bats. Exits non-zero if any assertion fails.
   set -u
   ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd -P)"
   STUBDIR="$ROOT/tests/stub"
   FIX="$ROOT/tests/fixtures/pods.json"
   PASSES=0; FAILS=0
   JQ="$(command -v jq)" || { echo "jq is required for the tests" >&2; exit 2; }
   TOOLPATH="$STUBDIR:$(dirname "$JQ"):/usr/bin:/bin"

   T="$(mktemp -d)" || { echo "mktemp failed" >&2; exit 2; }
   case "$T" in */tmp.*|/tmp/*) ;; *) echo "unexpected temp path: $T" >&2; exit 2 ;; esac
   trap 'rm -rf -- "$T"' EXIT
   mkdir -p "$T/home"
   : > "$T/kubeconfig"

   # Fail loudly if the stub is not what a bare "kubectl" resolves to.
   [ "$(PATH="$TOOLPATH" command -v kubectl)" = "$STUBDIR/kubectl" ] \
     || { echo "stub kubectl is not first on PATH; refusing to run" >&2; exit 2; }

   ok()   { PASSES=$((PASSES + 1)); printf 'ok   %s\n' "$1"; }
   fail() { FAILS=$((FAILS + 1)); printf 'FAIL %s\n' "$1" >&2; }
   assert_eq()       { if [ "$2" = "$3" ]; then ok "$1"; else fail "$1: expected [$2] got [$3]"; fi; }
   assert_contains() { case "$3" in *"$2"*) ok "$1" ;; *) fail "$1: [$3] lacks [$2]" ;; esac; }
   assert_lacks()    { case "$3" in *"$2"*) fail "$1: [$3] contains [$2]" ;; *) ok "$1" ;; esac; }

   # run TOOL ARGS...  with CTX (OKIT_CONTEXT, may be empty) and CUR (what the stub reports as current)
   run() {
     local tool="$1"; shift
     local envv=(PATH="$TOOLPATH" HOME="$T/home" KUBECONFIG="$T/kubeconfig"
                 STUB_LOG="$T/calls.log" STUB_CURRENT="${CUR:-kind-lab}" STUB_FIXTURE="$FIX"
                 OKIT_STATE_DIR="$T/state")
     [ -z "${CTX:-}" ] || envv+=(OKIT_CONTEXT="$CTX")
     : > "$T/calls.log"
     OUT="$(env -i "${envv[@]}" "$ROOT/bin/$tool" "$@" 2>&1)"; RC=$?
     CALLS="$(cat "$T/calls.log")"
   }

   echo "--- guard"
   CTX="" CUR=kind-lab run okit-pods -n dev
   assert_eq "no OKIT_CONTEXT: exit 2" 2 "$RC"
   assert_lacks "no OKIT_CONTEXT: kubectl never queried the cluster" " get " "$CALLS"

   CTX=kind-lab CUR=prod-eu run okit-pods -n dev
   assert_eq "context mismatch: exit 2" 2 "$RC"
   assert_contains "context mismatch: says why" "refusing" "$OUT"
   assert_lacks "context mismatch: no get issued" " get " "$CALLS"

   CTX=kind-lab CUR=kind-lab run okit-pods -n dev --context prod-eu
   assert_eq "override flag: exit 2" 2 "$RC"
   assert_eq "override flag: kubectl never called" "" "$CALLS"

   echo "--- read-only helper"
   CTX=kind-lab CUR=kind-lab run okit-pods -n dev
   assert_eq "okit-pods: exit 0" 0 "$RC"
   assert_contains "okit-pods: get carries --context" "--context kind-lab -n dev get pods" "$CALLS"
   assert_eq "okit-pods: output" "$(printf 'job-x1\tPending\t0\napi-5c2\tFailed\t5')" "$OUT"
   run okit-pods
   assert_eq "okit-pods: -n is required" 2 "$RC"

   echo "--- mutating helper"
   CTX=kind-lab CUR=kind-lab run okit-delete-pod -n dev api-5c2
   assert_eq "delete-pod default: exit 0" 0 "$RC"
   assert_contains "delete-pod default: server dry run" "delete pod api-5c2 --dry-run=server" "$CALLS"
   assert_contains "delete-pod default: says dry run" "dry run only" "$OUT"
   CTX=kind-lab CUR=kind-lab run okit-delete-pod -n dev api-5c2 --apply
   assert_eq "delete-pod --apply: exit 0" 0 "$RC"
   REAL="$(printf '%s\n' "$CALLS" | grep ' delete pod ' | grep -v -- '--dry-run' || true)"
   assert_eq "delete-pod --apply: one real delete issued" "--context kind-lab -n dev delete pod api-5c2" "$REAL"
   CTX=prod-eu CUR=prod-eu run okit-delete-pod -n dev api-5c2 --apply
   assert_eq "delete-pod on another context: exit 2" 2 "$RC"
   assert_lacks "delete-pod on another context: no delete" "delete" "$CALLS"
   CTX=kind-lab CUR=kind-lab run okit-delete-pod -n dev secret-x1 --apply
   assert_eq "delete-pod --apply, name the log would refuse: exit 0" 0 "$RC"
   REAL="$(printf '%s\n' "$CALLS" | grep ' delete pod ' | grep -v -- '--dry-run' || true)"
   assert_eq "delete-pod --apply, name the log would refuse: delete issued" "--context kind-lab -n dev delete pod secret-x1" "$REAL"
   CTX=kind-lab CUR=kind-lab run okit-delete-pod -n dev '*'
   assert_eq "delete-pod wildcard: exit 2" 2 "$RC"
   CTX=kind-lab CUR=kind-lab run okit-delete-pod -n kube-system coredns-1
   assert_eq "delete-pod kube-system: exit 2" 2 "$RC"

   echo "--- notes log"
   rm -rf -- "$T/state"
   CTX=kind-lab run okit-note "restarted nothing, just looked"
   assert_eq "note: exit 0" 0 "$RC"
   ROW="$(tail -n 1 "$T/state/ops-log.tsv")"
   case "$ROW" in 20[0-9][0-9]-*Z$'\t'kind-lab$'\t'restarted*) ok "note: UTC time, context, text" ;; *) fail "note: row was [$ROW]" ;; esac
   MODE="$(ls -l "$T/state/ops-log.tsv" | cut -c1-10)"
   assert_eq "note: file mode" "-rw-------" "$MODE"
   run okit-note "pasted a token abc"
   assert_eq "note: secret-like text refused" 2 "$RC"
   assert_eq "note: refused text not written" 1 "$(wc -l < "$T/state/ops-log.tsv" | tr -d ' ')"

   echo "--- version"
   run okit-pods --version
   assert_eq "version matches VERSION" "$(cat "$ROOT/VERSION")" "$OUT"

   echo
   echo "passed: $PASSES  failed: $FAILS"
   [ "$FAILS" -eq 0 ]
   EOF
   ```

   ```bash
   chmod +x "$KIT/tests/stub/kubectl" "$KIT/tests/run.sh"
   bash "$KIT/tests/run.sh" 2>&1 | grep -E "^(FAIL|passed)" | sed -n '1,2p;$p'
   ```

   Expected output (illustrative, the tools do not exist yet):

   ```text
   FAIL no OKIT_CONTEXT: exit 2: expected [2] got [127]
   FAIL context mismatch: exit 2: expected [2] got [127]
   passed: 4  failed: 24
   ```

   The `127` is "command not found". This is the red state: the suite fails loudly because nothing exists. Four checks still pass, and they are the absence checks (`assert_lacks`, and the empty-log comparison): when nothing ran, the log trivially lacks a `get` call. That is why each refusal test also asserts the exit code, and why the 127 above is what tells you the tool is missing. If you see something else: `stub kubectl is not first on PATH` means the `chmod` did not take or the heredoc was cut short, so check the file. A `passed` count near 28 before the tools exist means the harness is not exercising them, so reread it.

4. **Write the library and the read-only tool.** The library holds the guard and is sourced by the tools only, never by your startup file.

   ```bash
   cat > "$KIT/lib/okit-common.sh" <<'EOF'
   # Sourced by the bin/okit-* executables only. Never source this from .zshrc or .bashrc.
   okit_die() { printf 'okit: %s\n' "$*" >&2; exit 2; }

   okit_version() { cat "$OKIT_ROOT/VERSION"; }

   # Refuse unless the context is named explicitly and matches what kubectl would use.
   okit_guard() {
     [ -n "${OKIT_CONTEXT:-}" ] || okit_die "OKIT_CONTEXT is not set; export it first (lab: export OKIT_CONTEXT=kind-lab)"
     command -v kubectl >/dev/null 2>&1 || okit_die "kubectl not found on PATH"
     local current contexts
     current="$(kubectl config current-context 2>/dev/null)" || okit_die "cannot read the current context"
     [ "$current" = "$OKIT_CONTEXT" ] || okit_die "current context is '$current' but OKIT_CONTEXT is '$OKIT_CONTEXT'; refusing"
     # Capture first and match without a pipe: under pipefail, grep -q can close the pipe early and fake a failure.
     contexts="$(kubectl config get-contexts -o name 2>/dev/null)" || okit_die "cannot list contexts"
     case $'\n'"$contexts"$'\n' in
       *$'\n'"$OKIT_CONTEXT"$'\n'*) ;;
       *) okit_die "context '$OKIT_CONTEXT' is not in the kubeconfig" ;;
     esac
   }

   # Tools build their own kubectl flags, so a caller cannot redirect them.
   okit_reject_overrides() {
     local a
     for a in "$@"; do
       case "$a" in
         --context|--context=*|--kubeconfig|--kubeconfig=*|--cluster|--cluster=*|--user|--user=*|--server|--server=*|-s)
           okit_die "$a is not accepted; the context comes from OKIT_CONTEXT" ;;
       esac
     done
   }

   okit_kubectl() { kubectl --context "$OKIT_CONTEXT" "$@"; }
   EOF
   ```

   ```bash
   cat > "$KIT/bin/okit-pods" <<'EOF'
   #!/usr/bin/env bash
   # Read-only: list pods that are not Running, with restart counts, as TSV.
   set -Eeuo pipefail
   OKIT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd -P)"
   . "$OKIT_ROOT/lib/okit-common.sh"

   usage() { printf 'usage: okit-pods -n NAMESPACE\n       okit-pods --version\n'; }
   NS=""
   okit_reject_overrides "$@"
   while [ "$#" -gt 0 ]; do
     case "$1" in
       -n) [ "$#" -ge 2 ] || okit_die "-n needs a value"; NS="$2"; shift 2 ;;
       --version) okit_version; exit 0 ;;
       -h|--help) usage; exit 0 ;;
       *) usage >&2; okit_die "unknown argument: $1" ;;
     esac
   done
   [ -n "$NS" ] || { usage >&2; okit_die "-n is required; there is no default namespace"; }

   okit_guard
   okit_kubectl -n "$NS" get pods -o json | jq -r '
     .items[]
     | select(.status.phase != "Running")
     | [.metadata.name, .status.phase, ((.status.containerStatuses // []) | map(.restartCount) | add // 0)]
     | @tsv'
   EOF
   ```

   ```bash
   chmod +x "$KIT/bin/okit-pods"
   bash "$KIT/tests/run.sh" 2>&1 | grep -E "^(FAIL|passed)" | sed -n '1,3p;$p'
   ```

   Expected output (illustrative): the guard and read-only checks now pass, and the failures that remain are about `okit-delete-pod` and `okit-note`.

   ```text
   FAIL delete-pod default: exit 0: expected [0] got [127]
   FAIL delete-pod default: server dry run: [] lacks [delete pod api-5c2 --dry-run=server]
   FAIL delete-pod default: says dry run: [env: ...] lacks [dry run only]
   passed: 13  failed: 15
   ```

   If you see something else: a failure that mentions `okit-pods` means a typo in the heredoc. Run `bash "$KIT/bin/okit-pods" -n dev` with `OKIT_CONTEXT` unset and expect `okit: OKIT_CONTEXT is not set`. The shebang line uses `env`, so the file works whether Bash is in `/bin` or `/usr/local/bin`.

5. **Write the mutating tool.** It is pinned to the lab by a literal string and is a dry run unless asked.

   ```bash
   cat > "$KIT/bin/okit-delete-pod" <<'EOF'
   #!/usr/bin/env bash
   # Mutating, lab only: delete ONE named pod. Dry run unless --apply is given.
   set -Eeuo pipefail
   OKIT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd -P)"
   . "$OKIT_ROOT/lib/okit-common.sh"

   usage() { printf 'usage: okit-delete-pod -n NAMESPACE POD [--apply]\n'; }
   NS=""; POD=""; APPLY=no
   okit_reject_overrides "$@"
   while [ "$#" -gt 0 ]; do
     case "$1" in
       -n) [ "$#" -ge 2 ] || okit_die "-n needs a value"; NS="$2"; shift 2 ;;
       --apply) APPLY=yes; shift ;;
       --version) okit_version; exit 0 ;;
       -h|--help) usage; exit 0 ;;
       -*) usage >&2; okit_die "unknown flag: $1" ;;
       *) [ -z "$POD" ] || okit_die "exactly one pod name, got a second: $1"; POD="$1"; shift ;;
     esac
   done
   [ -n "$NS" ] && [ -n "$POD" ] || { usage >&2; okit_die "-n and a pod name are required"; }
   [ "$NS" != "kube-system" ] || okit_die "kube-system is out of bounds for this tool"
   printf '%s' "$POD" | grep -Eq '^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$' || okit_die "'$POD' is not a plain pod name (no wildcards, no flags)"

   # Mutations are pinned to the lab by the literal name, not by a variable that could be set elsewhere.
   [ "${OKIT_CONTEXT:-}" = "kind-lab" ] || okit_die "okit-delete-pod only runs against kind-lab (OKIT_CONTEXT is '${OKIT_CONTEXT:-unset}')"
   okit_guard

   printf 'plan: delete pod %s in namespace %s on context %s\n' "$POD" "$NS" "$OKIT_CONTEXT"
   kubectl --context kind-lab -n "$NS" delete pod "$POD" --dry-run=server
   if [ "$APPLY" = yes ]; then
     kubectl --context kind-lab -n "$NS" delete pod "$POD"
     # The delete has happened. A refused or failed log row must not turn it into a reported failure.
     # The row names no pod: pod names can contain words the log's tripwire rejects.
     "$OKIT_ROOT/bin/okit-note" "deleted one pod in $NS" \
       || printf 'okit: pod deleted, but no log row was written\n' >&2
   else
     printf 'dry run only; add --apply to do it\n'
   fi
   EOF
   ```

   ```bash
   chmod +x "$KIT/bin/okit-delete-pod"
   bash "$KIT/tests/run.sh" 2>&1 | grep -E "^(FAIL|passed)" | sed -n '1,2p;$p'
   ```

   Expected output (illustrative):

   ```text
   FAIL note: exit 0: expected [0] got [127]
   FAIL note: row was []
   passed: 23  failed: 5
   ```

   Only the five notes checks fail now. The `--apply` checks pass even though `okit-note` does not exist yet, and that is deliberate: after the real delete the tool tries to log, and if the log row cannot be written it says so on stderr and still reports the delete as done, because the cluster has already changed. The secret-like pod name `secret-x1` is the case that would otherwise have failed: the log's tripwire refuses that word, so the row names the namespace and never the pod. Real delete and log attempt happen only when `APPLY` is `yes`, in the last lines of the tool. If you see something else: a failure on "one real delete issued" means the delete call did not match `--context kind-lab -n dev delete pod api-5c2`; compare your file with the heredoc.

6. **Write the notes tool and get to green.**

   ```bash
   cat > "$KIT/bin/okit-note" <<'EOF'
   #!/usr/bin/env bash
   # Append one operations-log row: UTC time, context, text. Never put secrets in the text.
   set -Eeuo pipefail
   OKIT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd -P)"
   . "$OKIT_ROOT/lib/okit-common.sh"

   case "${1:-}" in
     --version) okit_version; exit 0 ;;
     -h|--help) printf 'usage: okit-note "what you did and what happened"\n'; exit 0 ;;
     "") printf 'usage: okit-note "what you did and what happened"\n' >&2; exit 2 ;;
   esac

   TEXT="$*"
   # A tripwire, not protection: it catches the obvious paste, nothing more.
   if printf '%s' "$TEXT" | grep -Eiq 'token|passw|secret|BEGIN [A-Z ]*KEY|eyJ[A-Za-z0-9_-]{10,}'; then
     okit_die "the text looks like it contains a secret; write what you did, not what you saw"
   fi
   TEXT="$(printf '%s' "$TEXT" | tr '\t\r\n' '   ')"

   DIR="${OKIT_STATE_DIR:-$HOME/.local/state/ops-kit}"
   umask 077
   mkdir -p -- "$DIR"
   printf '%s\t%s\t%s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "${OKIT_CONTEXT:--}" "$TEXT" >> "$DIR/ops-log.tsv"
   EOF
   ```

   ```bash
   chmod +x "$KIT/bin/okit-note"
   bash "$KIT/tests/run.sh" 2>&1 | tail -n 10
   ```

   Expected output (illustrative):

   ```text
   --- notes log
   ok   note: exit 0
   ok   note: UTC time, context, text
   ok   note: file mode
   ok   note: secret-like text refused
   ok   note: refused text not written
   --- version
   ok   version matches VERSION

   passed: 28  failed: 0
   ```

   If you see something else: a "file mode" failure on macOS can be a trailing `@` on the permissions string, which the harness trims with `cut`; any other mode means `umask 077` was lost from the tool. A "UTC time" failure means the row's first field is not an ISO timestamp ending in `Z`, so check the `date` call.

7. **Break the guard on purpose.** Remove the context comparison, run the suite, and expect it to complain. A suite that stays green here is not testing the guard.

   ```bash
   cp "$KIT/lib/okit-common.sh" "$LAB/common.bak"
   grep -v 'current" = "\$OKIT_CONTEXT"' "$LAB/common.bak" > "$KIT/lib/okit-common.sh"
   bash "$KIT/tests/run.sh" 2>&1 | grep -E "^(FAIL|passed)"
   bash "$KIT/tests/run.sh" >/dev/null 2>&1; echo "harness exit status: $?"
   cp "$LAB/common.bak" "$KIT/lib/okit-common.sh"
   bash "$KIT/tests/run.sh" 2>&1 | tail -n 1
   ```

   Expected output (illustrative):

   ```text
   FAIL context mismatch: exit 2: expected [2] got [0]
   FAIL context mismatch: says why: [...] lacks [refusing]
   FAIL context mismatch: no get issued: [--context kind-lab ...] contains [ get ]
   passed: 25  failed: 3
   harness exit status: 1
   passed: 28  failed: 0
   ```

   If you see something else: no failures after removing the line means the `grep -v` pattern did not match, so look at the backup file and adjust it. Always restore the file before moving on.

8. **Add the thin shell file, then try the caveat.** The sourced file has only a `PATH` entry, one function and one alias.

   ```bash
   cat > "$KIT/shell/okit.sh" <<'EOF'
   # Sourced from ~/.zshrc or ~/.bashrc. Functions and aliases only:
   # no set -e, no set -u, no exit, no traps, nothing that changes shell options.
   OKIT_HOME="${OKIT_HOME:-$HOME/.local/share/ops-kit/current}"
   export OKIT_HOME
   case ":$PATH:" in
     *":$OKIT_HOME/bin:"*) ;;
     *) PATH="$OKIT_HOME/bin:$PATH" ;;
   esac

   # Pin the toolkit to a context for this terminal only. It never touches the kubeconfig.
   okit_use() {
     if [ -z "${1:-}" ]; then
       echo "usage: okit_use CONTEXT" >&2
       return 1
     fi
     export OKIT_CONTEXT="$1"
     echo "okit pinned to $OKIT_CONTEXT; kubectl current-context is $(command kubectl config current-context 2>/dev/null)"
   }
   alias okp='okit-pods'
   EOF
   ```

   Install it by symlink into the fake home, and load it in a child shell. Then, to see why sourced code stays option-free, source a file that does it wrong.

   ```bash
   mkdir -p "$LAB/home/.local/share/ops-kit"
   ln -sfn "$KIT" "$LAB/home/.local/share/ops-kit/current"
   HOME="$LAB/home" bash -c '. "$HOME/.local/share/ops-kit/current/shell/okit.sh"; command -v okit-pods; okit_use; echo "okit_use rc=$?"; echo "shell options: $-"'
   printf 'set -e\nbad() { false; }\n' > "$LAB/bad.sh"
   bash -c ". '$LAB/bad.sh'; echo \"options after sourcing: \$-\"; bad; echo 'still here'"
   echo "child exit status: $?"
   ```

   Expected output (illustrative):

   ```text
   /tmp/tmp.k3LxQ9aB1c/home/.local/share/ops-kit/current/bin/okit-pods
   usage: okit_use CONTEXT
   okit_use rc=1
   shell options: hBc
   options after sourcing: ehBc
   child exit status: 1
   ```

   The `e` in `ehBc` is `set -e` persisting from a sourced file, and `still here` never prints: the shell died at the first failing function. In your interactive terminal that is the terminal closing. The well-behaved file leaves options as they were. Repeat the first command with `zsh -c` in place of `bash -c` if you have zsh; the option string differs, and the path and the usage line should match. Uninstalling is `rm -f "$LAB/home/.local/share/ops-kit/current"` plus removing the one line you would have added to your startup file. If you see something else: `command -v okit-pods` printing nothing means `PATH` was not updated, so check that `OKIT_HOME` resolves through the link.

9. **Use the tools, write a note, and optionally smoke-test the real lab.** First the log, with the state directory pointed into the lab.

   ```bash
   export OKIT_STATE_DIR="$LAB/home/state"
   export OKIT_CONTEXT=kind-lab
   "$KIT/bin/okit-note" "looked at the lab pods, nothing unhealthy"
   "$KIT/bin/okit-note" "pasted a token by mistake" ; echo "refused status: $?"
   cat "$OKIT_STATE_DIR/ops-log.tsv"
   ls -ld "$OKIT_STATE_DIR"
   echo "learning log lives elsewhere: ~/lab-notes/learning-log.md (not touched)"
   ```

   Expected output (illustrative):

   ```text
   okit: the text looks like it contains a secret; write what you did, not what you saw
   refused status: 2
   2026-12-03T16:55:52Z	kind-lab	looked at the lab pods, nothing unhealthy
   drwx------  3 you  staff  96 Dec  3 16:55 /tmp/tmp.k3LxQ9aB1c/home/state
   learning log lives elsewhere: ~/lab-notes/learning-log.md (not touched)
   ```

   Now the optional check against a real lab. Only do this if `kind-lab` exists and is your current context; the tool is read-only and will refuse otherwise.

   ```bash
   kubectl config current-context
   PATH="$KIT/bin:$PATH" okit-pods -n kube-system || echo "refused or failed; read the message above" >&2
   ```

   Expected output (illustrative): `kind-lab`, then either nothing (every pod Running) or rows such as `coredns-5d78c9869d-x7h2k	Pending	0`. If the current context is anything else, expect `okit: current context is '...' but OKIT_CONTEXT is 'kind-lab'; refusing`, which is the guard working. If you see something else: `kubectl: command not found` means skip this step. A context error from kubectl itself means the context name does not exist in your real kubeconfig, so list names with `kubectl config get-contexts -o name`. Unset the two variables before you go on: `unset OKIT_STATE_DIR OKIT_CONTEXT`.

10. **Version it.** A repository, a first commit and a tag that matches `VERSION`. The identity is set per command, so no git configuration changes.

    ```bash
    git -C "$KIT" init -q
    git -C "$KIT" add -A
    git -C "$KIT" -c user.name=lab -c user.email=lab@example.invalid commit -q -m "Add guard, read-only tools and tests"
    git -C "$KIT" -c user.name=lab -c user.email=lab@example.invalid tag -a "v$(cat "$KIT/VERSION")" -m "Release $(cat "$KIT/VERSION")"
    git -C "$KIT" describe --tags
    "$KIT/bin/okit-pods" --version
    ```

    Expected output (illustrative):

    ```text
    v0.1.0
    0.1.0
    ```

    The tag and the tool's version agree, which is the check a release needs. A second change would bump `VERSION`, tag again and repoint the symlink; the old checkout stays where it was, so the rollback is one `ln -sfn`. If you see something else: `fatal: unable to auto-detect email address` means the `-c` flags were lost from the commit line. If the tag and the tool disagree, fix `VERSION` before tagging. These git commands were not run for this page.

11. **Write the README and the review checklist.** Put them in the repository, so every change is read against the same list.

    ```bash
    cat > "$KIT/README.md" <<'EOF'
    # ops-kit

    Small, read-mostly helpers for the lab. Every tool needs OKIT_CONTEXT set and refuses
    when `kubectl config current-context` disagrees. Tools never switch the global context.

    | Tool            | Mutates?                          | Context        | Owner | Last reviewed |
    | --------------- | --------------------------------- | -------------- | ----- | ------------- |
    | okit-pods       | No                                | OKIT_CONTEXT   |       |               |
    | okit-note       | Local log only                    | any, recorded  |       |               |
    | okit-delete-pod | One named pod, dry run by default | kind-lab only  |       |               |

    Not checked by the tests: real kubectl flags and messages, zsh and BSD tool differences,
    exec-plugin credentials, merged KUBECONFIG files.

    Not automated, on purpose: namespace or CRD deletion, `--all`, credential handling,
    unattended cluster writes, anything with a point of no return.
    EOF

    cat > "$KIT/REVIEW.md" <<'EOF'
    # Review checklist (applies to every change, whoever wrote it)

    - [ ] The diff was read the next day, or by a second person.
    - [ ] bash tests/run.sh passes, and I broke the guard once to see it fail.
    - [ ] shellcheck bin/* lib/* shell/* is clean; each suppression has a reason in a comment.
    - [ ] shell/okit.sh has no exit, no set -e, no set -u, no traps, and sources in bash and zsh.
    - [ ] No secrets, hostnames or project IDs; the log tool still refuses obvious secrets.
    - [ ] A new mutating tool is dry run by default, pinned to kind-lab by a literal, and in the README.
    - [ ] VERSION is bumped and the tag matches it.
    EOF
    head -n 3 "$KIT/REVIEW.md"
    ```

    Expected output (illustrative):

    ```text
    # Review checklist (applies to every change, whoever wrote it)

    - [ ] The diff was read the next day, or by a second person.
    ```

    Fill in the owner column honestly. If you cannot name why a tool exists, delete it. If you see something else: an empty file means the closing `EOF` was indented, so paste it again with `EOF` at the start of its line. Run ShellCheck yourself if you have it; it was not run for this page.

12. **Clean up.** Remove only what this lesson created, and only if the path looks like a temporary directory.

    ```bash
    case "${LAB:-}" in */tmp.*) [ -d "$LAB" ] && rm -rf -- "$LAB" ;; *) echo "LAB is not a mktemp path; not removing anything" >&2 ;; esac
    unset LAB KIT FAKE OKIT_STATE_DIR OKIT_CONTEXT
    ```

    Expected output: none. If you see something else: `LAB is not a mktemp path` means the variable was empty or the shell is new, so delete the directory from exercise 1 by hand. Nothing else was touched, so your real `~/.kube/config`, startup files and `~/lab-notes/` are as you left them.

## Common mistakes

- Putting `set -e`, `set -u` or `exit` in a file you source. The shell inherits the options and the first failure closes the terminal. Use executables for strict mode and `return` in sourced code.
- Having a tool change the active context. The change is global, and it is how one terminal ends up pointing at the wrong cluster.
- Checking the context but letting callers pass `--context` or `--kubeconfig`. The guard then checks one thing and the command uses another.
- Defaulting to the lab. A tool that guesses where it is aimed will one day guess on a machine where it is wrong. Require the value and fail when it is missing.
- Testing with your normal `PATH`. The real `kubectl` answers, the tests pass, and nothing was proved. Use `env -i`, put a stub first, and check that the stub is what resolves.
- Testing that a refusal returns an error without testing that the command never ran. Check the stub's log.
- Letting a log record output. Write one sentence about what you did; never paste what you saw.
- Reusing `~/lab-notes/` for the operations log, which merges two logs with different jobs and different sensitivity.
- Copying files into `~/bin` as an install. Upgrades are invisible and rollbacks are guesses; a symlink to a checkout is one command to move and one to remove.
- Automating the step you cannot undo, or the step whose failure is the information you need.

## Check your understanding

1. Why does the guard both pass `--context` and compare `current-context`? What does each catch that the other does not?
2. Why does the toolkit use executables with a thin sourced file, and what exactly can go wrong with a sourced function that uses `set -e`?
3. A test says "the tool exited 2 after a context mismatch". What is missing, and how does the stub supply it?
4. Name two things the stub-based tests cannot show, and how the kit admits them.
5. Why is `okit-delete-pod` pinned to the string `kind-lab` and not to `OKIT_CONTEXT`?
6. Give two steps you would not put in the toolkit and the reason for each.

> [!question]- Answers
>
> 1. `--context` makes the call go where you named, whatever the file's current context is. The comparison tells you that your terminal's idea of where you are disagrees with the shared file, which is the situation that produced the incident. One makes the command correct, the other makes you notice.
> 2. Options and `set -e` set in sourced code persist in your interactive shell, and an `exit` closes the terminal. With `set -e`, the first non-zero exit of any command closes it. A tool run as a child process can fail however it likes without touching your shell.
> 3. That the dangerous command was never reached. The stub appends every call to a log, so the test can assert the log holds no `get` or `delete` call.
> 4. Real `kubectl` flags and messages (the stub is your own invention and can drift), and zsh or BSD differences or exec-plugin credentials. The kit says so in the README, offers a read-only smoke check against the real lab, and tests the shell file in each shell it claims.
> 5. A variable can be set anywhere, including by a mistake or a different file. A literal in the code means widening the tool is a reviewed edit, and the diff shows what changed.
> 6. Any two of: deleting a namespace or using `--all` (the blast radius is the set and the undo is a restore), credential handling (credentials leak into logs and shells), unattended cluster writes (nobody is watching), a crash-loop restarter (it hides the signal), anything with a point of no return (keep a person on it).

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/git-history-archaeology-for-operators|Career 30: Git history archaeology for operators]]. Next optional lesson: [[learn/writing-incident-status-updates-under-pressure|Career 32: Writing incident status updates and stakeholder messages]].

Senior reading: [[standards/bash-scripts]] for the script standard behind the review rules, [[standards/scheduled-jobs-standard]] before any unattended job, [[standards/production-change-checklist]] for the gates a bigger change needs, [[learn/text-and-data-tools|Linux 03: Text and data tools]] for the `jq` the tools use, [[learn/rbac-roles-bindings-and-least-privilege|Kubernetes 07]] for the least-privilege kubeconfig user a toolkit should run as, [[learn/reading-and-writing-an-rfc-for-a-risky-change|Career 23: Reading and writing an RFC for a risky change]] for deciding what is too risky to automate, and [[learn/python-for-ops|Scripting 03: Python for ops]] for when shell stops being the right tool. Back to [[learn/index|the learning path]].

## Sources

- Bash Reference Manual, the Set builtin and Shell Builtin Commands (https://www.gnu.org/software/bash/manual/): `set -e`, the `exit` and `return` builtins, and how options persist in a sourced file.
- Zsh documentation (https://zsh.sourceforge.io/Doc/): array indexing and word splitting differences from Bash.
- Kubernetes documentation, `kubectl` reference and "Organizing Cluster Access Using kubeconfig Files" (https://kubernetes.io/docs/reference/kubectl/): `config` subcommands, `--context`, `--kubeconfig`, `--dry-run` and how multiple kubeconfig files merge.
- jq manual (https://jqlang.github.io/jq/manual/): the filters used in `okit-pods`.
- ShellCheck wiki (https://www.shellcheck.net/wiki/): checks to run against the tools and the shell file.
- POSIX `date`, `mktemp` and `env` behaviour differs between GNU and BSD; check the manual for your system.

The sources were not re-checked on 2026-12-03. The claim about appends on network filesystems is from general knowledge and is uncertain.

## Related

- [[learn/safe-bash-scripts]]
- [[learn/kubernetes-architecture-and-kind]]
- [[learn/lab-setup]]
- [[learn/writing-a-safe-change-plan]]
