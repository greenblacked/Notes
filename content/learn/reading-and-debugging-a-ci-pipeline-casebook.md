---
title: "Career 44: A casebook of five CI pipeline failures diagnosed from YAML and logs"
description: "Diagnose five invented CI failures (cache, flaky tests, secrets in logs, stage order, memory kills) with a small local validator and expected output."
type: guide
tags:
  - learning
  - ci-cd
  - gitlab-ci
  - security
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: middle | Time: about 3 to 4 h | You need: [[learn/first-pipeline-gitlab-ci-and-jenkins|Delivery 02: Your first pipeline in GitLab CI and Jenkins]] and [[learn/gitlab-ci-rules-dag-matrix-and-includes|Delivery 06: GitLab CI rules, the needs DAG, matrix and includes]] | Lab: Lab A (see [[learn/lab-setup|Start 01: Set up your lab]]) with Python 3.11 or newer and bash; no runner, no GitLab project, no network calls

> [!info] What was run, and what was not
> The validator and the fixtures were run on 2026-12-03 with Python 3.13.18 and bash, and every output below is copied from that run with the temporary directory removed. Not checked: how GitLab itself behaves (no instance, runner or CI Lint was used, and the job logs are invented), zsh, `shellcheck`, and Python 3.11 or 3.12.

> [!warning] Fake values only
> The fixtures contain strings such as `TESTVALUE-NOT-A-SECRET`, chosen so that a secret scanner does not mistake them for real credentials. Keep it that way. Never paste a real token into a fixture to "make it realistic", and never run this validator in a way that prints a real log into a shared place.

A green pipeline tells you that every job exited with status 0. It does not tell you that the right things ran in the right order, that the build was made from the source you meant, or that nobody can read your credentials in the log. For those questions the evidence is the file and the log, and both are text you can read before and after the run. This note is about reading them, and about letting a small script do the boring part of the reading so that your attention goes to the findings.

It does not repeat the syntax lessons. [[learn/first-pipeline-gitlab-ci-and-jenkins|Delivery 02]] already covers YAML typing, tabs, `yamllint` against CI Lint and the basic cache miss, and [[learn/gitlab-ci-rules-dag-matrix-and-includes|Delivery 06]] covers how `needs` and `rules` work. [[learn/running-and-debugging-containers|Containers 02]] and [[learn/kubernetes-probes-resources-and-debugging|Kubernetes 05]] already explain exit code 137. Here those are links, not lessons. What is new is the habit of treating a pipeline as evidence, with a tool that is honest about what it cannot see.

## What you will learn

- How to read a CI file and a job log for five kinds of failure: a trust problem in a cache, a retry that hides a flaky test, a secret on its way into a log, jobs that start too early, and a job killed for memory.
- How to write a validator that reads indentation instead of full YAML, and how to say exactly what that choice costs.
- How to make a finding useful: a file, a line, a rule name, one sentence, and never the matched secret.
- How to prove a rule works by writing the failing fixture first and a fixed fixture after it.
- How to say what a static check cannot know, such as whether a variable is masked in your project.

## A release that nobody had built

The team in this story is invented, and so are its numbers, jobs and logs. They owned a service called `ledger-api` and a pipeline of about a dozen jobs that had grown by pasting. A release went out on a Thursday that contained a small helper binary nobody remembered adding, and a review the next week traced it to a build step that, instead of compiling the helper, had picked up an old copy from a directory the pipeline restored from a cache. The binary was harmless. The fact that a release job could be fed by whatever an earlier job had left in a shared cache was not.

One engineer, who had just moved over from another team, offered to read the whole pipeline once, slowly, looking for anything of the same family. She found the cache problem in an hour, and then kept finding things: a `retry` on the unit tests that had been quietly turning two failures a week into green builds, a deploy job that did not wait for the tests, a debug flag left on in a script that talked to the registry, and a build job that failed about once a day and was retried until it passed. Five findings in a file of two hundred lines is the number that made the team ask whether they would catch the sixth by reading.

### The decisions, and what each cost

| Decision                                       | The options                                                                           | What they chose and why                                                                                                                                                                                                                                                               |
| ---------------------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Build a checker or keep reading by hand        | A script of their own, an existing policy tool, or a review checklist only            | A small script plus a checklist. A policy tool was attractive but nobody had time to learn one that week, and the script could be read in ten minutes. They wrote down that this was a stop-gap, not a verdict against policy tools.                                                  |
| Parse YAML or read lines                       | A real YAML parser with node positions, or a scanner that reads indentation           | Lines. No dependency, runs on any machine with Python, but it fails on anchors, flow style and block scalars. They accepted that and wrote the limits at the top of the file. A clean run therefore never proves the file is valid YAML; CI Lint or yamllint still has to check that. |
| Which findings fail the run                    | Everything fails, or only the clear mistakes, with the rest as warnings               | Errors fail, warnings print, and a `--strict` flag promotes warnings. The team reasoned that a checker that fails on everything tends to get switched off.                                                                                                                            |
| What a finding may print                       | The matched text, or only the location and the rule                                   | Location and rule only. This one was decided after a mistake, described below.                                                                                                                                                                                                        |
| Generate fixtures or check in a corpus of YAML | Heredocs that write the broken files, or a folder of files kept next to the validator | Heredocs, so that the whole exercise is one script and the broken files are never mistaken for real pipeline files.                                                                                                                                                                   |

Two things went wrong in the validator itself, and both are worth keeping in the story. The first version of the log rule printed the line it matched, to make the finding easier to read. The validator ran as a job, so a log line carrying a credential was copied into a second log, with a second set of readers. They changed the rule to print the line number and the rule name and nothing else, and the finding is now slightly less convenient and much safer. The second mistake was a false positive: the retry rule flagged every `retry`, including the block form with a `when:` that was the fix. The fixed pipeline still produced a warning, which is how they noticed. A rule that fires on the fixed file is not finished, so each rule below has a broken fixture and a fixed one, and the exercise ends with both run.

## What the validator is, and is not

The script in Exercise 1 is about three hundred lines of standard-library Python. It splits the file into top-level keys, treats each key that is not a reserved word and does not start with a dot as a job, and reads the keys under it by indentation. It reads job logs from a directory of `<job-name>.log` files. It reports findings as `file:line: severity RULE message`, sorted by file and line, exits 0 when there is nothing that fails the run, 1 when there is an error (or a warning with `--strict`), and 2 for a usage problem, such as a missing file.

It is not GitLab. It does not resolve `include:`, `extends:`, anchors or `!reference`, so a job assembled from templates is invisible to it. It does not know your project's settings, so it cannot tell whether a variable is masked or protected. It cannot tell you whether your runner shares caches between branches. It cannot replace CI Lint, which is the authority on whether a file is a valid pipeline, and it cannot replace a secret scanner, which knows far more patterns than the three I wrote. Treat a clean run as "none of these five families were found", not as "this pipeline is safe".

