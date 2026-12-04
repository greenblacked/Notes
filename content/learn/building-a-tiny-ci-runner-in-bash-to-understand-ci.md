---
title: "Career 58: Building a minimal CI pipeline runner in Bash from a job list"
description: "Build a small Bash pipeline runner from a plain job list and see how stages, exit codes, artifacts, cache, timeouts and secret masking work in real CI."
type: guide
tags:
  - learning
  - ci-cd
  - security
  - linux
created: 2026-12-04
modified: 2026-12-04
draft: false
---

> [!info] Level: middle | Time: about 4 h | You need: [[learn/safe-bash-scripts|Scripting 02: Safe Bash: strict mode, traps and ShellCheck]] and [[learn/first-pipeline-gitlab-ci-and-jenkins|Delivery 02: Your first pipeline in GitLab CI and Jenkins, artifacts and YAML pitfalls]] | Lab: Lab A, any Linux or macOS shell with Bash 4.4 or newer and GNU `timeout`; no containers, no cloud resources, no `kubectl`

> [!info] What was run, and what only read
> The runner and the exercise commands were run once, in order, on Linux with Bash 5.2.21 and GNU coreutils 9.4, and the expected outputs below come from that run, trimmed. Timings, hash prefixes and the canary value will differ on your machine. They were not run under zsh (the commands are written to work there, and the runner is started with `bash`), not run on macOS, and not checked with ShellCheck, which was not installed where this was written. Run ShellCheck on the runner yourself. Not verified: stock macOS ships Bash 3.2 and, as far as I know, no `timeout`, so check both there (`gtimeout` from GNU coreutils is the usual fix); how GitLab or Jenkins implement any feature named here, which this page describes only in general terms; and the exit codes `timeout` documents for its own failures, which the manual page for your version lists.

> [!danger] Teaching tool, copy-only scope
> This runner has no isolation. Every job runs as you, with your environment, in a copy of a directory under a temporary path. Run only job lists you wrote or read in full, never one from somebody else. The secrets in this lab are generated fake values for a fake deploy step. Do not put a real token in the secrets file, and do not use this runner for shared or production work.

A hosted CI system is easy to use for a year without ever seeing the machinery inside it. You write YAML, a coloured box turns green, and when something odd happens (a package that is older than the commit, a password in a log, a job that hangs for an hour) the behaviour feels arbitrary. It is not arbitrary. Under the interface there is a short list of mechanisms, and every one of them is small enough to write in a single afternoon: read a list of jobs, run them in stage order, look at exit statuses, move declared files from one job to the next, restore and save a cache under a key, enforce deadlines, and keep secret values out of the places where logs are written.

This lesson builds those mechanisms in about 190 lines of Bash, from a job list that is plain data, and then breaks each one on purpose. The goal is not a better CI system. It is to read the behaviour of a real one with the right questions in your head. The case below is an invented team and an invented service, and every number in it is the story's own.

## The afternoon a team decided to look inside

Four engineers on a small platform team had inherited a hosted CI setup that nobody on the team had written. Two things in one week unsettled them. A release went out whose package turned out to contain yesterday's build output, although the pipeline was green and the build job had printed nothing unusual. And a reviewer noticed that a deploy job's log contained a line that looked very much like a bearer token, which had been in a public-facing log view for a day before anyone looked. [[learn/reading-and-debugging-a-ci-pipeline-casebook|Career 44]] covers how to diagnose failures of that kind from YAML and logs. This team wanted something different, a model in their heads of what the system does between "push" and "green", so that the next surprise would be a question with an answer and not a shrug.

They gave themselves a day and a rule: nothing fancy, one file, no YAML, no dependencies beyond a stock shell and coreutils. They would make the decisions a CI vendor makes, one at a time, and write down what each decision cost. What follows is that day, with the mistakes they made in the order they made them.

## What you will learn

- The contract of a pipeline runner (stages, job statuses, exit codes) and which parts are conventions you choose.
- Why a job list should be data that is parsed, never code that is sourced, and what validation before the first job buys you.
- What an artifact is, what a cache is, and the test that tells them apart.
- How per-job and whole-pipeline timeouts work, and what exit status 124 and 137 mean.
- Where secrets leak in a runner, why prevention beats masking, and what masking cannot catch.
- How to audit a run for a leaked canary value, and what a toy runner cannot show you about a real system.

## Decision 1: the job list is data, not code

The first fork came before any job ran: what does the list of jobs look like? The obvious answer in Bash is a file that is itself Bash, `source`d by the runner, with variables and arrays. It is the least code, and it gives you loops and variables for free. The team's first version did exactly that.

It lasted until somebody wrote a job name as `build-$(hostname)` to make logs easier to tell apart. The runner did not print a name. It ran `hostname`, at parse time, before the first stage, as a side effect of reading the file. The same would be true of any field, and of any typo: a sourced file means that reading the job list is executing it. Nothing here was an attack. It was an ordinary mistake, and it showed how much trust the format carried.

They switched to a line-based format read with `read` and never `eval`ed or `source`d, seven fields separated by `|`, with the command last so that it may contain `|` itself:

```text
name|stage|timeout|artifacts|cache|secrets|cmd
```