| Rule       | Severity    | Looks at        | Fires when                                                                                                     |
| ---------- | ----------- | --------------- | -------------------------------------------------------------------------------------------------------------- |
| CACHE-1    | error       | CI file         | A deploy-like job shares a constant cache key with a job that runs on merge requests                           |
| LOG-CACHE  | warn        | log             | A deploy-like job's log shows a cache restore                                                                  |
| FLAKY-1    | warn        | CI file         | `retry` has no `when:`                                                                                         |
| FLAKY-2    | warn, error | CI file         | `allow_failure: true` with no quarantine note, or a note whose date has passed                                 |
| SEC-1      | error       | CI file         | `set -x`, `sh -x` or `CI_DEBUG_TRACE: true`                                                                    |
| SEC-2      | error       | CI file         | `echo` or `printf` of a secret-named variable, or a bare `env` or `printenv`                                   |
| SEC-3      | warn        | CI file         | A secret-named variable on a `curl` command line                                                               |
| SEC-4      | error       | CI file         | A secret-named variable with a literal value in the file                                                       |
| LOG-SECRET | error       | log             | A line that looks like a credential and still looks that way once `[MASKED]` values are removed                |
| ORDER-1..4 | error       | CI file         | `needs` into a later stage, an unknown `needs` target, an unknown stage, or a deploy stage before a test stage |
| ORDER-7    | warn        | CI file         | A deploy-like job with a `needs` list that names no test-stage job                                             |
| LOG-137    | error       | log             | A line saying the process ended with 137                                                                       |
| RES-1      | warn        | log and CI file | A 137 in the log of a job that has `retry`                                                                     |

"Deploy-like" means a stage whose name starts with `deploy`, `release` or `publish`, and "test-like" means one starting with `test`, `scan` or `security`. That is a convention I chose, and a team with different names edits two lines at the top. Note what the secret rules do not do: they work from variable names and shapes, not from values, because a script cannot know what a value is without reading it, and reading it is the thing you are trying to avoid.

## The five cases

Each case has the same shape: what the symptom looked like, what to read, what the validator says, the fix, and what stops it coming back.

### Case 1: a cache that crosses a trust boundary

The symptom was a release containing something nobody built. The mechanism is simple once you see it. The pipeline has one cache key, a constant string, used by a job that runs on merge requests and by the job that builds and publishes the release. A merge request from a branch that has not been reviewed can write to the cache, and the release job restores it. Whatever the branch put in the cache directory, the release job can pick up, because a cache is files in a directory and the restore does not ask who wrote them.

Read the YAML for two jobs with the same literal `key:` where one runs on `merge_request_event` and the other is in a deploy stage, and read the deploy job's log for a cache restore line. The invented log in Exercise 3 has one. The validator reports the YAML finding as an error and the log line as a warning, because a cache restore in a deploy job is not wrong by itself.

The fix has three parts, in this order. Remove the cache from the release job altogether if the release inputs can be rebuilt, because the cheapest cache to trust is the one you do not restore. Keep untrusted jobs from writing a cache that a trusted job reads, which in GitLab is what `policy: pull` is for. Then, as a partial measure, give each job a key that includes the branch name through a predefined variable; that separates caches by ref, not by trust, so it limits accidents but does not stop a hostile branch. The option of protected versus unprotected cache scoping comes last because it is unverified here. [[learn/image-build-speed-cache-mounts-and-measurement|Containers 05]] is about cache speed, and this case is about cache trust, which is a different question with a different answer.

Not verified here: whether your GitLab version or your runner already separates caches for protected and unprotected branches, and what the default scope of a cache key is. I recall that a separation exists as an option, but I did not read the current documentation, so check the cache section of the CI YAML reference before you decide how much of the fix you still need.

### Case 2: a retry that hides a flaky test

The symptom was a pipeline that was green most of the time and a test that nobody could remember failing. The log in Exercise 4 shows why: the first attempt fails on a timeout waiting for a lock, the job is retried, and the second attempt passes. The dashboard recorded one green job. The file had `retry: 2` with no condition, which means any failure is retried, including an intermittent regression: with `retry: 2` the job gets three attempts, so such a regression turns red only if it fails all three times, and otherwise it shows as green.

Retrying is the right tool for a failure that is not about your code: a runner that vanished, a network blip while fetching an image. GitLab lets you say which failures with `when:`, and I know of `script_failure` and `runner_system_failure` as values, though you should read the list for your version. A retry with no `when` is a decision that every kind of failure is noise. The second finding is the `allow_failure: true` on the integration tests, which turns a failing job into a yellow mark that people stop seeing.

The fix is a narrow retry and a quarantine with an owner and a date. A quarantine is a promise with an expiry, not a place for tests to go and be forgotten, so the validator wants a comment of the form `quarantine owner=<name> until=<date>` and turns the warning into an error when the date passes. The team argued about this. One view was that a date nobody respects is decoration, and the other that an expired date at least fails a build and starts a conversation. They kept the date, and the owner, who has to have said yes.

### Case 3: a secret on its way into a log

The symptom here is not a failure at all, which is what makes it dangerous. The pipeline works. The log, readable by everyone with access to the project and kept for as long as the retention setting says, contains a credential. The invented fixture combines four ways of getting there: a debug trace turned on with `set -x`, an `echo` of a token to see whether it was set, a password on a `curl` command line, and a token written into the `variables:` block as a literal.

The shell trace is the one people forget. With `-x` the shell prints each command after expansion, so the `echo` and the `curl` both appear with their values filled in, and no amount of care in the individual lines helps. GitLab can mask a variable's value in job logs, but masking is a convenience with limits, not a control: it needs the value to fit certain rules, I recall a single line with no spaces and a minimum length, and an output that has been modified, escaped or split is not masked. Check the variables page for the current rules before you rely on any of them. [[learn/security-basics-for-devops|Security 01]] covers the leak response, and the validator's job is only to catch the shapes that lead to one.

What the log rule can and cannot do is worth running yourself. In Exercise 5 the log has three lines that carry the fake value: the `+ echo` trace line, the echo output and the `+ curl -u` line. The validator finds only the `curl -u` line, because that has a shape it knows. It misses the echo trace and its output, because a value without a recognisable shape looks like any other text. That is the honest limit of a pattern check, and it is the argument for keeping credentials out of the job entirely, with short-lived tokens where the platform offers them (see [[learn/gcp-keyless-ci-with-workload-identity-federation|GCP 05]]) and a scanner in the pipeline ([[patterns/secret-scanning-pre-commit-and-ci]]). If a real credential reached a real log, rotate it first and read the logs afterwards.

### Case 4: jobs that start before they should

Two findings sit in one file. The stage list is `[build, deploy, test]`, so the deploy stage comes before the tests, and the jobs say so by running in that order. One job in the build stage has `needs: [lint]` where `lint` is in the test stage, which asks a job to wait for something that, by stage order, runs after it. And the deploy job lists `unit-test` in its `needs`, while the job is called `unit-tests`. The last one is the quiet one. How GitLab treats an unknown `needs` name is something CI Lint will tell you, and a pipeline with an unknown name is normally refused. A tool that reads the file earlier and in your editor's feedback loop is still faster.

The reasoning behind the rules is the DAG from [[learn/gitlab-ci-rules-dag-matrix-and-includes|Delivery 06]]: a job with `needs` starts when the listed jobs finish, whatever stage it is in, and `needs: []` starts it at once. That is a useful speed-up and also the way to let a deploy job start before any test has run. ORDER-7 exists for that: a deploy-like job with a `needs` list that names no test-stage job is not wrong, but somebody should have decided it on purpose. I treat it as a warning for the reason a reviewer would, which is that the file looks valid and the intent is unclear.

Two cautions from the research that this note does not resolve. How current GitLab versions treat a `needs` on a job in the same stage is unconfirmed, so ORDER-1 flags only later stages. A `needs` on a job that `rules` may leave out of a given pipeline is a known trap, with an `optional` keyword for it; the validator does not try to model it. Both are one lookup in the `needs` section of the CI YAML reference.

### Case 5: a job that is killed and looks flaky

The symptom was a build that failed about once a day and passed on a retry, which the team had filed under "flaky". The log in Exercise 7 shows the real thing: the bundling step prints `Killed`, and the job ends with exit code 137. That number is 128 plus 9, the signal `SIGKILL`, and the common reason for a kill that nobody sent is the memory limit of the container or the runner; [[learn/running-and-debugging-containers|Containers 02]] has the exit-code table and the caution that 137 does not prove an out-of-memory kill, and [[learn/kubernetes-probes-resources-and-debugging|Kubernetes 05]] has the Kubernetes version, including how the kernel OOM killer enforces the memory limit while the request only affects scheduling.

What this case adds is how the retry hides it. A job that is killed for memory is killed again on the retry if the input is the same, and passes only when the system happens to have more room, which looks exactly like flakiness. The validator links the two facts: a 137 in the log, which is an error on its own, and a `retry` in the file, which adds a warning that the kill will be rerun. In the invented log the retry fails the same way, which is what you should expect when the input has not changed.

The fix is to measure and then choose. Reduce what the step does at once, here an invented `BUNDLE_WORKERS` setting, or raise the limit that applies to the job, and remove the retry so the next failure is a failure. What the variable names for your executor are is something I did not check: GitLab's Kubernetes executor has settings for job pod resources, and I did not look up their names, so read the runner documentation for your executor before you copy anything. Node memory pressure and the cost of larger runners belong to [[learn/cost-awareness-for-workloads-ci-and-storage|Career 17]].

## What a static check cannot show

It cannot show runner behaviour: whether the cache really crosses branches, what your runner does when a job is killed, whether a retry is attempted on the same machine. It cannot show the real cache backend or its permissions, nor project-level settings, which hold the masking and protection flags that decide whether a variable is safe. It cannot show GitLab version differences, which for `retry`, `needs` and cache behaviour are real and move. And it cannot see anything that arrives through `include:`, `extends:` or `!reference`, which is where much of a mature pipeline lives, so run it on the merged view that CI Lint can produce if you want to check assembled jobs.

The way to hold all of that is a sentence in the validator's own header and a line in your audit notes: this checks these families, in this file, as text. The rest needs the platform.

## When I would not build this

If the team already runs `glab ci lint` in a pre-commit hook, has a policy tool that checks these properties, or builds every pipeline from a template library that cannot express them, a custom validator is ceremony and a second source of truth. Build one to learn, as here, or to cover a gap you have named. I would also not keep it past the point where it has a false-positive rate people argue about, because a checker people argue with is a checker people bypass. And I would not publish its output, or its fixtures, beside a real pipeline's logs: the fixtures are teaching material, and the findings from a real run can name jobs, files and line numbers that you would rather keep inside the project.

## Hands-on exercises

Run these in Lab A. The blocks you paste into your shell are meant to work in zsh and Bash, and they skip `set -e` and `set -u` so that a failure cannot close your shell; the saved scripts fail loudly. Nothing touches the network. All files go in a `mktemp` directory.

### Exercise 1: Create the workspace and the validator

Check the tools and make the directory. Paste the second block only if "workspace ok" was printed by the first; every file it writes goes through `${WORK:?}`, so an empty `WORK` stops the write instead of landing in your current directory. Paste the whole second block, including the line that starts with `EOF`, and keep every line at the left margin or Python will refuse to run it.

```bash
python3 --version
WORK="$(mktemp -d)" && [ -n "$WORK" ] && [ -d "$WORK" ] && cd "$WORK" && echo "workspace ok" || { echo "mktemp/cd failed; stop here" >&2; }
```