| Field       | Meaning                                                                   |
| ----------- | ------------------------------------------------------------------------- |
| `name`      | Lowercase letters, digits, `-` and `_`; unique in the file                |
| `stage`     | Same character rules; stages run in order of first appearance in the file |
| `timeout`   | Whole seconds, at least 1                                                 |
| `artifacts` | Comma-separated relative paths the job must produce, or `-`               |
| `cache`     | `lockfile:directory` (the lockfile's hash is the key), or `-`             |
| `secrets`   | Comma-separated names from the secrets file, or `-`                       |
| `cmd`       | The command, run with `bash -c` in the job's own workspace                |

The command is still code, because running commands is the job of a CI system. What changed is that everything else is data the runner can check before it starts anything: names against a pattern, paths against `..`, secret names against the secrets file. A malformed list stops with exit status 2 before job one, and no half-run pipeline needs explaining. That is the property to look for in a real system too. Syntax errors in pipeline config should fail at validation, not at job six.

The price is more parsing code, and the format is poorer than YAML: no anchors, no includes, no rules. That is acceptable here because the goal is the mechanism. Real CI configuration adds exactly that expressiveness, and with it the need for a linter; see [[learn/yaml-pitfalls-and-validation-for-operators|Career 52]] for what goes wrong in that layer.

## Decision 2: stages, statuses and exit codes

A stage is a set of jobs that may run together, and stages run in order. The decision hidden in that sentence is what happens when one job in a stage fails. One camp wanted the runner to stop immediately, which is faster and gives a shorter log. The other wanted every job in the failing stage to finish, because in a real system the jobs of a stage start together and a developer who fixes one failure then discovers a second one in the next run has lost a cycle.

They chose to finish the stage and then stop. If `unit` fails, `lint` still runs and reports, and the `deploy` stage never starts. The cost is wasted minutes on a doomed pipeline; the gain is that one run reports every failure of the stage. They noted that a fail-fast mode would be a small flag later.

Exit codes came next, and it is worth being clear that they are a convention the runner's author sets. This runner uses:

| Code | Meaning                                                   |
| ---- | --------------------------------------------------------- |
| 0    | Every job passed                                          |
| 1    | A job failed (any reason: exit status, timeout, artifact) |
| 2    | Bad usage or a job list that failed validation            |

Separating 1 from 2 matters more than it looks. A caller that sees 2 knows nothing ran and the fix is in the configuration, while a 1 means there is a log to read. Inside a job, the only thing the runner knows is the command's own exit status: zero is success and anything else is failure, with two special cases that come from `timeout`, covered under Decision 5. This is also why [[learn/safe-bash-scripts|Scripting 02]] cares so much about not losing statuses: a job script that swallows an error and exits 0 is a green box with a red problem inside it, and the runner cannot tell.

## Decision 3: where a job runs, and what it may carry forward

Each job needs files: the source, and whatever earlier jobs produced. The first version used one shared workspace directory for the whole pipeline and for every pipeline after it. It was simple and fast, and it produced the first incident of the day.

They broke the build job on purpose to test the runner, so that it exited 0 and wrote nothing. The test job went green. `dist/app.txt` was still in the shared directory from the previous run, so the tests ran against yesterday's file and passed. That is the exact mechanism behind the package that contained yesterday's output: a green status that says "the commands exited 0", not "this commit produced these files".

The fix has two halves. Each job gets a fresh workspace, created empty and filled from the source tree, so nothing survives from an earlier run unless something put it there on purpose. And a job that declares artifacts must produce them: after the command succeeds, the runner checks that each declared path exists, and a missing one fails the job. Then it copies the paths into a per-run store, and later stages get them copied into their own fresh workspaces. A job in the same stage never sees another job's artifacts, because in a real system same-stage jobs are not ordered.

The cost is copying. Copy-out per run is slower and uses more disk than a shared directory. It is also the only version in which you can answer "which files did this job get?" by reading the run directory. The runner prints a short hash prefix of each artifact, so two runs can be compared with the eye.

The test from Delivery 02 applies unchanged, and it is worth repeating because it is the whole difference between the two mechanisms. If the next job is wrong without the files, they are an artifact. If it is only slower without them, they are a cache.

## Decision 4: the cache, and why a miss must be harmless

A cache in the runner is a directory outside any workspace, keyed by a hash. The key is the job name plus the first 16 hex characters of a SHA-256 of the lockfile named in the job's `cache` field. Before the command runs, the runner restores the keyed directory if it exists. After the command succeeds, and only on a miss, it saves the directory under the key.

Three properties follow from that. The key changes when the lockfile changes, so a new dependency set misses and rebuilds; a key that ignored the lockfile would serve stale dependencies forever, and one that included the whole source tree would never hit. The cache sits outside the workspace, so a fresh workspace still benefits from it. And a miss must produce a correct result, only a slower one. If a job passes only when the cache is warm, it is using the cache as an artifact, and it will fail the day the cache is cleared.

There is a second, quieter rule that the toy cannot enforce for you: whatever feeds a release should not come from a cache that a less trusted job can write. Career 44's first case is about that boundary, and the runner here has only one user, so it cannot show it.

## Decision 5: timeouts in two layers

A job that never finishes is the failure that costs the most in a shared system, because it holds a runner and blocks a queue. The runner enforces two limits.

The per-job limit is the job's own `timeout` field, enforced with `timeout -k GRACE SECONDS`. After the time, `timeout` sends TERM to the command. With `-k`, if the command is still running after the grace period, `timeout` sends KILL. Three statuses matter, and all three were confirmed locally with GNU coreutils 9.4:

| Situation                                     | Exit status of `timeout`       |
| --------------------------------------------- | ------------------------------ |
| Command exceeded its time and died of TERM    | 124                            |
| Command ignored TERM and was killed with `-k` | 137 (128 + 9, the KILL signal) |
| Command not found                             | 127                            |

The runner turns 124 into `timeout`, 137 into `killed` and everything else non-zero into `failed` with the code printed. Two details bit the team. `timeout` runs an external program, so passing it a Bash function fails with a "No such file or directory" error and status 127; the runner therefore always hands it `bash -c "<command>"`. And a bare 137 can also mean something other than your deadline, such as the kernel's out-of-memory killer; the status says a KILL arrived, not who sent it. Career 44's fifth case shows how that looks in a real pipeline.

The second layer is a whole-pipeline deadline: `PIPELINE_TIMEOUT` seconds from the start, tracked with Bash's `SECONDS`. Before each job the runner computes the time left. If none is left, the job fails with `deadline`. If less is left than the job's own timeout, the job gets the smaller limit and a timeout is reported as `deadline`, because the pipeline's budget, not the job's, ended it. Real systems do the same, usually with names such as job timeout and pipeline timeout; check their reference for how the two interact on your platform.

## Decision 6: secrets, where prevention comes before masking

The second incident of the day was the token in the log, and the team's honest finding was that nothing in a runner can make a secret safe once a job is willing to print it. What a runner can do is shrink the places a secret goes and then clean up after itself.

Prevention first:

- **Scope.** A secret is exported only into the one job that lists it, inside that job's own subshell. It is not exported by the runner for everyone.
- **Environment, not argument list.** The runner hands the value over in the environment, never on a command line. Anything on a command line is visible to other processes through the process list (`ps`, or `/proc/<pid>/cmdline` on Linux) for as long as the process lives. Exercise 8 shows it.
- **No echo of the command.** The runner prints job names and statuses and never the command text, because a command assembled from a template may contain a substituted secret, and a log line that shows it would be the leak. A file with mode 600 is better than either argv or the environment for a value that a tool can read from a path, but that is the tool's choice.
- **Refuse bad input.** The secrets file must not be readable by group or others, and values shorter than eight characters are refused. A masking filter that replaces `a` in every line is a log you cannot read.

Masking is the net underneath: after the job finishes, the runner replaces each of that job's secret values with `[masked]` before the output reaches the log. Two implementation lessons came out of the afternoon. A first version used `sed "s/$SECRET/[masked]/g"`, and it failed twice: a secret containing `/` made `sed` stop with a syntax error, and a secret containing `.` matched any character in that position, so it masked innocent text. Secrets are literal strings and regular expressions are the wrong tool. The runner uses `awk` with `index()` and `substr()`, which compare literally, and hands the values to `awk` through its environment so they do not appear in its argument list either.

Masking has hard limits, and the lesson is to know them. It matches the exact value, so a base64 copy, a URL-encoded copy, or a value split across two lines goes through. It cannot see a value that a job writes to a file and uploads as an artifact. It cannot see a secret that leaves in a network call. Platform masking, where a vendor offers it, has the same shape: it protects against the accident, not against a job that is written to exfiltrate. [[learn/safe-bash-scripts|Scripting 02]] says never to run `set -x` where secrets exist, and the reason is the same. Tracing prints the expanded commands, and masking has to catch every one of them.

## Decision 7: capturing output, and a hang that was not a hang

The first version of capture was a pipe: the job's output went through the masking filter live, so the log was written as the job ran. That looked right and cost a lunch hour. A job that started a helper in the background and then finished (`sleep 3 &` stands in for it) made the runner wait. The job itself had exited, but the helper still held the pipe's write end open, so the reader never saw end-of-file. Exercise 9 reproduces it with `time`.

The runner now writes each job's output to a raw file in a private directory (mode 700, created with `mktemp -d`, removed by an EXIT trap) and masks it into the log after the job ends. The hang is gone, because a file has no end-of-file to wait for. The costs are plain. There is no live log, and a raw copy of unmasked output sits on disk until the job's log has been written, which is why that directory is private. A runner that needs live output has to stream through a filter and solve the hang another way, for instance by putting the job in its own session or process group and killing it when the job's main process exits. GNU `timeout` already runs its command in a separate process group so that a timeout reaches the children, as tested here, but that does not help a helper that outlives a job that finished normally.

## The runner

Here is the whole thing. Read it before you run it; each part maps to one of the decisions above. The block belongs to Exercise 2: Exercise 1 creates `$WORK`, and this heredoc then writes the runner into it, so do not paste it before Exercise 1.

```bash
cat > "$WORK/minici.sh" <<'EOF'
#!/usr/bin/env bash
#
# minici.sh - a teaching pipeline runner. It has no isolation and no audit
# trail; do not use it for shared or production work.
#
# Usage: minici.sh -j JOBLIST -s SRC_DIR -w WORK_DIR [-S SECRETS_FILE]
# Environment: PIPELINE_TIMEOUT (seconds, default 60), KILL_GRACE (seconds, default 1),
#              MINICI_NO_MASK=1 (lab switch: skip output masking)
# Job list line: name|stage|timeout|artifacts|cache|secrets|cmd   ("-" means none)
# Exit codes (our own convention): 0 all jobs passed, 1 a job failed, 2 bad usage or job list.
set -Eeuo pipefail
LC_ALL=C
export LC_ALL

PIPELINE_TIMEOUT="${PIPELINE_TIMEOUT:-60}"
KILL_GRACE="${KILL_GRACE:-1}"
JOBLIST="" SRC="" WORK="" SECRETS_FILE=""

die() { echo "minici: $*" >&2; exit 2; }
usage() { sed -n '3,10p' "$0" | sed 's/^# \{0,1\}//'; }

while getopts "j:s:w:S:h" opt; do
  case "$opt" in
    j) JOBLIST="$OPTARG" ;;
    s) SRC="$OPTARG" ;;
    w) WORK="$OPTARG" ;;
    S) SECRETS_FILE="$OPTARG" ;;
    h) usage; exit 0 ;;
    *) usage >&2; exit 2 ;;
  esac
done
[ -f "$JOBLIST" ] || die "job list not found: '$JOBLIST'"
[ -d "$SRC" ] || die "source directory not found: '$SRC'"
[ -n "$WORK" ] && [ -d "$WORK" ] || die "work directory must exist: '$WORK'"
case "$PIPELINE_TIMEOUT$KILL_GRACE" in *[!0-9]*|'') die "PIPELINE_TIMEOUT and KILL_GRACE must be whole seconds" ;; esac
command -v timeout >/dev/null 2>&1 || die "no 'timeout' command (on macOS try: brew install coreutils, then use gtimeout)"

sha256() { if command -v sha256sum >/dev/null 2>&1; then sha256sum; else shasum -a 256; fi | cut -c1-16; }

# ---- secrets: parsed as data, never sourced ----
S_NAME=() S_VAL=()
if [ -n "$SECRETS_FILE" ]; then
  [ -f "$SECRETS_FILE" ] || die "secrets file not found: '$SECRETS_FILE'"
  if [ -n "$(find "$SECRETS_FILE" -maxdepth 0 \( -perm -040 -o -perm -020 -o -perm -004 -o -perm -002 \))" ]; then
    die "secrets file is readable or writable by others; run: chmod 600 '$SECRETS_FILE'"
  fi
  while IFS='=' read -r k v || [ -n "$k" ]; do
    case "$k" in ''|'#'*) continue ;; esac
    [[ "$k" =~ ^[A-Z][A-Z0-9_]*$ ]] || die "bad secret name '$k'"
    [ "${#v}" -ge 8 ] || die "secret $k is shorter than 8 characters; masking it would mangle ordinary text"
    S_NAME+=("$k"); S_VAL+=("$v")
  done < "$SECRETS_FILE"
fi
secret_value() { local i; for i in "${!S_NAME[@]}"; do [ "${S_NAME[$i]}" = "$1" ] && { printf '%s' "${S_VAL[$i]}"; return 0; }; done; return 1; }

# ---- job list: parsed as data, never sourced or eval-ed ----
J_NAME=() J_STAGE=() J_TMO=() J_ART=() J_CACHE=() J_SEC=() J_CMD=() J_SIDX=()
STAGES=()
SIDX=0   # set by stage_index; a $(...) call would run in a subshell and lose the STAGES update
stage_index() { local i; for i in ${STAGES[@]+"${!STAGES[@]}"}; do [ "${STAGES[$i]}" = "$1" ] && { SIDX="$i"; return; }; done; STAGES+=("$1"); SIDX=$(( ${#STAGES[@]} - 1 )); }
lineno=0
while IFS='|' read -r name stage tmo arts cache secs cmd || [ -n "$name" ]; do
  lineno=$((lineno + 1))
  case "$name" in ''|'#'*) continue ;; esac
  [ -n "$cmd" ] || die "line $lineno: expected 7 fields (name|stage|timeout|artifacts|cache|secrets|cmd)"
  [[ "$name" =~ ^[a-z][a-z0-9_-]*$ ]] || die "line $lineno: bad job name '$name'"
  [[ "$stage" =~ ^[a-z][a-z0-9_-]*$ ]] || die "line $lineno: bad stage name '$stage'"
  [[ "$tmo" =~ ^[0-9]+$ ]] && [ "$tmo" -ge 1 ] || die "line $lineno: timeout must be whole seconds, at least 1"
  for prev in ${J_NAME[@]+"${J_NAME[@]}"}; do [ "$prev" != "$name" ] || die "line $lineno: duplicate job name '$name'"; done
  if [ "$arts" != "-" ]; then
    IFS=',' read -r -a parts <<< "$arts"
    for p in "${parts[@]}"; do
      [[ "$p" =~ ^[A-Za-z0-9._][A-Za-z0-9._/-]*$ ]] && [[ "/$p/" != *"/../"* ]] || die "line $lineno: unsafe artifact path '$p'"
    done
  fi
  if [ "$cache" != "-" ]; then
    [[ "$cache" =~ ^[A-Za-z0-9._-]+:[A-Za-z0-9._-]+$ ]] || die "line $lineno: cache must be lockfile:directory, got '$cache'"
  fi
  if [ "$secs" != "-" ]; then
    IFS=',' read -r -a parts <<< "$secs"
    for p in "${parts[@]}"; do
      secret_value "$p" >/dev/null || die "line $lineno: job '$name' asks for secret '$p' which the secrets file does not define"
    done
  fi
  stage_index "$stage"
  J_NAME+=("$name"); J_STAGE+=("$stage"); J_TMO+=("$tmo"); J_ART+=("$arts")
  J_CACHE+=("$cache"); J_SEC+=("$secs"); J_CMD+=("$cmd"); J_SIDX+=("$SIDX")
done < "$JOBLIST"
[ "${#J_NAME[@]}" -gt 0 ] || die "job list has no jobs"

# ---- one directory per run, claimed atomically with mkdir ----
mkdir -p "$WORK/runs" "$WORK/cache"
n=1
until mkdir "$WORK/runs/$n" 2>/dev/null; do
  n=$((n + 1)); [ "$n" -le 1000 ] || die "cannot claim a run directory under $WORK/runs"
done
RUN="$WORK/runs/$n"
mkdir "$RUN/logs" "$RUN/ws" "$RUN/artifacts"
RAW="$(mktemp -d "${TMPDIR:-/tmp}/minici.XXXXXX")"
case "$RAW" in */minici.*) trap 'rm -rf "$RAW"' EXIT ;; *) die "unexpected temp path '$RAW'" ;; esac
chmod 700 "$RAW"

mask_into() { # raw log names...  (secret values reach awk through its environment, not argv)
  local raw="$1" log="$2"; shift 2
  local names="$*" k
  if [ -z "$names" ] || [ "${MINICI_NO_MASK:-0}" = 1 ]; then cp "$raw" "$log"; return; fi
  (
    for k in $names; do export "$k=$(secret_value "$k")"; done
    export MASK_NAMES="$names"
    awk 'BEGIN { n = split(ENVIRON["MASK_NAMES"], names, " ") }
      { line = $0
        for (i = 1; i <= n; i++) {
          s = ENVIRON[names[i]]
          if (s == "") continue
          out = ""
          while ((p = index(line, s)) > 0) { out = out substr(line, 1, p - 1) "[masked]"; line = substr(line, p + length(s)) }
          line = out line
        }
        print line }' "$raw" > "$log"
  )
}

run_job() { # index -> sets JOB_STATUS (ok|failed|timeout|killed|missing-artifact|deadline)
  local i="$1" name="${J_NAME[$1]}" ws rc=0 clamped=no limit remaining cache lock cdir key hit=no p j
  ws="$RUN/ws/$name"; mkdir "$ws"
  cp -R "$SRC/." "$ws/"
  for j in "${!J_NAME[@]}"; do   # restore artifacts of EARLIER stages only
    if [ "${J_SIDX[$j]}" -lt "${J_SIDX[$i]}" ] && [ -d "$RUN/artifacts/${J_NAME[$j]}" ]; then cp -R "$RUN/artifacts/${J_NAME[$j]}/." "$ws/"; fi
  done
  cache="${J_CACHE[$i]}"
  if [ "$cache" != "-" ]; then
    lock="${cache%%:*}"; cdir="${cache#*:}"
    [ -f "$ws/$lock" ] || { echo "    cache: lockfile '$lock' not found"; JOB_STATUS=failed; return 1; }
    key="$name-$(sha256 < "$ws/$lock")"; mkdir -p "$ws/$cdir"
    if [ -d "$WORK/cache/$key" ]; then cp -R "$WORK/cache/$key/." "$ws/$cdir/"; hit=yes; fi
    echo "    cache: key=$key hit=$hit"
  fi
  remaining=$(( DEADLINE - SECONDS ))
  if [ "$remaining" -le 0 ]; then JOB_STATUS=deadline; return 1; fi
  limit="${J_TMO[$i]}"; [ "$remaining" -ge "$limit" ] || { limit="$remaining"; clamped=yes; }
  { ( cd "$ws"
    if [ "${J_SEC[$i]}" != "-" ]; then
      IFS=',' read -r -a parts <<< "${J_SEC[$i]}"
      for p in "${parts[@]}"; do export "$p=$(secret_value "$p")"; done
    fi
    exec timeout -k "$KILL_GRACE" "$limit" bash -c "${J_CMD[$i]}"
    ) > "$RAW/$name.raw" 2>&1 < /dev/null || rc=$?
  } 2>/dev/null   # silences the shell's own "Killed" notice; the status is reported below
  local names="${J_SEC[$i]//,/ }"; [ "$names" != "-" ] || names=""
  mask_into "$RAW/$name.raw" "$RUN/logs/$name.log" $names
  sed 's/^/    | /' "$RUN/logs/$name.log"
  case "$rc" in
    0) ;;
    124) JOB_STATUS=timeout; [ "$clamped" = no ] || JOB_STATUS=deadline; return 1 ;;
    137) JOB_STATUS=killed; return 1 ;;
    *) JOB_STATUS=failed; echo "    exit code: $rc"; return 1 ;;
  esac
  if [ "${J_ART[$i]}" != "-" ]; then   # declared artifacts must exist, or the job failed
    IFS=',' read -r -a parts <<< "${J_ART[$i]}"
    for p in "${parts[@]}"; do
      [ -e "$ws/$p" ] || { echo "    artifact missing: $p"; JOB_STATUS=missing-artifact; return 1; }
    done
    mkdir -p "$RUN/artifacts/$name"
    for p in "${parts[@]}"; do mkdir -p "$RUN/artifacts/$name/$(dirname "$p")"; cp -R "$ws/$p" "$RUN/artifacts/$name/$p"; done
    for p in "${parts[@]}"; do echo "    artifact: $p sha256=$(sha256 < "$ws/$p" 2>/dev/null || echo directory)"; done
  fi
  if [ "$cache" != "-" ] && [ "$hit" = no ]; then   # save only after success, keyed by the lockfile
    mkdir -p "$WORK/cache/$key" && cp -R "$ws/$cdir/." "$WORK/cache/$key/"
    echo "    cache: saved $key"
  fi
}

DEADLINE=$(( SECONDS + PIPELINE_TIMEOUT ))
echo "pipeline: ${#J_NAME[@]} jobs, ${#STAGES[@]} stages"
FAILED=0
for s in "${!STAGES[@]}"; do
  if [ "$FAILED" -ne 0 ]; then echo "stage ${STAGES[$s]}: skipped"; continue; fi
  echo "stage ${STAGES[$s]}"
  for i in "${!J_NAME[@]}"; do
    [ "${J_SIDX[$i]}" = "$s" ] || continue
    echo "  job ${J_NAME[$i]}"
    JOB_STATUS=ok
    run_job "$i" || FAILED=1     # every job in a failing stage still runs
    echo "  job ${J_NAME[$i]}: $JOB_STATUS"
  done
done
if [ "$FAILED" -ne 0 ]; then echo "pipeline: failed"; exit 1; fi
echo "pipeline: passed"
EOF
```

## What a toy cannot show

- **Isolation.** A real runner gives each job a fresh container or VM with a clean environment. Here jobs inherit your environment, run as your user, and can read your files. A hostile job list can do anything you can.
- **Parallelism.** Jobs in a stage run one after the other here, so the output is deterministic. In a real system they overlap, which brings interleaved logs (one log file per job fixes it), a status to collect per process (`wait "$pid"` for each, because `wait -n` needs Bash 4.3 or newer) and shared-resource races.
- **Trust boundaries.** Who may write the cache, who may read protected secrets, and which branches may deploy are policy decisions the platform makes. A single-user runner has none of them.
- **Retries, `needs` graphs, services and rules.** All left out. [[learn/gitlab-ci-rules-dag-matrix-and-includes|Delivery 06]] covers the real ones.
- **Durability.** Artifacts here live in a temporary directory; real systems expire them and serve them to people. Logs here have no timestamps, because that keeps the expected output stable.
- **Concurrency across machines.** Two runs on one machine claim separate run directories with `mkdir`, which is atomic. Two runs against one shared cache directory are not coordinated. [[learn/cron-and-systemd-timers-failure-casebook|Career 43]] shows the `flock` pattern you would add.

## Choices the team argued over

### Bash against Python

Bash makes the process model visible: subshells, exit statuses, pipes and environment inheritance are all on the page, and that is what the lesson is about. Python gives you real data structures, `subprocess.run(..., timeout=...)` with a `TimeoutExpired` exception, and tests; see [[learn/python-for-ops|Scripting 03]]. If you were building this for anyone else to use, you would write it in Python and test it as in [[learn/writing-a-small-python-cli-for-ops-with-tests|Career 54]]. For understanding, Bash wins because it hides less.

### Fail fast against finish the stage

Stopping at the first failed job saves minutes and shows the first problem alone. Finishing the stage shows every problem in it and costs the minutes. A common middle path is fail fast for expensive stages and finish-the-stage for cheap ones; the right answer depends on how long the stage takes and how often a run has two unrelated failures.

### Save the cache on failure

Saving the cache even when the job failed makes the next run faster, and also saves a half-written directory. The runner saves only after success, which is slower and safer. Whether a real platform saves on failure, and how you configure it, is in its reference.

### Mask, or only prevent

One engineer argued that masking creates false comfort: a team that believes the log is scrubbed prints secrets more freely. That is a fair point and a reason to keep the audit exercise as a habit, not a reason to drop the net. The agreed position was prevention as the design, masking as a safety net, and a canary audit as the proof that the net holds.

## When I would not do this

I would not use this runner for anything shared: it has no isolation, no authentication, no audit trail and no concurrency control. If a team needs a pipeline, use a real CI system and spend the afternoon on its configuration. I would not build it at all if the question is "how do I configure my vendor's cache", because the vendor's reference answers that directly. And I would not trust a lesson from a toy about scale: the moment queues, runner fleets and untrusted merge requests appear, the interesting problems are ones this page cannot reproduce.

## Hands-on exercises

Run these in order in one shell. They work in zsh and Bash; the runner itself is started with `bash`. None of them uses `exit` or `set -e` in your interactive shell. Outputs are illustrative: the cache key and hash prefixes depend on file contents and will match if you use the same fixtures, but timings and the canary value will differ.

### Exercise 1: Create the workspace and the fixtures

```bash
WORK="$(mktemp -d "${TMPDIR:-/tmp}/minici-lab.XXXXXX")"
mkdir -p "${WORK:?mktemp failed}/src"
printf 'tool-a 1.2\ntool-b 3.4\n' > "${WORK:?}/src/deps.lock"

cat > "${WORK:?}/jobs.list" <<'EOF'
# name|stage|timeout|artifacts|cache|secrets|cmd
build|build|10|dist/app.txt|deps.lock:.deps|-|if [ -f .deps/fetched.txt ]; then echo "deps restored from cache"; else echo "fetching deps"; sleep 0.2; echo fetched > .deps/fetched.txt; fi; mkdir -p dist; echo "app built from $(wc -l < deps.lock | tr -d ' ') pinned deps" > dist/app.txt; echo "build done"
unit|test|10|-|-|-|grep -q built dist/app.txt && echo "unit: 3 passed"
lint|test|10|-|-|-|test -f deps.lock && echo "lint: clean"
publish|deploy|10|-|-|DEPLOY_TOKEN|echo "calling registry with Authorization: Bearer $DEPLOY_TOKEN"; echo "published $(cat dist/app.txt)"
EOF

CANARY="canary-$(od -An -N6 -tx1 /dev/urandom | tr -d ' \n')"
printf 'DEPLOY_TOKEN=%s\n' "$CANARY" > "${WORK:?}/secrets.env"
chmod 600 "${WORK:?}/secrets.env"
echo "$WORK"
```

The `publish` job is deliberately sloppy: it prints the token. A job like that is the reason masking exists. Expected output (illustrative):

```text
/tmp/minici-lab.k3Jx9Q
```

If you see something else: `od` or `mktemp` missing is unusual; use any random hex string for the canary and any empty directory you create yourself for `WORK`. Keep the variable names, because later exercises use them.

### Exercise 2: Write the runner, read it, check it

Run the heredoc from "The runner" section above, which writes `$WORK/minici.sh`. Paste the whole block as printed so that nothing is retyped. Then check the syntax, run ShellCheck if you have it, and define two small helpers.

```bash
bash -n "$WORK/minici.sh" && echo "syntax ok"
if command -v shellcheck >/dev/null 2>&1; then shellcheck "$WORK/minici.sh" && echo "shellcheck clean"; else echo "shellcheck not installed; install it and run it before trusting this script"; fi

ci() { bash "$WORK/minici.sh" -s "$WORK/src" -w "$WORK" "$@"; }
last_run() { ls "$WORK/runs" | sort -n | tail -n 1; }
bash "$WORK/minici.sh" -h
```

Expected output (illustrative):

```text
syntax ok
shellcheck not installed; install it and run it before trusting this script
minici.sh - a teaching pipeline runner. It has no isolation and no audit
trail; do not use it for shared or production work.

Usage: minici.sh -j JOBLIST -s SRC_DIR -w WORK_DIR [-S SECRETS_FILE]
Environment: PIPELINE_TIMEOUT (seconds, default 60), KILL_GRACE (seconds, default 1),
             MINICI_NO_MASK=1 (lab switch: skip output masking)
Job list line: name|stage|timeout|artifacts|cache|secrets|cmd   ("-" means none)
Exit codes (our own convention): 0 all jobs passed, 1 a job failed, 2 bad usage or job list.
```

If you see something else: ShellCheck findings are worth reading one by one, and a finding in this script that you disagree with deserves a suppression with a reason, as in Scripting 02. A `syntax error` means the paste lost a line, so redo it.

### Exercise 3: The first green run, and the cache

```bash
ci -j "$WORK/jobs.list" -S "$WORK/secrets.env"; echo "exit status: $?"
echo "-----"
ci -j "$WORK/jobs.list" -S "$WORK/secrets.env"; echo "exit status: $?"
```

Expected output (illustrative). The first run misses the cache and saves it, the second hits:

```text
pipeline: 4 jobs, 3 stages
stage build
  job build
    cache: key=build-1c35d25433c83f82 hit=no
    | fetching deps
    | build done
    artifact: dist/app.txt sha256=826f55658bc6aabb
    cache: saved build-1c35d25433c83f82
  job build: ok
stage test
  job unit
    | unit: 3 passed
  job unit: ok
  job lint
    | lint: clean
  job lint: ok
stage deploy
  job publish
    | calling registry with Authorization: Bearer [masked]
    | published app built from 2 pinned deps
  job publish: ok
pipeline: passed
exit status: 0
-----
pipeline: 4 jobs, 3 stages
stage build
  job build
    cache: key=build-1c35d25433c83f82 hit=yes
    | deps restored from cache
    | build done
    artifact: dist/app.txt sha256=826f55658bc6aabb
  job build: ok
stage test
  job unit
    | unit: 3 passed
  job unit: ok
  job lint
    | lint: clean
  job lint: ok
stage deploy
  job publish
    | calling registry with Authorization: Bearer [masked]
    | published app built from 2 pinned deps
  job publish: ok
pipeline: passed
exit status: 0
```

Look at what the second run did differently: `deps restored from cache`, no `sleep`, and no `cache: saved` line. The artifact hash is the same because the content is the same. Now change the lockfile, which is what changing a dependency does, and run again:

```bash
printf 'tool-a 1.2\ntool-b 3.5\n' > "$WORK/src/deps.lock"
ci -j "$WORK/jobs.list" -S "$WORK/secrets.env" | sed -n '1,8p'
```

Expected output (illustrative):

```text
pipeline: 4 jobs, 3 stages
stage build
  job build
    cache: key=build-0b1b1c8fa242ecbe hit=no
    | fetching deps
    | build done
    artifact: dist/app.txt sha256=826f55658bc6aabb
    cache: saved build-0b1b1c8fa242ecbe
```

The key changed, so the run missed and rebuilt. If you see something else: `hit=yes` after the change means the lockfile edit did not reach `$WORK/src`; look at the file. Then check the stores the runner made:

```bash
ls "$WORK/cache"
ls "$WORK/runs/$(last_run)/artifacts/build/dist"
ls "$WORK/runs/$(last_run)/logs"
```

You should see two cache keys (one per lockfile version), `app.txt`, and four logs.

### Exercise 4: A failing stage

```bash
cat > "$WORK/fail.list" <<'EOF'
build|build|10|dist/app.txt|-|-|mkdir -p dist; echo built > dist/app.txt
unit|test|10|-|-|-|echo "unit: 1 failed"; exit 3
lint|test|10|-|-|-|echo "lint: clean"
publish|deploy|10|-|-|-|echo "should never run"
EOF
ci -j "$WORK/fail.list"; echo "exit status: $?"
```

Expected output (illustrative):

```text
pipeline: 4 jobs, 3 stages
stage build
  job build
    artifact: dist/app.txt sha256=56f6e6304d02d413
  job build: ok
stage test
  job unit
    | unit: 1 failed
    exit code: 3
  job unit: failed
  job lint
    | lint: clean
  job lint: ok
stage deploy: skipped
pipeline: failed
exit status: 1
```

`lint` still ran after `unit` failed, which is the finish-the-stage choice, and `deploy` never started. The exit status is 1. Edit the runner if you want fail-fast: the change is one `break` in the job loop, and the exercise is to predict which line before you try it.

### Exercise 5: A green build that built nothing

```bash
cat > "$WORK/art.list" <<'EOF'
build|build|10|dist/app.txt|-|-|echo "build finished without writing anything"
unit|test|10|-|-|-|echo "should never run"
EOF
ci -j "$WORK/art.list"; echo "exit status: $?"
```

Expected output (illustrative):

```text
pipeline: 2 jobs, 2 stages
stage build
  job build
    | build finished without writing anything
    artifact missing: dist/app.txt
  job build: missing-artifact
stage test: skipped
pipeline: failed
exit status: 1
```

The command exited 0 and the job still failed, because the declared artifact was not there. Now reproduce the shared-workspace version of the same bug in a throwaway directory, to see what the old runner would have said:

```bash
SHARED="$(mktemp -d "${TMPDIR:-/tmp}/minici-shared.XXXXXX")"
mkdir -p "${SHARED:?mktemp failed}/dist" && echo "yesterday's build" > "${SHARED:?}/dist/app.txt"
( cd "$SHARED" && true && test -f dist/app.txt && echo "green: but dist/app.txt is from an earlier run, and says: $(cat dist/app.txt)" )
case "$SHARED" in */minici-shared.*) rm -rf "$SHARED" ;; *) echo "unexpected path, not removing" >&2 ;; esac
```

Expected output (illustrative):

```text
green: but dist/app.txt is from an earlier run, and says: yesterday's build
```

If you see something else: nothing printed means the `cd` failed, so check that `SHARED` was set.

### Exercise 6: Timeouts and exit statuses

First see the three raw statuses, with no runner involved:

```bash
timeout 1 sleep 5; echo "timeout: $?"
timeout -s KILL 1 sleep 5 2>/dev/null; echo "kill: $?"
timeout 1 nosuchcmd_xyz 2>/dev/null; echo "missing: $?"
timeout -k 1 1 bash -c 'trap "" TERM; sleep 5' 2>/dev/null; echo "ignores TERM, -k 1: $?"
```

Expected output (illustrative; the shell may also print a `Killed` notice line):

```text
timeout: 124
kill: 137
missing: 127
ignores TERM, -k 1: 137
```

Now the runner's view. `stubborn` ignores TERM, so it is only stopped by the kill after the grace period:

```bash
cat > "$WORK/tmo.list" <<'EOF'
slow|test|1|-|-|-|echo "starting"; sleep 5; echo "never printed"
stubborn|test|1|-|-|-|trap '' TERM; echo "ignoring TERM"; sleep 5; echo "never printed"
after|deploy|5|-|-|-|echo "should never run"
EOF
KILL_GRACE=1 ci -j "$WORK/tmo.list"; echo "exit status: $?"
```

Expected output (illustrative), after about three seconds:

```text
pipeline: 3 jobs, 2 stages
stage test
  job slow
    | starting
  job slow: timeout
  job stubborn
    | ignoring TERM
  job stubborn: killed
stage deploy: skipped
pipeline: failed
exit status: 1
```

The whole-pipeline deadline is the other layer. Two jobs of a second and three seconds, with a two-second budget:

```bash
cat > "$WORK/dl.list" <<'EOF'
one|a|5|-|-|-|sleep 1; echo "one done"
two|b|5|-|-|-|sleep 3; echo "never printed"
EOF
PIPELINE_TIMEOUT=2 ci -j "$WORK/dl.list"; echo "exit status: $?"
```

Expected output (illustrative):

```text
pipeline: 2 jobs, 2 stages
stage a
  job one
    | one done
  job one: ok
stage b
  job two
  job two: deadline
pipeline: failed
exit status: 1
```

Job `two` asked for 5 seconds, was given the one second left, and is reported as `deadline` and not as `timeout`. If you see something else: `command not found` for `timeout` means you are on a system without GNU coreutils; install it and use its binary name (`gtimeout` on macOS with Homebrew) by editing the one `timeout` call in the runner.

### Exercise 7: A missing command, and a bad usage

```bash
cat > "$WORK/missing.list" <<'EOF'
tool|test|5|-|-|-|nosuchtool_xyz --version
EOF
ci -j "$WORK/missing.list"; echo "exit status: $?"
```

Expected output (illustrative; the shell's wording of the error varies):

```text
pipeline: 1 jobs, 1 stages
stage test
  job tool
    | bash: line 1: nosuchtool_xyz: command not found
    exit code: 127
  job tool: failed
pipeline: failed
exit status: 1
```

127 is the shell's "command not found", and the runner reports it as an ordinary failure with the code. In a real pipeline, a bare "exit code 127" in a job log nearly always means a tool is missing from the image, not a bug in your script.

### Exercise 8: Secrets, a canary and an audit

The run in Exercise 3 already used the masking path. Audit every log and run directory for the canary:

```bash
audit_canary() { grep -rlF "$CANARY" "$WORK/runs" || echo "canary not found in any run directory"; }
audit_canary
```

Expected output (illustrative):

```text
canary not found in any run directory
```

That absence is the evidence that the net held for this job list. Now turn masking off with the lab switch and look at what the sloppy `publish` job does, then audit again:

```bash
MINICI_NO_MASK=1 ci -j "$WORK/jobs.list" -S "$WORK/secrets.env" | sed -n '/job publish/,$p'
audit_canary
```

Expected output (illustrative):

```text
  job publish
    | calling registry with Authorization: Bearer canary-3bef6ffcc6c2
    | published app built from 2 pinned deps
  job publish: ok
pipeline: passed
/tmp/minici-lab.k3Jx9Q/runs/9/logs/publish.log
```

That is the incident the team found in the hosted log, reproduced. Remove the leaking run so the lab is clean again, and confirm with the audit:

```bash
LEAKRUN="$(last_run)"
case "$WORK" in */minici-lab.*) rm -rf "$WORK/runs/$LEAKRUN" ;; *) echo "WORK is not a lab path; not removing" >&2 ;; esac
audit_canary
```

Next, the argument-list exposure. A job that passes the token as a command-line argument to a long-running process, while another command looks at the process list:

```bash
cat > "$WORK/argv.list" <<'EOF'
inspect|deploy|10|-|-|DEPLOY_TOKEN|bash -c 'sleep 2; true' reader "$DEPLOY_TOKEN" & pid=$!; sleep 0.5; echo "the OS shows this argument list:"; ps -o args= -p "$pid"
EOF
ci -j "$WORK/argv.list" -S "$WORK/secrets.env"
```

Expected output (illustrative):

```text
pipeline: 1 jobs, 1 stages
stage deploy
  job inspect
    | the OS shows this argument list:
    | bash -c sleep 2; true reader [masked]
  job inspect: ok
pipeline: passed
```

The log shows `[masked]`, because the runner masked it, but the `ps` command that printed it saw the real value, and so could any other user on a shared machine for those two seconds. Masking cleans the log; it does not change who could see the value elsewhere. Finally, the refusals:

```bash
chmod 644 "$WORK/secrets.env"; ci -j "$WORK/jobs.list" -S "$WORK/secrets.env"; echo "exit status: $?"
chmod 600 "$WORK/secrets.env"
```

Expected output (illustrative):

```text
minici: secrets file is readable or writable by others; run: chmod 600 '/tmp/minici-lab.k3Jx9Q/secrets.env'
exit status: 2
```

### Exercise 9: Why not `sed`, and the hang

The two masking failures that made the team write the `awk` version:

```bash
S='ab/cd.ef+gh'; echo "token $S" | sed "s/$S/[masked]/"; echo "sed status: $?"
S='a.c'; echo "abc and a.c" | sed "s/$S/[masked]/g"
```

Expected output (illustrative; the `sed` error text differs between GNU and BSD `sed`):

```text
sed: -e expression #1, char 15: unknown option to `s'
sed status: 1
[masked] and [masked]
```

The first line is a secret that breaks the expression, and the second masks `abc`, which is not the secret. Now the pipe hang. Both commands run a job that starts a background helper and exits at once; one reads through a pipe and the other through a file:

```bash
echo "through a pipe:"
time ( bash -c 'sleep 3 & echo "job finished"' | cat )
echo "through a file:"
RAWTMP="$(mktemp "${TMPDIR:-/tmp}/minici-hang.XXXXXX")"
time ( bash -c 'sleep 3 & echo "job finished"' > "$RAWTMP" 2>&1; cat "$RAWTMP" )
case "$RAWTMP" in */minici-hang.*) rm -f "$RAWTMP" ;; esac
```

Expected output (illustrative, trimmed to the `real` lines):

```text
through a pipe:
job finished
real    0m3.006s
through a file:
job finished
real    0m0.004s
```

The pipe version waits for the helper to exit, although the job itself finished at once. That is the lunch hour.

### Exercise 10: Bad job lists stop before anything runs

```bash
printf 'build|build|10|-|-|-\n'                           > "$WORK/b1.list"
printf 'build;x|build|10|-|-|-|true\n'                    > "$WORK/b2.list"
printf 'build|build|10|../../etc/passwd|-|-|true\n'       > "$WORK/b3.list"
printf 'build|build|10|-|-|NOPE|true\n'                   > "$WORK/b4.list"
printf 'build|build|abc|-|-|-|true\n'                     > "$WORK/b5.list"
for n in 1 2 3 4 5; do
  ci -j "$WORK/b$n.list" -S "$WORK/secrets.env"; echo "exit status: $?"
done
```

Expected output (illustrative):

```text
minici: line 1: expected 7 fields (name|stage|timeout|artifacts|cache|secrets|cmd)
exit status: 2
minici: line 1: bad job name 'build;x'
exit status: 2
minici: line 1: unsafe artifact path '../../etc/passwd'
exit status: 2
minici: line 1: job 'build' asks for secret 'NOPE' which the secrets file does not define
exit status: 2
minici: line 1: timeout must be whole seconds, at least 1
exit status: 2
```

Every one exits 2 and creates no run directory. Check with `ls "$WORK/runs"`: the number of entries does not grow. A `;` in a job name is rejected by a pattern, not escaped, which is the whole point of the data format.

### Exercise 11: Write the review checklist for a real pipeline

The runner taught the questions. This file turns them into a checklist you can use on a real pipeline config. Fill it in for a pipeline you own.

```bash
cat > "$WORK/pipeline-review.md" <<'EOF'
# Pipeline review: <pipeline name>

- [ ] Configuration is validated before any job starts (a linter or a dry run), and a bad file fails the whole pipeline.
- [ ] Each job starts from a clean workspace; nothing relies on files left by an earlier run.
- [ ] Every file a later job needs is a declared artifact, and a missing artifact fails the job.
- [ ] Every cache has a key that changes with its lockfile, and a cold cache still produces a correct result.
- [ ] Nothing that feeds a release comes from a cache a less trusted job can write.
- [ ] Every job has its own timeout, and the pipeline has a deadline. I know the status each one produces.
- [ ] A job that swallows an error and exits 0 is covered by a check on its output, not only its status.
- [ ] Secrets are scoped to the jobs that need them, passed by environment or file, never by argument.
- [ ] No job traces its own commands (no `set -x`) where a secret is in scope.
- [ ] A canary audit has been run on the logs and artifacts of a real run, and found nothing.
- [ ] I know what the platform's masking does not catch (encoded or split values, files, network calls).
EOF
head -n 3 "$WORK/pipeline-review.md"
```

Expected output (illustrative):

```text
# Pipeline review: <pipeline name>

- [ ] Configuration is validated before any job starts (a linter or a dry run), and a bad file fails the whole pipeline.
```

If you see something else: an empty file means the closing `EOF` was indented; paste again with `EOF` at the start of its line.

### Exercise 12: Clean up

```bash
unset CANARY
unset -f ci last_run audit_canary
case "${WORK:-}" in */minici-lab.*) [ -d "$WORK" ] && rm -rf "$WORK" ;; *) echo "WORK is not a lab path; not removing anything" >&2 ;; esac
```

The command prints nothing when it works. If you see something else: in a new shell `WORK` is empty and the guard removes nothing, so delete the directory printed in Exercise 1 by hand. The runner's own temporary directory is removed by its EXIT trap; check with `ls "${TMPDIR:-/tmp}" | grep '^minici\.'`, which should print nothing.

## Troubleshooting

- **The runner hangs after a job that finished.** A background process still holds an output stream. The runner writes to a file, so this should not happen; if you changed it to a pipe, you have rebuilt the hang from Exercise 9.
- **A job passes locally and fails with `artifact missing`.** The command exited 0 without writing the path, or wrote it somewhere else. Paths are relative to the job's workspace, not to where you ran the runner.
- **The cache never hits.** Compare the `key=` lines of two runs. If they differ, the lockfile differs, or the job name changed, since the name is part of the key.
- **`exit status: 127`.** The command is not installed in this environment. Run it by hand with `command -v`.
- **A secret appears in a log in spite of masking.** Check the value for encoding or splitting, and check whether the job wrote it to a file. Masking matches only the exact string.
- **`timeout: failed to run command` with a function name.** `timeout` runs external programs. Put the function into a script, or call `bash -c`.

## Common mistakes

- Sourcing or `eval`ing a config file. Reading it becomes running it.
- Treating exit status 0 as proof that the right thing happened. Check the declared outputs.
- A workspace shared across runs, so old files make a broken job look fine.
- A cache that a test depends on. If it fails with a cold cache, it was an artifact.
- Printing the command line before running it, or tracing with `set -x`, in a job with secrets.
- Putting a secret into an argument list because it is convenient. Use the environment or a file.
- Masking with `sed` and an unescaped secret, or masking a secret so short that the log becomes unreadable.
- Reading a masked log as proof that nothing leaked. Audit with a canary, in logs and artifacts.
- Writing an expected output that depends on timing or unseeded randomness, so readers never match it.

## Check your understanding

1. A job exits 0 but its declared artifact does not exist. What does the runner report, and why is that the right call?
2. What is the difference between exit status 124 and 137 from `timeout -k`, and which one means the process ignored TERM?
3. What is the test that separates an artifact from a cache?
4. Why is the secret passed to the job in its environment and not as an argument, and what is that not protecting against?
5. Name two things masking cannot catch.
6. Why does a job list that is `source`d cost more than the lines of parsing code it saves?

> [!question]- Answers
>
> 1. It reports `missing-artifact` and fails the job, so later stages do not run. A zero exit status says the command finished, not that it produced what the next job needs, and the failure surfaces where the cause is.
> 2. 124 means the command was stopped by the first signal, TERM, after its time. 137 means KILL arrived, which with `-k` happens when the command ignored TERM through the grace period. A 137 can also come from elsewhere, such as the kernel's memory killer.
> 3. If the next job is wrong without the files, they are an artifact. If it is only slower without them, they are a cache.
> 4. Other users can read argument lists of running processes through the process list. The environment is not visible to them in the same way, though it is visible to you and to anything the job runs. It does not protect against a job that prints the value, which is what masking and the audit are for.
> 5. Any two of: an encoded copy such as base64, a value split across lines, a value written to a file or artifact, a value sent in a network request.
> 6. Reading the file executes it, so any field, typo or expression runs code at parse time, before validation or the first job, and there is nothing to check.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/a-secret-leak-response-drill|Career 57: A leaked-secret response drill with a stub provider, a history scanner and a purge]]. Next optional lesson: [[learn/http-caching-and-cdn-basics-in-a-lab|Career 59: HTTP caching in a lab, with Cache-Control, validators, Vary and a stand-in CDN]]. Extensions worth doing: add a fail-fast flag, add a `flock` guard so two runs cannot share a cache at once (see Career 43), port the runner to Python with `subprocess.run(..., timeout=...)` and test it as in [[learn/writing-a-small-python-cli-for-ops-with-tests|Career 54]], or add a second runner mode that runs the jobs of a stage in parallel with one log per job and `wait` for each PID.

Senior reading: [[learn/reading-and-debugging-a-ci-pipeline-casebook]] for five failures built on these mechanisms, [[learn/ci-cd-concepts-and-branching|Delivery 01]] for what each stage must prove, [[learn/gitlab-ci-rules-dag-matrix-and-includes|Delivery 06]] for rules and the `needs` graph, [[learn/safe-bash-scripts|Scripting 02]] for the strict mode and traps used here, [[learn/automating-a-boring-task-safely|Career 41]] for dry runs and atomic output, [[patterns/gitlab-ci-pipeline-structure]] and [[patterns/secret-scanning-pre-commit-and-ci]] for pipeline shape and keeping secrets out of the repository, [[patterns/external-secrets-with-secret-manager]] for where secrets should live, and [[standards/ci-pipeline-standard]] and [[standards/bash-scripts]] for the house rules. Back to [[learn/index|the learning path]].

## Sources

- GNU Coreutils manual, `timeout` invocation (https://www.gnu.org/software/coreutils/manual/html_node/timeout-invocation.html): `-k`, `--foreground`, `--preserve-status` and the exit statuses; the 124 and 137 behaviour was checked locally on coreutils 9.4, and the 125 and 126 statuses were not.
- GNU Bash Reference Manual (https://www.gnu.org/software/bash/manual/bash.html): `read` and `IFS`, `PIPESTATUS`, `SECONDS`, subshells and `wait`.
- GitLab documentation, CI/CD YAML syntax reference (https://docs.gitlab.com/ci/yaml/): artifacts, cache keys and job timeouts, for comparison only; not used to state any default here.
- GitLab documentation, CI/CD variables (https://docs.gitlab.com/ci/variables/): masking and its limits, for comparison only.
- OWASP Cheat Sheet Series, Secrets Management (https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html): general guidance on scoping and handling secrets.

The sources were not re-checked on 2026-12-03, apart from the local `timeout` behaviour noted above.

## Related

- [[learn/reading-and-debugging-a-ci-pipeline-casebook]]
- [[learn/first-pipeline-gitlab-ci-and-jenkins]]
- [[learn/safe-bash-scripts]]
- [[patterns/gitlab-ci-pipeline-structure]]