```bash
cat > "${WORK:?stop: no workspace}/cilint.py" <<'EOF'
#!/usr/bin/env python3
"""cilint.py - a small static checker for a GitLab-style .gitlab-ci.yml and job logs.

It reads indentation, not YAML. It does not resolve include:, extends:, anchors or
!reference, and it is not GitLab's schema. Standard library only, Python 3.11+.
Exit codes: 0 clean (or warnings only), 1 findings that fail the run, 2 usage error.
"""
from __future__ import annotations

import argparse
import datetime as dt
import re
import sys
from dataclasses import dataclass, field
from pathlib import Path

DEFAULT_STAGES = [".pre", "build", "test", "deploy", ".post"]
DEPLOYISH = ("deploy", "release", "publish")
TESTISH = ("test", "scan", "security")
RESERVED = {"stages", "variables", "default", "include", "workflow", "image", "cache"}
SECRET_NAME = r"[A-Z0-9_]*(?:TOKEN|PASSWORD|PASS|SECRET|KEY)[A-Z0-9_]*"
KEY_RE = re.compile(r"^(\s*)([A-Za-z0-9_.\-]+):\s*(.*)$")
QUARANTINE_RE = re.compile(r"quarantine\s+owner=(\S+)\s+until=(\d{4}-\d{2}-\d{2})")


@dataclass
class Finding:
    path: str
    line: int
    severity: str
    rule: str
    message: str


@dataclass
class Job:
    name: str
    line: int
    body: list[tuple[int, str, str]] = field(default_factory=list)  # (lineno, text, comment)

    def scalar(self, key: str) -> tuple[int, str] | None:
        for no, text, _ in self.body:
            m = KEY_RE.match(text)
            if m and m.group(2) == key and len(m.group(1)) == self.child_indent():
                return no, m.group(3).strip()
        return None

    def child_indent(self) -> int:
        for _, text, _ in self.body:
            if text.strip():
                return len(text) - len(text.lstrip())
        return 2

    def block(self, key: str) -> tuple[int, list[tuple[int, str, str]]] | None:
        ind = self.child_indent()
        for i, (no, text, _) in enumerate(self.body):
            m = KEY_RE.match(text)
            if m and m.group(2) == key and len(m.group(1)) == ind:
                out = []
                for no2, t2, c2 in self.body[i + 1:]:
                    if t2.strip() and len(t2) - len(t2.lstrip()) <= ind:
                        break
                    out.append((no2, t2, c2))
                return no, out
        return None


def split_comment(raw: str) -> tuple[str, str]:
    m = re.search(r"(^|\s)#", raw)
    return (raw[: m.start()], raw[m.start():]) if m else (raw, "")


def parse(text: str) -> tuple[list[str] | None, dict[str, Job], list[tuple[int, str, str]]]:
    lines = text.splitlines()
    top: list[tuple[str, int, list[tuple[int, str, str]]]] = []
    for no, raw in enumerate(lines, 1):
        code, comment = split_comment(raw)
        if not code.strip():
            continue
        if not code.startswith((" ", "\t")):
            m = KEY_RE.match(code)
            top.append((m.group(2) if m else code.strip(), no, []))
            top[-1][2].append((no, code, comment))
        elif top:
            top[-1][2].append((no, code, comment))
    stages = None
    jobs: dict[str, Job] = {}
    gvars: list[tuple[int, str, str]] = []
    for name, no, body in top:
        if name == "stages":
            stages = [re.sub(r"^\s*-\s*", "", t).strip() for _, t, _ in body[1:]]
            first = body[0][1].split(":", 1)[1].strip()
            if first.startswith("["):
                stages = [s.strip() for s in first.strip("[]").split(",") if s.strip()]
        elif name == "variables":
            gvars = body[1:]
        elif name not in RESERVED and not name.startswith("."):
            jobs[name] = Job(name, no, body[1:])
    return stages, jobs, gvars


def unquote(v: str) -> str:
    return v.strip().strip("'\"")


def var_findings(path, body, out):
    for no, text, _ in body:
        m = KEY_RE.match(text)
        if not m:
            continue
        name, val = m.group(2), unquote(m.group(3))
        if re.fullmatch(SECRET_NAME, name) and val and not val.startswith("$"):
            out.append(Finding(path, no, "error", "SEC-4",
                               f"variable {name} has a literal value in the file (value not shown)"))
        if name == "CI_DEBUG_TRACE" and val.lower() == "true":
            out.append(Finding(path, no, "error", "SEC-1", "CI_DEBUG_TRACE is true: the job trace can expose variables"))


def check_yaml(path: str, text: str, today: dt.date) -> list[Finding]:
    out: list[Finding] = []
    stages, jobs, gvars = parse(text)
    stage_list = stages or DEFAULT_STAGES
    idx = {s: i for i, s in enumerate(stage_list)}
    var_findings(path, gvars, out)

    def stage_of(j: Job) -> str:
        s = j.scalar("stage")
        return unquote(s[1]) if s else "test"

    # ORDER-4: a deploy-like stage listed before a test-like stage
    for d in (s for s in stage_list if s.startswith(DEPLOYISH)):
        for t in (s for s in stage_list if s.startswith(TESTISH)):
            if idx[d] < idx[t]:
                ln = next((i for i, l in enumerate(text.splitlines(), 1) if re.search(rf"\b{d}\b", l)), 1)
                out.append(Finding(path, ln, "error", "ORDER-4", f"stage '{d}' is listed before stage '{t}'"))

    cache_keys: dict[str, list[tuple[Job, int, str]]] = {}
    for j in jobs.values():
        st = stage_of(j)
        sc = j.scalar("stage")
        if st not in idx:
            out.append(Finding(path, sc[0] if sc else j.line, "error", "ORDER-3",
                               f"job '{j.name}' uses stage '{st}', which is not in stages"))
        # needs
        needs: list[tuple[int, str, bool]] = []
        ns = j.scalar("needs")
        nb = j.block("needs")
        if ns and ns[1].startswith("["):
            needs = [(ns[0], unquote(x), False) for x in ns[1].strip("[]").split(",") if x.strip()]
        elif nb:
            for no, t, _ in nb[1]:
                s = t.strip()
                if s.startswith("- "):
                    s = s[2:].strip()
                    m = re.match(r"job:\s*(\S+)", s)
                    needs.append((no, unquote(m.group(1)) if m else unquote(s), False))
                elif s.startswith("optional:") and needs and "true" in s:
                    needs[-1] = (needs[-1][0], needs[-1][1], True)
        for no, target, optional in needs:
            if target not in jobs:
                if not optional:
                    out.append(Finding(path, no, "error", "ORDER-2",
                                       f"job '{j.name}' needs '{target}', which is not defined in this file"))
                continue
            ts = stage_of(jobs[target])
            if ts in idx and st in idx and idx[ts] > idx[st]:
                out.append(Finding(path, no, "error", "ORDER-1",
                                   f"job '{j.name}' (stage {st}) needs '{target}' in a later stage ({ts})"))
        if st.startswith(DEPLOYISH) and (ns or nb):
            if not any(stage_of(jobs[t]).startswith(TESTISH) for _, t, _ in needs if t in jobs):
                out.append(Finding(path, (ns or nb)[0], "warn", "ORDER-7",
                                   f"deploy job '{j.name}' lists needs but none is a test-stage job"))
        # retry
        r = j.scalar("retry")
        rb = j.block("retry")
        if r and r[1]:
            out.append(Finding(path, r[0], "warn", "FLAKY-1",
                               f"job '{j.name}' retries on any failure (no retry:when)"))
        elif rb and not any(re.match(r"\s*when:", t) for _, t, _ in rb[1]):
            out.append(Finding(path, rb[0], "warn", "FLAKY-1",
                               f"job '{j.name}' retries on any failure (no retry:when)"))
        # allow_failure
        af = j.scalar("allow_failure")
        if af and af[1].lower() == "true":
            comment = next((c for no, _, c in j.body if no == af[0]), "")
            q = QUARANTINE_RE.search(comment)
            if not q:
                out.append(Finding(path, af[0], "warn", "FLAKY-2",
                                   f"job '{j.name}' has allow_failure: true and no 'quarantine owner= until=' note"))
            elif dt.date.fromisoformat(q.group(2)) < today:
                out.append(Finding(path, af[0], "error", "FLAKY-2",
                                   f"quarantine of '{j.name}' expired on {q.group(2)} (owner {q.group(1)})"))
        # cache
        cb = j.block("cache")
        if cb:
            key = policy = None
            for no, t, _ in cb[1]:
                m = KEY_RE.match(t)
                if m and m.group(2) == "key" and m.group(3).strip() and not m.group(3).strip().startswith("{"):
                    key = (no, unquote(m.group(3)))
                if m and m.group(2) == "policy":
                    policy = unquote(m.group(3))
            if key and "$" not in key[1]:
                cache_keys.setdefault(key[1], []).append((j, key[0], policy or "pull-push"))
        # variables and scripts
        vb = j.block("variables")
        if vb:
            var_findings(path, vb[1], out)
        for sect in ("script", "before_script", "after_script"):
            sb = j.block(sect)
            for no, t, _ in (sb[1] if sb else []):
                s = re.sub(r"^\s*-\s*", "", t).strip().strip("'\"")
                if re.search(r"\bset\s+-[a-zA-Z]*x", s) or re.search(r"\b(?:ba)?sh\s+-[a-zA-Z]*x", s):
                    out.append(Finding(path, no, "error", "SEC-1", "shell trace (-x) prints every command with its expanded values"))
                if re.search(r"\b(?:echo|printf)\b.*\$\{?" + SECRET_NAME, s) or re.fullmatch(r"(?:env|printenv)", s):
                    out.append(Finding(path, no, "error", "SEC-2", "prints a secret-named variable or the whole environment"))
                if re.search(r"curl\b.*(?:-u\s+\S*:\$\{?" + SECRET_NAME + r"|Authorization:.*\$\{?" + SECRET_NAME + ")", s):
                    out.append(Finding(path, no, "warn", "SEC-3", "secret on a command line: visible with -v, with -x, and in process listings"))
    # CACHE-1: constant key shared by a merge-request job and a deploy-like job
    for key, users in cache_keys.items():
        for dj, dno, _ in users:
            if not stage_of(dj).startswith(DEPLOYISH):
                continue
            for oj, _, pol in users:
                if oj is dj or pol == "pull":
                    continue
                if any("merge_request_event" in t for _, t, _ in oj.body):
                    out.append(Finding(path, dno, "error", "CACHE-1",
                                       f"deploy job '{dj.name}' shares constant cache key '{key}' with merge-request job '{oj.name}'"))
    return out


LOG_RULES = [
    ("LOG-137", "error", re.compile(r"(?i)exit(?:ed)?(?: with)?(?: status| code)?[: ]+137\b"),
     "process ended with 137 (SIGKILL; often the memory limit)"),
    ("LOG-SECRET", "error", re.compile(r"(?i)(?:\s-u\s+\S+:\S+|Authorization:\s*\S+\s+\S+|(?:token|password|secret)=\S+)"),
     "line looks like it carries a credential (match not shown)"),
]


def check_log(path: str, text: str, job: Job | None, stage_of_job: str) -> list[Finding]:
    out: list[Finding] = []
    for no, line in enumerate(text.splitlines(), 1):
        scan = re.sub(r"\S*\[MASKED\]\S*", "", line)
        for rule, sev, rx, msg in LOG_RULES:
            if rx.search(scan if rule == "LOG-SECRET" else line):
                out.append(Finding(path, no, sev, rule, msg))
        if stage_of_job.startswith(DEPLOYISH) and "Successfully extracted cache" in line:
            out.append(Finding(path, no, "warn", "LOG-CACHE", "a deploy-stage job restored a cache"))
        if re.search(r"exit(?:ed)?(?: with)?(?: status| code)?[: ]+137\b", line) and job is not None and (
                job.scalar("retry") or job.block("retry")):
            out.append(Finding(path, no, "warn", "RES-1", f"job '{job.name}' has retry set: a SIGKILL (137) will be rerun with the same input"))
    return out


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Static checks for a GitLab-style CI file and job logs.")
    ap.add_argument("ci_file", type=Path, help="path to the CI YAML file")
    ap.add_argument("--logs", type=Path, help="directory of <job-name>.log files")
    ap.add_argument("--today", type=dt.date.fromisoformat, default=None, help="YYYY-MM-DD, for quarantine expiry")
    ap.add_argument("--strict", action="store_true", help="warnings also fail the run")
    a = ap.parse_args(argv)
    if not a.ci_file.is_file():
        print(f"cilint: no such file: {a.ci_file}", file=sys.stderr)
        return 2
    if a.logs is not None and not a.logs.is_dir():
        print(f"cilint: not a directory: {a.logs}", file=sys.stderr)
        return 2
    today = a.today or dt.date.today()
    text = a.ci_file.read_text(encoding="utf-8")
    findings = check_yaml(str(a.ci_file), text, today)
    if a.logs:
        stages, jobs, _ = parse(text)
        for lf in sorted(a.logs.glob("*.log")):
            job = jobs.get(lf.stem)
            st = unquote(job.scalar("stage")[1]) if job and job.scalar("stage") else "test"
            findings += check_log(str(lf), lf.read_text(encoding="utf-8", errors="replace"), job, st)
    findings.sort(key=lambda f: (f.path, f.line, f.rule))
    for f in findings:
        print(f"{f.path}:{f.line}: {f.severity} {f.rule} {f.message}")
    errs = sum(f.severity == "error" for f in findings)
    warns = len(findings) - errs
    print(f"{errs} error(s), {warns} warning(s)")
    return 1 if errs or (a.strict and warns) else 0


if __name__ == "__main__":
    sys.exit(main())
EOF

python3 cilint.py --help
python3 cilint.py "$WORK/does-not-exist.yml"; echo "exit $?"
```

Expected output (the Python version will differ):

```text
Python 3.13.18
workspace ok
usage: cilint.py [-h] [--logs LOGS] [--today TODAY] [--strict] ci_file

Static checks for a GitLab-style CI file and job logs.

positional arguments:
  ci_file        path to the CI YAML file

options:
  -h, --help     show this help message and exit
  --logs LOGS    directory of <job-name>.log files
  --today TODAY  YYYY-MM-DD, for quarantine expiry
  --strict       warnings also fail the run
cilint: no such file: /tmp/tmp.XXXXXXXXXX/does-not-exist.yml
exit 2
```

If you see something else: `python3: command not found` means install Python 3 in the lab first. A `SyntaxError` near the top usually means the heredoc was pasted with indentation, so remove the file and paste again at the left margin. Python older than 3.11 is not supported by this note. The `options:` heading says `optional arguments:` on older Pythons, which is harmless.

### Exercise 2: Generate the five broken cases and their fixes

This script writes five directories, each with a `ci.yml` and a `logs/` folder, and a `fixed/` tree with the corrected files. It refuses a destination that is not empty, so it cannot overwrite anything.

```bash
cat > "${WORK:?}/make-cases.sh" <<'CASES_END'
#!/usr/bin/env bash
set -Eeuo pipefail
# make-cases.sh DEST : write five broken fixtures and their fixed versions under DEST (must be empty or new).
if [ -z "${1:-}" ]; then echo "usage: make-cases.sh DEST" >&2; exit 2; fi
DEST="$1"
if [ -e "$DEST" ] && [ -n "$(ls -A "$DEST" 2>/dev/null)" ]; then echo "make-cases: $DEST is not empty" >&2; exit 2; fi
mkdir -p "$DEST"/{1-cache,2-flaky,3-secret,4-order,5-memory}/logs "$DEST"/fixed/{1-cache,2-flaky,3-secret,4-order,5-memory}

cat > "$DEST/1-cache/ci.yml" <<'EOF'
stages: [build, test, deploy]

build-app:
  stage: build
  script:
    - make build

mr-test:
  stage: test
  cache:
    key: shared-deps
    paths:
      - .cache/
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
  script:
    - make test

deploy-prod:
  stage: deploy
  cache:
    key: shared-deps
    paths:
      - .cache/
  script:
    - make package
    - make deploy
EOF
cat > "$DEST/1-cache/logs/deploy-prod.log" <<'EOF'
Running with an invented runner
Checking cache for shared-deps...
Successfully extracted cache
$ make package
packaging tools/helper from .cache/
$ make deploy
deployed
EOF
cat > "$DEST/fixed/1-cache/ci.yml" <<'EOF'
stages: [build, test, deploy]

build-app:
  stage: build
  script:
    - make build

mr-test:
  stage: test
  cache:
    key: deps-$CI_COMMIT_REF_SLUG
    paths:
      - .cache/
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
  script:
    - make test

deploy-prod:
  stage: deploy
  script:
    - make package
    - make deploy
EOF

cat > "$DEST/2-flaky/ci.yml" <<'EOF'
stages: [test]

unit-tests:
  stage: test
  retry: 2
  script:
    - make test-unit

integration-tests:
  stage: test
  allow_failure: true
  script:
    - make test-integration
EOF
cat > "$DEST/2-flaky/logs/unit-tests.log" <<'EOF'
$ make test-unit
FAILED tests/test_ledger.py::test_close_period - timeout waiting for lock
1 failed, 212 passed
ERROR: Job failed: exit code 1
Retrying job (attempt 2 of 3)
$ make test-unit
213 passed
Job succeeded
EOF
cat > "$DEST/fixed/2-flaky/ci.yml" <<'EOF'
stages: [test]

unit-tests:
  stage: test
  retry:
    max: 2
    when: runner_system_failure
  script:
    - make test-unit

integration-tests:
  stage: test
  allow_failure: true # quarantine owner=nadia until=2026-12-20
  script:
    - make test-integration
EOF

cat > "$DEST/3-secret/ci.yml" <<'EOF'
stages: [deploy]

variables:
  REGISTRY_TOKEN: "TESTVALUE-NOT-A-SECRET"

push-notes:
  stage: deploy
  script:
    - set -x
    - echo "using $REGISTRY_TOKEN"
    - curl -u deploy:$REGISTRY_PASSWORD https://registry.example.invalid/upload
EOF
cat > "$DEST/3-secret/logs/push-notes.log" <<'EOF'
$ set -x
$ echo "using $REGISTRY_TOKEN"
+ echo 'using TESTVALUE-NOT-A-SECRET'
using TESTVALUE-NOT-A-SECRET
+ curl -u deploy:TESTVALUE-ALSO-NOT-A-SECRET https://registry.example.invalid/upload
uploaded
EOF
cat > "$DEST/fixed/3-secret/ci.yml" <<'EOF'
stages: [deploy]

push-notes:
  stage: deploy
  script:
    - 'if [ -n "${REGISTRY_TOKEN:-}" ]; then echo "token is set"; else echo "token is not set"; fi'
    - curl --netrc-file "$NETRC_FILE" https://registry.example.invalid/upload
EOF

cat > "$DEST/4-order/ci.yml" <<'EOF'
stages: [build, deploy, test]

build-app:
  stage: build
  needs: [lint]
  script:
    - make build

lint:
  stage: test
  script:
    - make lint

unit-tests:
  stage: test
  script:
    - make test-unit

deploy-prod:
  stage: deploy
  needs: [build-app, unit-test]
  script:
    - make deploy
EOF
cat > "$DEST/fixed/4-order/ci.yml" <<'EOF'
stages: [build, test, deploy]

build-app:
  stage: build
  script:
    - make build

lint:
  stage: test
  needs: []
  script:
    - make lint

unit-tests:
  stage: test
  needs: [build-app]
  script:
    - make test-unit

deploy-prod:
  stage: deploy
  needs: [build-app, unit-tests]
  script:
    - make deploy
EOF

cat > "$DEST/5-memory/ci.yml" <<'EOF'
stages: [build]

build-image:
  stage: build
  retry: 2
  script:
    - make bundle
EOF
cat > "$DEST/5-memory/logs/build-image.log" <<'EOF'
$ make bundle
bundling 4096 modules
Killed
ERROR: Job failed: exit code 137
Retrying job (attempt 2 of 3)
$ make bundle
bundling 4096 modules
Killed
ERROR: Job failed: exit code 137
EOF
cat > "$DEST/fixed/5-memory/ci.yml" <<'EOF'
stages: [build]

build-image:
  stage: build
  variables:
    BUNDLE_WORKERS: "2"
  script:
    - make bundle
EOF
echo "wrote cases under $DEST"
CASES_END

bash "${WORK:?}/make-cases.sh" "${WORK:?}/cases"
ls cases cases/fixed
```

Expected output:

```text
wrote cases under cases
cases:
1-cache
2-flaky
3-secret
4-order
5-memory
fixed

cases/fixed:
1-cache
2-flaky
3-secret
4-order
5-memory
```

If you see something else: `is not empty` means `cases` already exists, so use a new name or a new `WORK`. Everything in these files is invented, and the URLs use the reserved `.invalid` domain so they cannot resolve to a real host.

### Exercise 3: Case 1, the shared cache

Read the file and the log before you run the validator, and write down what you expect it to say.

```bash
cat cases/1-cache/logs/deploy-prod.log
python3 cilint.py --logs cases/1-cache/logs cases/1-cache/ci.yml; echo "exit $?"
```

Expected output:

```text
Running with an invented runner
Checking cache for shared-deps...
Successfully extracted cache
$ make package
packaging tools/helper from .cache/
$ make deploy
deployed
cases/1-cache/ci.yml:22: error CACHE-1 deploy job 'deploy-prod' shares constant cache key 'shared-deps' with merge-request job 'mr-test'
cases/1-cache/logs/deploy-prod.log:3: warn LOG-CACHE a deploy-stage job restored a cache
1 error(s), 1 warning(s)
exit 1
```

Line 22 is the `key:` line of the deploy job. The fix in `cases/fixed/1-cache` gives the merge-request job a key built from the branch and removes the cache from the release job. Run it without the old log, because that log describes the old run:

```bash
python3 cilint.py cases/fixed/1-cache/ci.yml; echo "exit $?"
```

Expected: `0 error(s), 0 warning(s)` and `exit 0`. If you see something else: running the fixed file with `--logs cases/1-cache/logs` still prints the `LOG-CACHE` warning, which is correct, because the old log is still the old evidence. Try changing the fixed key back to a constant and watch CACHE-1 return, to see that the rule is the key and not the file name.

### Exercise 4: Case 2, retry and allow_failure

```bash
python3 cilint.py --today 2026-12-03 cases/2-flaky/ci.yml; echo "exit $?"
python3 cilint.py --strict --today 2026-12-03 cases/2-flaky/ci.yml > /dev/null; echo "strict exit $?"
```

Expected output:

```text
cases/2-flaky/ci.yml:5: warn FLAKY-1 job 'unit-tests' retries on any failure (no retry:when)
cases/2-flaky/ci.yml:11: warn FLAKY-2 job 'integration-tests' has allow_failure: true and no 'quarantine owner= until=' note
0 error(s), 2 warning(s)
exit 0
strict exit 1
```

Now the fix, and then the clock moving past the quarantine date. `--today` is there so the result does not depend on the day you run this:

```bash
python3 cilint.py --today 2026-12-03 cases/fixed/2-flaky/ci.yml; echo "exit $?"
python3 cilint.py --today 2027-01-05 cases/fixed/2-flaky/ci.yml; echo "exit $?"
```

Expected output:

```text
0 error(s), 0 warning(s)
exit 0
cases/fixed/2-flaky/ci.yml:13: error FLAKY-2 quarantine of 'integration-tests' expired on 2026-12-20 (owner nadia)
1 error(s), 0 warning(s)
exit 1
```

If you see something else: if the fixed file warns about FLAKY-1, the block form of `retry` was not read, so check that `when:` is indented under `retry:`. That was the false positive in the story. The owner `nadia` is an invented name in a fixture.

### Exercise 5: Case 3, secrets, and a limit you should see for yourself

```bash
python3 cilint.py --logs cases/3-secret/logs cases/3-secret/ci.yml; echo "exit $?"
grep -c 'TESTVALUE' cases/3-secret/logs/push-notes.log
```

Expected output:

```text
cases/3-secret/ci.yml:4: error SEC-4 variable REGISTRY_TOKEN has a literal value in the file (value not shown)
cases/3-secret/ci.yml:9: error SEC-1 shell trace (-x) prints every command with its expanded values
cases/3-secret/ci.yml:10: error SEC-2 prints a secret-named variable or the whole environment
cases/3-secret/ci.yml:11: warn SEC-3 secret on a command line: visible with -v, with -x, and in process listings
cases/3-secret/logs/push-notes.log:5: error LOG-SECRET line looks like it carries a credential (match not shown)
4 error(s), 1 warning(s)
exit 1
3
```

Four findings come from the YAML, one from the log, and none prints a value. Then compare: the log has three lines containing the fake value, and the validator flagged one of them. The other two are `echo` lines whose text looks like prose. Write one sentence on why a pattern rule cannot find them, and one on what you would do instead. The fixed file removes the trace, prints only whether the token is set, and reads credentials from a file the job is given:

```bash
python3 cilint.py --strict cases/fixed/3-secret/ci.yml; echo "exit $?"
```

Expected: `0 error(s), 0 warning(s)` and `exit 0`. If you see something else: `grep -c` printing a different count means you edited the log. Do not add anything that resembles a real token prefix to make the rule fire; the existing fixtures are enough.

### Exercise 6: Case 4, order and needs

```bash
python3 cilint.py cases/4-order/ci.yml; echo "exit $?"
```

Expected output:

```text
cases/4-order/ci.yml:1: error ORDER-4 stage 'deploy' is listed before stage 'test'
cases/4-order/ci.yml:5: error ORDER-1 job 'build-app' (stage build) needs 'lint' in a later stage (test)
cases/4-order/ci.yml:21: error ORDER-2 job 'deploy-prod' needs 'unit-test', which is not defined in this file
cases/4-order/ci.yml:21: warn ORDER-7 deploy job 'deploy-prod' lists needs but none is a test-stage job
3 error(s), 1 warning(s)
exit 1
```

Notice that one typo, `unit-test` for `unit-tests`, produces two findings, one because the name does not exist and one because, with the name unresolved, the deploy job waits for no test at all. Fixing the name removes both. Then run `cases/fixed/4-order/ci.yml` and expect `0 error(s), 0 warning(s)`. In the fixed file, `lint` has `needs: []` so it starts at once, and `unit-tests` needs only `build-app`. Decide for yourself whether you would also have the deploy job wait for `lint`, and write the reason in one line.

If you see something else: if ORDER-4 reports line 1, that is the `stages:` line, because the stage name appears on it. A file with the stages on separate lines would report the list item instead.

### Exercise 7: Case 5, the kill that looks flaky

```bash
cat cases/5-memory/logs/build-image.log
python3 cilint.py --logs cases/5-memory/logs cases/5-memory/ci.yml; echo "exit $?"
```

Expected output:

```text
$ make bundle
bundling 4096 modules
Killed
ERROR: Job failed: exit code 137
Retrying job (attempt 2 of 3)
$ make bundle
bundling 4096 modules
Killed
ERROR: Job failed: exit code 137
cases/5-memory/ci.yml:5: warn FLAKY-1 job 'build-image' retries on any failure (no retry:when)
cases/5-memory/logs/build-image.log:4: error LOG-137 process ended with 137 (SIGKILL; often the memory limit)
cases/5-memory/logs/build-image.log:4: warn RES-1 job 'build-image' has retry set: a SIGKILL (137) will be rerun with the same input
cases/5-memory/logs/build-image.log:9: error LOG-137 process ended with 137 (SIGKILL; often the memory limit)
cases/5-memory/logs/build-image.log:9: warn RES-1 job 'build-image' has retry set: a SIGKILL (137) will be rerun with the same input
2 error(s), 3 warning(s)
exit 1
```

The validator says "often" because 137 is a signal, not a diagnosis. In a real job you would confirm against what the runner or the node recorded, with the commands in the containers and Kubernetes lessons linked above, before you raise anything. Then run the fixed file with `--strict` and expect a clean exit; the fix removes the retry and lowers the invented worker count. If you see something else: a `LOG-137` on a log that contains the digits 137 only inside another number means the rule is too loose for your logs, which is a good moment to tighten the regular expression and write a fixture for the false positive.

### Exercise 8: The parser trap (optional, needs PyYAML)

This is why the validator reads lines. PyYAML implements YAML 1.1, where several bare words are booleans. If it is not installed, skip the exercise; do not install anything for it on a shared machine.

```bash
python3 -c "import yaml; print(yaml.__version__)" 2>/dev/null || echo "PyYAML not installed; skip"
python3 - <<'EOF'
try:
    import yaml
except ImportError:
    raise SystemExit("skipped")
print(yaml.safe_load("on:\n  push: {}\nenabled: yes\nstage: test\n"))
print(yaml.safe_load('"on":\n  push: {}\n'))
EOF
```

Expected output (the version may differ):

```text
6.0.3
{True: {'push': {}}, 'enabled': True, 'stage': 'test'}
{'on': {'push': {}}}
```

The key `on` became `True`, and `yes` became a boolean. Some workflow formats use `on:` as a key, so a checker built on this parser has to quote it or special-case it, and the boolean trap also bites values such as `yes` and `no`. Whether the YAML that GitLab itself uses has the same trap in every place is not something I checked. The point for this note is the trade-off: a line scanner never meets the trap and meets other limits instead, with anchors and block scalars, and a real parser is the better choice when you outgrow it, pinned to a version you have read the release notes for.

### Exercise 9: Add a rule, red first

Write the failing fixture, show that the validator misses it, then add the rule. The new rule flags an image with the moving tag `:latest`.

```bash
mkdir "${WORK:?}/cases/6-image"
cat > "${WORK:?}/cases/6-image/ci.yml" <<'EOF'
stages: [build]

build-app:
  stage: build
  image: alpine:latest
  script:
    - make build
EOF
python3 cilint.py cases/6-image/ci.yml; echo "exit $?"

python3 - "${WORK:?}/cilint.py" <<'EOF'
import sys
p = sys.argv[1]
s = open(p).read()
anchor = "    var_findings(path, gvars, out)\n"
rule = (
    "    for no, line in enumerate(text.splitlines(), 1):\n"
    "        if re.match(r\"\\s*image:\\s*\\S+:latest\\b\", line):\n"
    "            out.append(Finding(path, no, \"warn\", \"IMG-1\", \"image uses the moving tag :latest\"))\n"
)
assert s.count(anchor) == 1, "anchor not found exactly once"
open(p, "w").write(s.replace(anchor, anchor + rule, 1))
EOF
python3 cilint.py cases/6-image/ci.yml; echo "exit $?"
```

Expected output:

```text
0 error(s), 0 warning(s)
exit 0
cases/6-image/ci.yml:5: warn IMG-1 image uses the moving tag :latest
0 error(s), 1 warning(s)
exit 0
```

The first run is clean, which is the red state: the fixture is broken and the validator says nothing. After the patch the finding appears. If you see something else: `anchor not found exactly once` means you edited `cilint.py` since Exercise 1. Pinning an image by digest is the real fix and is covered in [[learn/supply-chain-sboms-signing-and-verification|Security 02]]; the rule only flags the tag. Now add the opposite fixture, `image: alpine:3.20`, and confirm the rule stays quiet, because a rule that fires on the fixed file is not finished.

### Exercise 10: Run the fixed set, then write the audit checklist

First check that every fixed file is clean, under `--strict`, with no old logs:

```bash
for d in 1-cache 2-flaky 3-secret 4-order 5-memory; do
  python3 cilint.py --strict --today 2026-12-03 "cases/fixed/$d/ci.yml" > /dev/null
  echo "$d exit $?"
done
```

Expected output:

```text
1-cache exit 0
2-flaky exit 0
3-secret exit 0
4-order exit 0
5-memory exit 0
```

Then write the checklist you would attach to a pipeline review. It is a template: fill it in from your own pipeline.

```bash
cat > "${WORK:?}/audit-checklist.md" <<'EOF'
# Pipeline audit: <project>

- [ ] Every cache key that a release job restores is separate from keys that merge-request jobs write.
- [ ] Every retry names the failures it covers. Nothing retries an out-of-memory kill.
- [ ] Every allow_failure has an owner and a date, and none has expired.
- [ ] No shell trace, no echo of a secret-named variable, no literal secret in variables.
- [ ] Credentials are short-lived or read from a protected file, not passed on command lines.
- [ ] Deploy jobs wait for the tests on purpose, and the stage order matches the intent.
- [ ] The validator was run on this file and on the logs of the last failed jobs.
- [ ] What the validator cannot see (includes, project settings, runner behaviour) was checked another way, and by whom.
EOF
head -n 3 audit-checklist.md
```

Expected output:

```text
# Pipeline audit: <project>

- [ ] Every cache key that a release job restores is separate from keys that merge-request jobs write.
```

Clean up, removing only the directory this lesson made:

```bash
cd "$HOME" || echo "cd failed" >&2
case "${WORK:-}" in */tmp.*) [ -d "$WORK" ] && rm -rf -- "${WORK:?}" ;; *) echo "WORK is not a mktemp path; not removing anything" >&2 ;; esac
unset WORK
```

If you see something else: in a new shell `WORK` is empty and the guard removes nothing, so delete the directory from Exercise 1 by hand.

## Common mistakes

- Repeating `yamllint` and CI Lint. They answer whether the file is valid, and this note's findings are about what a valid file does.
- Trusting a pattern to prove masking. A pattern sees text, and masking is a project and runner behaviour.
- Printing the matched line in a finding. The validator's own log becomes a second copy of the secret.
- Writing fixtures with secret-shaped values that make scanners fire on your repository. Use obviously fake strings.
- Retrying an out-of-memory kill, and then calling the result flaky.
- Treating a warning as a verdict, or switching the validator off because it warns. Decide which rules fail the run and write the reason down.
- Claiming a rule catches something you have not run it against. A rule has a broken fixture and a fixed one, or it is a hope.
- Assuming the validator saw jobs that arrive through `include:` or `extends:`.

## Check your understanding

1. A constant cache key is shared by a merge-request job and a release job. What is the trust problem, and name two parts of the fix?
2. Why is `retry: 2` with no `when` a problem, and what is the difference between retrying and quarantining?
3. Why can a shell trace leak a credential even if no line of the script prints it, and why does a pattern rule on the log miss some leaks?
4. A deploy job lists `needs: [build-app, unit-test]` and the test job is called `unit-tests`. What does the validator report, and what does the typo do to the pipeline's intent?
5. What does exit code 137 mean, why is it not proof of a memory problem, and why does a retry make it look like flakiness?
6. Name three things this validator cannot see and one way to cover each.

> [!question]- Answers
>
> 1. Code from an unreviewed branch can write to the cache and the release job restores it, so release inputs depend on untrusted output. Two of: a key that includes the branch or another trust separator, `policy: pull` for untrusted jobs, and no cache at all in the release job.
> 2. It treats every kind of failure as noise, so with `retry: 2` the job gets three attempts, so an intermittent regression turns red only if it fails all three times, and otherwise it shows as green, and a flaky test never gets fixed. Retrying reruns a failure you believe is not about the code, with a named condition. Quarantine moves a known-bad test out of the gate with an owner and a date.
> 3. With `-x` the shell prints each command after expansion, so a value used anywhere appears in the log. A pattern rule recognises shapes such as `-u user:value` or an `Authorization` header, and a value inside a sentence has no shape.
> 4. An unknown-target error on the `needs` line, and a warning that no test job is in the list. The deploy job no longer waits for the tests, which is not what anyone meant.
> 5. The process ended with `SIGKILL` (128 plus 9). The cause can be the memory limit but also a manual kill or a timeout stop, so confirm with the runner or node record. A rerun with the same input is killed again or passes by chance when the machine has room, which looks like flakiness.
> 6. Any three of: jobs assembled by `include:` or `extends:` (run on the merged view or in CI Lint), project masking and protection settings (read them in the project settings), runner and cache backend behaviour (test on the real runner), GitLab version differences (read the docs for your version), and values without a recognisable shape (use a scanner).

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/cron-and-systemd-timers-failure-casebook|Career 43: A casebook of cron and systemd timer failures]]. Next optional lesson: [[learn/making-an-slo-report-from-raw-request-logs|Career 45: From raw request logs to an SLO report with the Python standard library]].

Senior reading: [[learn/gitlab-ci-rules-dag-matrix-and-includes|Delivery 06]] for `needs`, `rules` and pinning includes, [[learn/ci-cd-concepts-and-branching|Delivery 01]] for what a pipeline must prove, [[learn/security-basics-for-devops|Security 01]] for the CI supply chain and the leak response, [[learn/troubleshooting-method]] and [[learn/case-file-debugging-a-production-style-failure|Career 18: Debugging a production-style failure as a case file]] for the method behind the cases, [[learn/reading-a-terraform-plan-like-a-reviewer|Career 29: Reading a Terraform plan like a reviewer]] for the same habit of reading generated output before it runs, and [[learn/learning-from-public-incident-reports|Career 11: Learning from public incident reports]] for real CI incidents to read, which this note does not cite. Back to [[learn/index|the learning path]].

## Sources

- GitLab documentation, CI/CD YAML syntax reference (https://docs.gitlab.com/ci/yaml/): `cache` and `cache:policy`, `needs`, `retry` and `retry:when`, `allow_failure`, and the job-level syntax this lesson uses. The executor resource settings mentioned in the memory case are documented in the GitLab Runner executor documentation, which I did not re-check; read it for your executor before copying any setting.
- GitLab documentation, CI/CD variables (https://docs.gitlab.com/ci/variables/): masked and protected variables, and the masking requirements.
- GitLab documentation, pipelines and stages (https://docs.gitlab.com/ci/pipelines/): stage order and the DAG.
- Kubernetes documentation, managing resources for containers (https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/) and node-pressure eviction: how limits are enforced.
- YAML 1.1 specification (https://yaml.org/spec/1.1/) and the PyYAML documentation: the boolean words.

The GitLab behaviours above were not checked against these pages, so confirm each against the version you run.

## Related

- [[learn/first-pipeline-gitlab-ci-and-jenkins]]
- [[learn/gitlab-ci-rules-dag-matrix-and-includes]]
- [[learn/security-basics-for-devops]]
- [[learn/running-and-debugging-containers]]
