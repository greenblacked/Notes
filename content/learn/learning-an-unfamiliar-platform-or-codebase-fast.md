---
title: "Career 26: Learning an unfamiliar platform or codebase fast"
description: "Get productive in an unfamiliar infra codebase in two weeks: map it, trace one request, read history, ship one small safe change and keep a questions log."
type: guide
tags:
  - learning
  - career
  - kubernetes
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: junior-middle | Time: about 3 h, then two weeks of the method on a real codebase | You need: [[learn/first-90-days-in-a-new-devops-job|Career 15: Your first 90 days in a new DevOps job]], [[learn/git-mental-model-and-daily-workflow|Git 01: The Git mental model and a daily workflow]] and [[learn/troubleshooting-method|Incidents 01: A troubleshooting method]] | Lab: Lab A (a Linux or macOS shell with `git`, `python3` and `curl`); Lab B (the kind cluster) is used only for one optional read-only `kubectl get` in the tracing section

> [!info] What was run, and what only read
> The fixture script and every exercise command below were run once, in order, in a Linux sandbox with `git` 2.43.0, Python 3.13 and `bash`, using the `grep` fallback and again with `rg`. The outputs shown are from that run, trimmed. They were not run under `zsh` or on macOS, so a `zsh` quirk may still be waiting for you; the scripts avoid the usual ones (no word splitting of an unquoted variable, no variable called `status` or `path`). Commit hashes are fixed by the fixed dates and identities, but treat them as illustrative and compare subjects. The git manual pages and the Helm page in Sources were not re-read or re-checked for this page. Not verified: how `--ignore-revs-file` behaves in a Git older than 2.43.0, whether your host's blame view honours the ignore file, and anything about a real public repository (the optional public-repository section names none on purpose).

> [!warning] Read-only first
> Everything in this lesson is a read or happens in a throwaway directory. When you apply the method at work, use read-only access to anything shared, and do not run a cloned repository's scripts, Makefile or hooks "to see what happens". Reading and running somebody else's code are different acts.

A codebase you did not write is a pile of facts with no order. Documentation helps, and goes stale. The people who know it are busy. What you can always do is run things and read the history, and the method here is about doing those two in a sequence that gets you to a small, correct contribution in about two weeks. It is not a speed-reading trick. It is a way to stop reading too early in the wrong places.

The team in this lesson is invented, and so is its service. A platform team runs `shelf-api`, a small read-mostly service that looks items up and caches the answer. A new joiner started on a Monday, with access sorted by Wednesday and a buddy who answered in bursts (the people side of that is in [[learn/first-90-days-in-a-new-devops-job|Career 15]]). For nine working days the new joiner read. The Helm chart came first, then the values files, then the service code from the top of the main package downwards, and a notebook filled with names. On day ten there was a ticket: item updates took too long to show up. The cache time to live was 30 seconds in the code, which seemed far too long for an update to wait, so the new joiner changed the default to 10, opened a pull request and got an approval within the hour.

Nothing changed in production. The reporter came back three days later saying updates still took five minutes. Production did not run the code default at all: a values file for production set the TTL to 300, and that value had sat in the repository since February, with a commit message explaining it. The setting was there to keep the service under the rate limit of the upstream it caches. Had the override not existed, the "fix" would have pushed the service into that limit at peak. The change was harmless by luck.

Nobody did anything unreasonable. Nine days of reading produced a notebook of facts and no way to tell which of them decided what the service did. The second attempt, which this lesson follows, was built around one rule: nothing counts as understood until it ran, and nothing is a question until you have said what you tried. After the story you build a small repository with the same shape and repeat the method on it.

## What you will learn

- How to build a dated map of an unfamiliar codebase in about a day, and how to know it is finished enough to stop.
- How to trace one read-only request through code and configuration, and why the configuration usually decides the path.
- How to read history for the reason behind a line: `-S`, `-L`, `blame` with an ignore list, `--first-parent` and `--follow`.
- How to choose a first change that is safe to be wrong about, and keep it off the deploy path.
- How to keep a questions log that records what you tried, so it saves your buddy's time and does not turn into a diary.
- How to run the whole sequence against a local fixture and see the real output.

## The two weeks, with gates

The easy shape is a calendar: map in week one, change in week two. The shape the team used instead has the same days and a check at the end of each phase. A phase ends when its exit check passes, not when its dates run out, and the dates are a guide to how long each should take.

| Days     | Phase                  | Exit check                                                                                                       |
| -------- | ---------------------- | ---------------------------------------------------------------------------------------------------------------- |
| 1 to 2   | Map from the outside   | A file lists entry points, the build and deploy path, and where config comes from, each with evidence and a date |
| 3 to 5   | Trace one request      | One read-only request, run for real, with a table of hops and proof that each one ran                            |
| 6 to 8   | Read history           | The reason behind two decisions, each with a commit you can name                                                 |
| 9 to 11  | One small, safe change | A merged change that is not on the deploy path and can be reverted by one commit                                 |
| 12 to 14 | Close and hand over    | Every question in the log is answered, fixed in a doc or marked open on purpose; someone else has used your map  |

A calendar plan was the first draft, and it broke on day three. The map took an extra half day because the repository had two ways to deploy, and the calendar had nowhere to put that. Under the gated version the half day came out of the history phase, which was allowed to shrink, and the trace phase did not start until the map passed its check. The trade-off is that gates need an honest person judging them; a gate you pass by squinting is a calendar with extra steps. Say the check out loud to your buddy. "My map lists three entry points, each with a file and line" is a statement they can argue with.

## The map: three layers, each with evidence

A map is a short file, not a diagram. It answers three questions and records how you know.

1. **Entry points.** What starts a request or a job: an HTTP route, a message consumer, a cron entry, a CI trigger. Search for the framework's markers (`main`, route decorators, `serve_forever`, `kind: CronJob`) and record `file:line`.
2. **Build and deploy path.** How source becomes something running: the CI file, the image build, the chart or manifest directory, and who or what applies it. You are not yet changing any of it; you are writing down the route a change will have to take.
3. **Config and state.** Where values come from and in what order they win: code defaults, files, environment variables, ConfigMaps, Helm values, feature flags, secrets managers, and whatever the service keeps on disk or in a database.

Each line gets evidence (a path and line, or the command that printed it) and a date. The date matters more than it looks, because a map that says "prod uses file X" is a claim about a moment. Next month the file may have moved, and a dated line tells the next reader how much to trust it. [[learn/first-90-days-in-a-new-devops-job|Career 15]] has you keep a system map of the estate and a glossary; this one is narrower. It maps one codebase and lives next to your notes on it, in a file with a different name, so the two do not collide.

Cap the effort at about a day. People who keep going until the map "feels complete" are usually avoiding the next phase, because running something is more exposing than reading. A map is finished enough when it lists where to start the trace and where config could change the answer.

## Tracing one request

Pick the cheapest read-only request that touches configuration. That second condition is the one people miss. A health endpoint is cheap and read-only and tells you almost nothing, because it usually returns before it consults any setting. The item lookup in the story was the better choice: it reads the store, applies the TTL and logs. Avoid anything that writes, anything that calls a paid or rate-limited upstream in a loop, and anything that needs production credentials.

Run the request and keep a table, one row per hop: the file and line, what happens there, and the proof that it ran. Proof can be a log line, a response header, a breakpoint hit or a line in `curl -v` output. A hop you inferred from reading the code goes in the table marked "read, not seen", and it is the first suspect when the trace surprises you.

The hard part is indirection. The code says `ttl_for(cfg, "item")`, and the value inside `cfg` came from somewhere you cannot see by reading that function. In a real platform it might be a default in code, a Helm values file, a per-environment override, a ConfigMap mounted as a file, an environment variable set in the pipeline or a feature flag read at request time. Read the rendered result as well as the sources: `helm template` with the production values file prints what would be applied, with no cluster involved, and a read-only `kubectl --context kind-lab get configmap <name> -o yaml` shows what a cluster actually holds (Lab B, and the context name is the lab's; at work use the read-only context you were given). For how to find the docs and schema for the version you run, see [[learn/reading-official-docs-release-notes-and-source|Career 03: Reading official docs, release notes and source]]. For the concept of following a request by ID through logs and spans, see [[learn/observability-signals-and-dashboards|Observability 01]] and [[learn/searching-logs|Searching logs]]; here you follow it through source.

Run the code locally if you can do it without touching shared systems, and read statically first. The static pass tells you where to put the log line or breakpoint, and the run tells you which of your beliefs was wrong. If the service cannot run locally without a database nobody gave you, read and write down the exact blocker as a question.

## Reading history for the why

Code says what happens. History is where the reason lives, and often the only place. The commands, all from the `git log` and `git blame` manual pages, answer different questions:

- `git log -S'<string>'` lists commits where the number of occurrences of the string changed, so it finds when a value was added or removed.
- `git log -G'<regex>'` lists commits whose diff has a changed line matching the pattern, which also catches edits that leave the count the same.
- `git log -L :<function>:<file>` follows one function through its edits, including a formatting commit.
- `git blame -w -C` ignores whitespace changes and detects lines moved or copied from other files changed in the same commit (repeat `-C` to search further). `git blame --ignore-revs-file <file>` skips commits you list, such as a mass reformat. Check the blame page for your Git version; the lab uses 2.43.0. The conventional file name is `.git-blame-ignore-revs`, and some hosts read it in their own blame view; check whether yours does.
- `git log --follow -- <path>` follows one file across a rename, and only one path at a time.
- `git log --first-parent` follows the mainline through merge commits and hides the branch commits inside them.

Two cautions. The author column shows who made a commit, which is a label; it does not say who owns the code now or who understands it. [[learn/git-mental-model-and-daily-workflow|Git 01]] makes the same point about names. And how your team merges changes what history can tell you. With squash merges, blame and bisect see one big commit per pull request, so the reason is in the pull request description, not in a commit body; [[learn/pull-requests-and-code-review|Git 03]] covers that trade-off. When a bug appears in an area you are learning, `git bisect run` from [[learn/troubleshooting-method|Incidents 01]] finds the commit, and this section's commands tell you what the commit was for.

### Read or ask

History answers "why is it like this". It does not answer "what is it supposed to do next" or "who decides", and some history is plain missing. A rule of thumb the team settled on, a suggestion and not a standard: spend a block you set in advance, say 30 minutes, on one question with the commands above; if the commit message or pull request does not say, ask. The log in the next section is what makes the ask cheap: it carries the evidence, so the answer can be short. The trade-off runs the other way too: asking too early trains you to skip the reading that makes the answer stick.

## Choosing a first small change

The aim of the first change is to learn the route a change takes, not to fix something important. The candidates, in the order the team ranked them:

1. A documentation line that was wrong, which you discovered while tracing.
2. A test or a log message, which touches code and CI and nothing that runs differently in production.
3. A lint or formatting fix a linter already reports.

What the team ruled out was anything on the deploy path (pipeline files, chart templates, release scripts) and anything that changes a value read at runtime. The test is simple: if the change is wrong, can it be reverted by one commit with no one noticing in the meantime? If not, it is not the first change. The rollback thinking for a change that does touch production is in [[learn/writing-a-safe-change-plan|Career 09: Writing a safe change plan]]; this first change is explicitly not one.

## The questions log

One file, one entry per question, with a service column if you cover more than one. The shape matters because the log has two readers: your buddy, who gets the open entries in a batch, and you in a month, who wants to know what you already tried.

```text
## 2026-12-03 | shelf-api | Why does prod use a TTL of 300 and not 30?
tried: rg CACHE_TTL; git log -S'CACHE_TTL=300'; read deploy/prod.env
answer: upstream rate limit; see the commit body of the change that added prod.env
source: commit 1f0e2c7
status: answered
```

The fields are date, service, question, what you tried (commands and files), answer, source link and a status of answered, doc fixed or open. "Doc fixed" is the best outcome, because the next joiner does not have to ask. The common failure is the log becoming a diary, with paragraphs of impressions and no statuses. Keep an entry to the five lines above, and review the open ones weekly. When the question is going to your buddy, the evidence-first wording is in [[learn/asking-for-help-and-contributing-to-communities|Career 06]]; the log is where that evidence comes from.

## The second attempt, phase by phase

The figures in this account are the story's own, not measurements.

### Days 1 to 2: a map that had to say how it knew

The new joiner started the map with the Helm chart again, out of habit, and the buddy's one comment on day one was a question: "How do you know prod uses that values file?" The honest answer was that the chart said so and nothing had confirmed it. From then on every line carried a file and line or a command, and a date. The map found two entry points the first attempt had never noticed, a health route and an item route, and an unused third one nobody could account for, which went into the log as an open question. The map was declared done at the end of day two, which was half a day late because the repository had a second, older deploy script.

### Days 3 to 5: the cheapest request, and the surprise

The first choice was the health route, because it was the safest. It returned `ok` and touched no setting, so the trace was one row long. The item lookup was the next cheapest and went through configuration, so that became the trace. Running it locally with the production selector set showed `ttl=300` in the log, with a source of `deploy/prod.env`. Running it with the default selector showed 30. Setting `CACHE_TTL=5` in the environment overrode both. The code default, the thing the first attempt had changed, was the weakest of the four layers.

The trade-off the team argued over was whether to run the service at all. The new joiner's reviewer preferred a static read, since running code takes setup and could miss a branch. The run won because the static read had already been done for nine days and had not produced the override. They agreed to do both in order and to mark unseen hops "read, not seen". The cost was a day spent getting the service to start without its real database, which was recorded in the log and later turned into a one-line note in the README.

### Days 6 to 8: history, and where blame stopped

Asking `git log -S'CACHE_TTL=300'` found the February commit and its explanation about the upstream rate limit. That answered the first decision. For the second, why `ttl_for` returned different values by kind, blame stopped at a formatting commit by a bot, which told nobody anything. The ignore list got blame past it to the commit with a message, and `git log -L` showed the function's two real edits. The squash-merge point got an actual example: a later change to a neighbouring service had been squashed, and the useful reasoning was in its pull request, not in the commit.

One thing went wrong here. The new joiner asked the buddy "why does this service cache at all?" on day six without trying anything, and got a polite, slow, three-paragraph answer that history could have given in a minute. The log entry for it had an empty "tried:" line, which is how the team added the rule that an entry without one is not ready to send.

### Days 9 to 11: the change that could be wrong safely

The ticket was still open, so there was pressure to change the TTL. The new joiner did not. The team's reasoning, now written down, was that lowering the production TTL changes load on the upstream, which is a production change with a rollback plan and a conversation with its owner, not a first change. The first change was a fix to the README, which still said the service read a settings file that had been renamed. It went through the real pipeline and review and merged, and the new joiner learned the route: where the checks ran, who reviewed, how long a merge took and how a revert would look. The ticket got a different treatment: a comment with the layer table and the history, and a proposal to take it through the safe-change process.

### Days 12 to 14: close the log and hand the map on

The log had eleven entries. Seven were answered, three had become documentation fixes and one, the unused third entry point, stayed open on purpose with the owner's name beside it. A second new joiner started that week, followed the map to run the service, and found one line out of date. That counted as the end-of-phase check: someone else had used the map, and the date on the stale line told them to distrust it. The fix to the line took a minute. Turning the map into a proper runbook is the next step, and [[learn/writing-runbooks-and-technical-docs|Career 04]] covers how.

### What would change on a third try

They would start the trace on day two for any service where the map was slow to build, because running exposes gaps faster than reading. They would put the layer table in the service's README on day ten, not wait for a ticket to need it. They would write down who to ask about what, not only the questions. And they would get blame's ignore file into the repository early, since the next joiner meets the same formatting commit.

## When this method is the wrong tool

If you have a production incident in a service you do not know, you do not have two weeks. Use [[learn/troubleshooting-method|Incidents 01]], get the person who knows it and read in parallel. If you are asked to review one narrow change, you do not need a map; trace the one path the change touches. And a codebase that is tiny or has one obvious entry point may need an hour, not a phase plan. The gates help when the codebase is large enough to get lost in and you are alone with it.

## Hands-on exercises

Run these in Lab A. The blocks assume you paste them into the same terminal session, in order. They work in `bash`. They avoid the usual `zsh` traps, but `zsh` was not tested; a default interactive `zsh` does not accept `#` comments on a pasted line unless you first run `setopt interactivecomments`, so the pasted blocks below carry no comment lines outside heredocs. They use no `exit`, `return`, `set -e` or `set -u`, and every loop is bounded and prints a message if it gives up. In an interactive shell, starting a background job prints a job number line, and in `zsh` stopping it can print a `terminated` line; neither is shown below. Outputs are from one run, trimmed, and yours will differ in hashes of anything you changed and in the path of the temporary directory. The fixture binds to `127.0.0.1` only, uses no credentials and touches no global Git configuration; identity is set per command, and hooks are switched off with `core.hooksPath=/dev/null` so a global company hook cannot change the commits.

1. **Build the fixture repository.** The helper `c` makes a commit from an author, a date, a subject and a body, with a fixed identity and dates, so nothing global is touched; the awk step further down reindents `config.py` from 4 spaces to 2, a pure formatting change. It is a small Python service with layered configuration, a rename, a merge, a formatting commit and a function edited twice. Paste the whole block.

   ```bash
   SHELF_LAB_DIR="$(mktemp -d)"
   : > "$SHELF_LAB_DIR/.shelf-lab"
   REPO="$SHELF_LAB_DIR/shelf-api"
   if mkdir -p "$REPO" && cd "$REPO"; then

   git -c init.defaultBranch=main -c core.hooksPath=/dev/null init -q --template= .

   c() {
     GIT_AUTHOR_NAME="$1" GIT_AUTHOR_EMAIL="$1@example.invalid" GIT_AUTHOR_DATE="$2" \
     GIT_COMMITTER_NAME="$1" GIT_COMMITTER_EMAIL="$1@example.invalid" GIT_COMMITTER_DATE="$2" \
     git -c commit.gpgsign=false -c core.hooksPath=/dev/null commit -q -m "$3" -m "$4"
   }

   cat > app.py <<'EOF'
   import os
   import sys
   from http.server import BaseHTTPRequestHandler, HTTPServer

   import config
   import store

   CFG, SOURCES = config.load(os.environ.get("APP_ENV", "dev"))
   COUNTER = [0]


   class Handler(BaseHTTPRequestHandler):
       def do_GET(self):
           COUNTER[0] += 1
           rid = self.headers.get("X-Request-Id") or "r-%04d" % COUNTER[0]
           if self.path == "/healthz":
               body, code = b"ok\n", 200
           elif self.path.startswith("/v1/items/"):
               item = store.get_item(self.path.rsplit("/", 1)[1])
               ttl = config.ttl_for(CFG, "item")
               body = ("%s ttl=%s\n" % (item, ttl)).encode()
               code = 200
               print("req=%s hop=app.handler ttl=%s source=%s" % (rid, ttl, SOURCES["CACHE_TTL"]), file=sys.stderr, flush=True)
           else:
               body, code = b"not found\n", 404
           self.send_response(code)
           self.send_header("X-Request-Id", rid)
           self.end_headers()
           self.wfile.write(body)

       def log_message(self, *args):
           pass


   if __name__ == "__main__":
       HTTPServer(("127.0.0.1", int(os.environ["PORT"])), Handler).serve_forever()
   EOF
   git add app.py && c dev-one 2026-01-05T09:00:00+00:00 "Serve a health endpoint" "A load balancer needs something cheap to probe."

   cat > config.py <<'EOF'
   import os

   DEFAULTS = {"CACHE_TTL": "30", "GREETING": "hello"}


   def _read_env_file(path):
       out = {}
       if os.path.exists(path):
           for line in open(path):
               line = line.strip()
               if line and not line.startswith("#"):
                   key, value = line.split("=", 1)
                   out[key] = value
       return out


   def load(app_env):
       cfg, sources = dict(DEFAULTS), {k: "code default" for k in DEFAULTS}
       for path in ("deploy/base.env", "deploy/%s.env" % app_env):
           for key, value in _read_env_file(path).items():
               cfg[key], sources[key] = value, path
       for key in DEFAULTS:
           if key in os.environ:
               cfg[key], sources[key] = os.environ[key], "environment"
       return cfg, sources


   def ttl_for(cfg, kind):
       return int(cfg["CACHE_TTL"])
   EOF
   git add config.py && c dev-one 2026-01-07T10:00:00+00:00 "Add layered config" "Defaults in code, then deploy env files, then the environment."

   cat > store.py <<'EOF'
   ITEMS = {"7": "item-7", "9": "item-9"}


   def get_item(item_id):
       return ITEMS.get(item_id, "item-unknown")
   EOF
   git add store.py && c dev-two 2026-01-09T11:00:00+00:00 "Add an item lookup" "A static table stands in for the real backend."

   mkdir -p deploy
   printf 'CACHE_TTL=30\nGREETING=hello\n' > deploy/base.env
   git add deploy/base.env && c dev-two 2026-01-12T09:30:00+00:00 "Add base deploy settings" "Every environment starts from these values."

   printf '# shelf-api\n\nRun: PORT=8080 python3 app.py\n' > README.md
   git add README.md && c dev-one 2026-01-14T14:00:00+00:00 "Add a README" "People ask how to start it."

   git mv store.py storage.py
   printf '\n# lookups only; writes live elsewhere\n' >> storage.py
   sed 's/^import store$/import storage as store/' app.py > app.py.tmp && mv app.py.tmp app.py
   git add -A && c dev-one 2026-01-20T10:15:00+00:00 "Rename store to storage" "The name clashed with an internal package."

   git checkout -q -b feature/prod-ttl
   cat > deploy/prod.env <<'EOF'
   # upstream allows 60 requests a minute; cache longer to stay under it
   CACHE_TTL=300
   EOF
   git add deploy/prod.env && c dev-two 2026-02-02T09:00:00+00:00 "Raise the cache TTL in prod" "The upstream rate limit was being hit at peak, so prod caches for 300 seconds."
   cat >> README.md <<'EOF'

   Environments: APP_ENV=prod reads deploy/prod.env after deploy/base.env.
   EOF
   git add README.md && c dev-two 2026-02-03T09:00:00+00:00 "Document APP_ENV" "Nobody knew prod had its own file."
   git checkout -q main

   python3 - <<'EOF'
   import re
   s = open("config.py").read()
   s = s.replace("def ttl_for(cfg, kind):\n    return int(cfg[\"CACHE_TTL\"])\n",
    "def ttl_for(cfg, kind):\n    if kind == \"item\":\n        return int(cfg[\"CACHE_TTL\"])\n    return 5\n")
   open("config.py", "w").write(s)
   EOF
   git add config.py && c dev-one 2026-02-05T10:00:00+00:00 "Vary the TTL by kind" "Only items are worth caching for the full TTL."

   GIT_AUTHOR_NAME=dev-one GIT_AUTHOR_EMAIL=dev-one@example.invalid GIT_AUTHOR_DATE=2026-02-06T09:00:00+00:00 \
   GIT_COMMITTER_NAME=dev-one GIT_COMMITTER_EMAIL=dev-one@example.invalid GIT_COMMITTER_DATE=2026-02-06T09:00:00+00:00 \
     git -c commit.gpgsign=false -c core.hooksPath=/dev/null merge -q --no-ff -m "Merge prod TTL settings" feature/prod-ttl || echo "merge failed" >&2

   awk '{ while (match($0, /^(    )+/)) { n = RLENGTH / 4; $0 = sprintf("%" n*2 "s", "") substr($0, RLENGTH + 1); break } print }' config.py > config.py.tmp && mv config.py.tmp config.py
   git add config.py && c format-bot 2026-02-10T08:00:00+00:00 "Reformat config.py" "Pure formatting, no behaviour change."
   git rev-parse HEAD > .fmt-sha
   printf '%s  # reindent of config.py\n' "$(cat .fmt-sha)" > .git-blame-ignore-revs
   rm .fmt-sha
   git add .git-blame-ignore-revs && c dev-one 2026-02-10T08:05:00+00:00 "Ignore the reformat in blame" "Keeps blame pointing at real changes."

   python3 - <<'EOF'
   s = open("config.py").read()
   s = s.replace("  return 5\n", "  return min(5, int(cfg[\"CACHE_TTL\"]))\n")
   open("config.py", "w").write(s)
   EOF
   git add config.py && c dev-two 2026-02-18T16:00:00+00:00 "Cap the short TTL by the configured one" "A configured TTL of 2 must not be raised to 5."

   sed 's/8080/8080 (set PORT yourself)/' README.md > README.md.tmp && mv README.md.tmp README.md
   git add README.md && c dev-one 2026-02-20T09:00:00+00:00 "Clarify the README port" "PORT is required."

   else
     echo "cannot create or enter $REPO; nothing was built" >&2
   fi
   git log --oneline | wc -l | tr -d ' '
   ```

   Expected output (the last line, and nothing else, unless something failed):

   ```text
   14
   ```

   If you see something else: `cannot create or enter` means `mktemp` or `mkdir` failed, so check free space in your temporary directory, and do not run the later blocks. `merge failed` means the branch name or the earlier commits differ from this block, so delete the printed directory and paste the block again from the top. A count other than 14 means a step was skipped or pasted twice.

2. **Map the entry points, build path and config sources.** `search` uses `rg` when it exists and `grep` when it does not, and sorts the result so the two agree.

   ```bash
   search() {
     if command -v rg >/dev/null 2>&1; then
       rg -n --glob '*.py' --glob '*.env' -- "$1" . | sed 's#^\./##'
     else
       grep -rnE --include='*.py' --include='*.env' -- "$1" . | sed 's#^\./##'
     fi
   }
   echo "entry points:"; search 'serve_forever|def do_GET' | sort
   echo "config readers:"; search 'os\.environ' | sort
   ls deploy
   ```

   Expected output:

   ```text
   entry points:
   app.py:13:    def do_GET(self):
   app.py:36:    HTTPServer(("127.0.0.1", int(os.environ["PORT"])), Handler).serve_forever()
   config readers:
   app.py:36:    HTTPServer(("127.0.0.1", int(os.environ["PORT"])), Handler).serve_forever()
   app.py:8:CFG, SOURCES = config.load(os.environ.get("APP_ENV", "dev"))
   config.py:23:    if key in os.environ:
   config.py:24:      cfg[key], sources[key] = os.environ[key], "environment"
   base.env
   prod.env
   ```

   The `sort` makes `rg` and `grep` agree, so `app.py:36` sorts before `app.py:8`. The second search is how you find the layers: a port from the environment, a selector from the environment, and an override loop that reads it last. The `ls` shows two settings files, which is the cue to read both.

   Now write the map, with the evidence and the date, in a file that is not called `system-map.md`. The generated snapshot goes at the bottom with its own date.

   ```bash
   MAP_DATE="$(date +%F)"
   cat > "$SHELF_LAB_DIR/platform-map.md" <<EOF
   # shelf-api map (written $MAP_DATE)

   ## Entry points
   - GET /healthz and GET /v1/items/<id>: app.py:13 (do_GET), seen in code
   - server start: app.py:36 (serve_forever), seen in code

   ## Build and deploy path
   - not in this fixture; in a real repo list the CI file, image build and chart directory here, each with its path

   ## Config and state (later layers win)
   - code default in config.py DEFAULTS, then deploy/base.env, then deploy/<APP_ENV>.env, then the environment
   - evidence: config.py lines 17 to 25

   ## Snapshot of tracked files ($MAP_DATE)
   $(git ls-files | sort | sed 's/^/- /')
   EOF
   sed -n '1,4p' "$SHELF_LAB_DIR/platform-map.md"
   ```

   Expected output:

   ```text
   # shelf-api map (written 2026-12-03)

   ## Entry points
   - GET /healthz and GET /v1/items/<id>: app.py:13 (do_GET), seen in code
   ```

   If you see something else: if the heredoc body shows indented `EOF`, paste again with `EOF` at the start of its line. A real map would have the date of your run, and that line will differ.

3. **Trace one request and watch the config layers decide.** Start the service in the background with a bounded wait for readiness, then send one request with a request ID of your own.

   ```bash
   PORT=18080
   start_app() {
     APP_PID=""
     if curl -fsS -o /dev/null "http://127.0.0.1:$PORT/healthz" 2>/dev/null; then
       echo "port $PORT is already in use; set PORT to a free port" >&2
       return 1
     else
     PORT="$PORT" APP_ENV="$1" python3 app.py 2> "$SHELF_LAB_DIR/app-$1.log" &
     APP_PID=$!
     TRY=1; READY=no
     while [ "$TRY" -le 20 ] && [ "$READY" = no ]; do
       if curl -fsS -o /dev/null "http://127.0.0.1:$PORT/healthz" 2>/dev/null; then READY=yes; else TRY=$((TRY + 1)); sleep 0.25; fi
     done
     if [ "$READY" = yes ] && kill -0 "$APP_PID" 2>/dev/null; then echo "ready after $TRY attempt(s)"; else echo "not ready (or the app exited); read $SHELF_LAB_DIR/app-$1.log" >&2; return 1; fi
     fi
   }
   stop_app() { [ -n "${APP_PID:-}" ] && kill "$APP_PID" 2>/dev/null; wait "$APP_PID" 2>/dev/null; APP_PID=""; }

   start_app prod && curl -sv -H 'X-Request-Id: trace-demo-1' "http://127.0.0.1:$PORT/v1/items/7" 2>&1 | grep -E '^(> GET|< HTTP|< X-Request-Id|item)'
   cat "$SHELF_LAB_DIR/app-prod.log"
   stop_app
   ```

   Expected output (the attempt count depends on machine speed and may be 1 or 2):

   ```text
   ready after 2 attempt(s)
   > GET /v1/items/7 HTTP/1.1
   < HTTP/1.0 200 OK
   < X-Request-Id: trace-demo-1
   item-7 ttl=300
   req=trace-demo-1 hop=app.handler ttl=300 source=deploy/prod.env
   ```

   Note which layer won: the log says `deploy/prod.env`, not the code default. Now run the other two cases, with the development selector and with an environment variable, and compare.

   ```bash
   start_app dev
   curl -s "http://127.0.0.1:$PORT/v1/items/7"
   stop_app
   CACHE_TTL=5 start_app prod
   curl -s "http://127.0.0.1:$PORT/v1/items/7"
   stop_app
   tail -n 1 "$SHELF_LAB_DIR/app-dev.log" "$SHELF_LAB_DIR/app-prod.log"
   ```

   Expected output:

   ```text
   ready after 2 attempt(s)
   item-7 ttl=30
   ready after 2 attempt(s)
   item-7 ttl=5
   ==> .../app-dev.log <==
   req=r-0002 hop=app.handler ttl=30 source=deploy/base.env

   ==> .../app-prod.log <==
   req=r-0002 hop=app.handler ttl=5 source=environment
   ```

   The request counter in the log is `r-0002` because the successful readiness probe on `/healthz` counted as the first request. Now write the hop table.

   ```bash
   cat > "$SHELF_LAB_DIR/request-trace.md" <<'EOF'
   # Trace: GET /v1/items/7, APP_ENV=prod

   | # | Where | What happens | Proof |
   | - | ----- | ------------ | ----- |
   | 1 | curl | sends the request with X-Request-Id trace-demo-1 | curl -v shows `> GET /v1/items/7` |
   | 2 | app.py:36 | HTTPServer starts on 127.0.0.1 | readiness loop got 200 from /healthz |
   | 3 | app.py:8 and config.py:17 | config is loaded once at import, files then environment | log shows source=deploy/prod.env |
   | 4 | app.py:13, app.py:18 | do_GET routes /v1/items/ | response has the same X-Request-Id |
   | 5 | app.py:19, storage.py | lookup, imported as `store` | body says item-7; the lookup itself is read, not seen |
   | 6 | app.py:20, config.py:28 | ttl_for returns int(CACHE_TTL) for kind item | body says ttl=300 |
   EOF
   wc -l < "$SHELF_LAB_DIR/request-trace.md" | tr -d ' '
   ```

   Expected output: `10` (title, a blank line, the table header, its separator and six rows). If the proofs in your table say "read, not seen", that row is where the next surprise lives.

   If you see something else: `port 18080 is already in use` means something else already answers there (often a leftover from an earlier run), so set `PORT` in the first line to a free port; without that check a stray server would answer your requests with its own data and the trace would look fine but be wrong. `not ready (or the app exited)` means Python failed or never answered, so read the log it names. If `kill` is refused, the process is already gone.

4. **Read history for the why.** Find the commit that added the production value, read its body, then follow the function and compare blame before and after the ignore list.

   ```bash
   git log -S'CACHE_TTL=300' --format='%h %an %s'
   git log -S'CACHE_TTL=300' --format='%b' | head -n 2
   echo "--- function history"
   git log -L :ttl_for:config.py --format='%h %an %s' -s
   echo "--- blame, plain"
   git blame --date=short -L 28,31 config.py | cut -c1-48
   echo "--- blame, with the ignore list"
   git blame --date=short --ignore-revs-file .git-blame-ignore-revs -L 28,31 config.py | cut -c1-48
   echo "--- file across the rename"
   git log --follow --format='%h %s' -- storage.py
   ```

   Expected output (lines cut at 48 columns by `cut`, so the right-hand text varies with the author column width):

   ```text
   1f0e2c7 dev-two Raise the cache TTL in prod
   The upstream rate limit was being hit at peak, so prod caches for 300 seconds.

   --- function history
   34285f7 dev-two Cap the short TTL by the configured one
   2a10f62 format-bot Reformat config.py
   1aa9166 dev-one Vary the TTL by kind
   c711a31 dev-one Add layered config
   --- blame, plain
   c711a318 (dev-one    2026-01-07 28) def ttl_for(
   2a10f626 (format-bot 2026-02-10 29)   if kind ==
   2a10f626 (format-bot 2026-02-10 30)     return i
   34285f7f (dev-two    2026-02-18 31)   return min
   --- blame, with the ignore list
   c711a318 (dev-one 2026-01-07 28) def ttl_for(cfg
   1aa91664 (dev-one 2026-02-05 29)   if kind == "i
   1aa91664 (dev-one 2026-02-05 30)     return int(
   34285f7f (dev-two 2026-02-18 31)   return min(5,
   --- file across the rename
   ef071b8 Rename store to storage
   0ece6d0 Add an item lookup
   ```

   The plain blame blames the formatting bot for lines it did not write; the ignore list moves them back to the real change. The blank line after the commit body is the empty line of the body's own format. If you see something else: an empty `-S` result means the string was typed differently, so try `-S'CACHE_TTL'` and read the five commits. An unknown `--ignore-revs-file` option means a Git older than 2.23, and the manual for your version says what to use. A `-L` error about a funcname means the function name does not match any line; open the file to check it. Compare `git log -G'return int' --format='%h %s'` with `-S` to see the difference: `-G` also lists the formatting commit, because its diff has a changed line that matches.

5. **Mainline against the merge detail.**

   ```bash
   echo "all commits:     $(git log --oneline | wc -l | tr -d ' ')"
   echo "first-parent:    $(git log --first-parent --oneline | wc -l | tr -d ' ')"
   git log --first-parent --format='%h %s' | sed -n '5,6p'
   ```

   Expected output:

   ```text
   all commits:     14
   first-parent:    12
   c45853c Merge prod TTL settings
   1aa9166 Vary the TTL by kind
   ```

   The two commits inside the merged branch drop out of the mainline view, which is why a squash merge would make that reasoning vanish from the log.

6. **Keep a questions log, and reject entries without "tried:".** Append two entries, one good and one that skips the rule, then run a bounded check.

   ```bash
   LOG="$SHELF_LAB_DIR/questions-log.md"
   cat > "$LOG" <<'EOF'
   ## 2026-12-03 | shelf-api | Why does prod use a TTL of 300 and not 30?
   tried: grep CACHE_TTL; git log -S'CACHE_TTL=300'; read deploy/prod.env
   answer: upstream rate limit
   source: commit 1f0e2c7
   status: answered

   ## 2026-12-03 | shelf-api | Why does this service cache at all?
   answer: unknown
   status: open
   EOF
   check_log() {
     awk '
       /^## /      { if (title != "" && !tried) { print "missing tried: " title; bad++ } title = $0; tried = 0; next }
       /^tried: /  { tried = 1 }
       END         { if (title != "" && !tried) { print "missing tried: " title; bad++ }
                     if (bad) print bad " entry(ies) not ready to send"; else print "log ok" }
     ' "$1"
   }
   check_log "$LOG"
   ```

   Expected output:

   ```text
   missing tried: ## 2026-12-03 | shelf-api | Why does this service cache at all?
   1 entry(ies) not ready to send
   ```

   Now fix the second entry by running something and recording it, then check again. The rewrite replaces the whole file, which is fine for a lab; in real life you would edit the entry.

   ```bash
   git log -S'CACHE_TTL' --format='%h %s' -- config.py | tail -n 1
   cat > "$LOG" <<'EOF'
   ## 2026-12-03 | shelf-api | Why does prod use a TTL of 300 and not 30?
   tried: grep CACHE_TTL; git log -S'CACHE_TTL=300'; read deploy/prod.env
   answer: upstream rate limit
   source: commit 1f0e2c7
   status: answered

   ## 2026-12-03 | shelf-api | Why does this service cache at all?
   tried: git log -S'CACHE_TTL' -- config.py (first hit is the layered config commit); no reason in its message
   answer: unknown, ask the owner of the upstream
   source: none yet
   status: open
   EOF
   check_log "$LOG"
   ```

   Expected output:

   ```text
   c711a31 Add layered config
   log ok
   ```

   If you see something else: a `missing tried` line you did not expect means an entry heading has no `tried:` line, or the line is indented; entries start at the left margin.

7. **A small change and its revert, on a scratch branch.** Fix the README line the fixture's last commit made clumsy, look at the size, commit and revert on a throwaway branch.

   ```bash
   g() { GIT_AUTHOR_NAME=lab-reader GIT_AUTHOR_EMAIL=lab-reader@example.invalid GIT_COMMITTER_NAME=lab-reader GIT_COMMITTER_EMAIL=lab-reader@example.invalid git -c commit.gpgsign=false -c core.hooksPath=/dev/null "$@"; }
   g switch -q -c scratch/readme-port
   sed 's/PORT=8080 (set PORT yourself) python3 app.py/PORT=8080 python3 app.py   # PORT is required/' README.md > README.md.tmp && mv README.md.tmp README.md
   g diff --stat
   g commit -q -am "Make the README start command copyable" && g revert --no-edit HEAD >/dev/null
   git log --format='%s' -n 3
   git diff main --stat | tail -n 1
   ```

   Expected output:

   ```text
    README.md | 2 +-
    1 file changed, 1 insertion(+), 1 deletion(-)
   Revert "Make the README start command copyable"
   Make the README start command copyable
   Clarify the README port
   ```

   The last command prints nothing when the revert left the branch identical to `main`. The check is the point: a first change you can undo with one command and see leave no trace. If you see something else: no diff at all means the `sed` pattern did not match, so look at `README.md`. A `git revert` refusal about identity means the `g` helper was not defined in this shell.

8. **Clean up.** Remove only the temporary directory this lesson created, and only if the variable is set and the directory holds the `.shelf-lab` marker that exercise 1 wrote.

   ```bash
   stop_app
   cd "$HOME" && if [ -n "${SHELF_LAB_DIR:-}" ] && [ -f "$SHELF_LAB_DIR/.shelf-lab" ]; then rm -rf "$SHELF_LAB_DIR" && echo "removed"; else echo "SHELF_LAB_DIR is unset or has no .shelf-lab marker; not removing anything" >&2; fi
   unset -f g c search start_app stop_app check_log
   ```

   Expected output: `removed`. If you see something else: the `not removing anything` message means this is a new shell or the variable was changed, so inspect the directory exercise 1 created and remove it by hand.

**Optional: the same moves on a public repository.** The exercises above use a generated fixture on purpose, because it has known output and no licence questions. Pick a small public repository you are allowed to read, and pin a commit. You supply two values and nothing else changes: `PUBLIC_URL` is the clone URL you picked and `PUBLIC_SHA` is the full commit you chose, so the result does not move under you. This page does not name a repository, because licences and current state were not checked for this lesson.

```bash
if [ -z "${PUBLIC_URL:-}" ] || [ -z "${PUBLIC_SHA:-}" ]; then
  echo "set PUBLIC_URL and PUBLIC_SHA first; nothing was cloned" >&2
else
  PUB="$(mktemp -d)" && : > "$PUB/.shelf-lab"
  git -c core.hooksPath=/dev/null clone -q --no-checkout --no-recurse-submodules "$PUBLIC_URL" "$PUB/repo" \
    && git -C "$PUB/repo" -c core.hooksPath=/dev/null -c advice.detachedHead=false checkout -q "$PUBLIC_SHA" \
    && git -C "$PUB/repo" log --first-parent --oneline -n 5
fi
```

Read it, never run it: no scripts, no Makefile, no installs. Repeat exercises 2 and 4 on it with `rg` and `git log -S`, and write a map and three log entries. Remove `$PUB` when done, with the same guard as exercise 8: only if `$PUB` is set and `$PUB/.shelf-lab` exists.

## Common mistakes

- Reading everything before running anything. Cap the map at about a day, then run a request.
- Tracing only code while the value that runs comes from a values file, a ConfigMap or the pipeline. Read the rendered output and print the effective value from the running process.
- Tracing the health route because it is safe, and learning nothing because it never reads config.
- Ending a blame at a formatting commit and treating its author as the owner. Use the ignore list and `-L`, and treat names as labels.
- A map line with no evidence and no date. It is a rumour with formatting.
- Asking a question with an empty "tried:" line, which spends the buddy's hour to save yours.
- Making the first change a real fix because the ticket is waiting. Start with something safe to be wrong about, and take the real fix through the change process.
- Using shared or production credentials "to explore". Ask for read-only access.
- Running a cloned repository's scripts and calling it reading.
- A log that grows into a diary. Five lines per entry, a status on every one.

## Check your understanding

1. Why is the health route a poor choice for the one request you trace?
2. In the story, why did lowering the default in code change nothing, and what would a lower production value have risked?
3. What do `git log -S` and `git log -G` each find, and when would you pick `-L` instead?
4. What does blame show for lines touched by a formatting commit, and how do you get past that?
5. What makes a change a good first change, and what disqualifies one?
6. What must a questions-log entry contain before you send it to someone, and why?

> [!question]- Answers
>
> 1. It usually returns before consulting any setting, so the trace is one row long and shows nothing about config. Pick the cheapest read-only request that does touch configuration.
> 2. Production sets the value in its own file (`deploy/prod.env` in the fixture), and the file wins over the code default. Had the value been lowered there, the service would have made more calls to the upstream whose rate limit the 300 was chosen to respect.
> 3. `-S` finds commits where the count of a string changed, so it finds when a value was added or removed. `-G` finds commits whose diff has a changed line matching a regex, which also catches edits that leave the count unchanged and, in the fixture, the formatting commit. `-L :<function>:<file>` follows one function through all its edits.
> 4. It shows the formatting commit and its author, who did not write the logic. Pass `--ignore-revs-file` with the commit listed, or use `-w`, which ignores whitespace-only changes.
> 5. It is safe to be wrong about: documentation, a test, a log line or a lint fix, off the deploy path, and revertible by one commit. Anything on the deploy path or changing a value read at runtime disqualifies it.
> 6. A `tried:` line with the commands and files you used. Without it the other person repeats your search, and you lose the record of what you already ruled out.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/evaluating-and-negotiating-a-devops-job-offer|Career 25: Reading an offer and a team before you accept]]. Next optional lesson: [[learn/running-an-incident-as-commander-a-tabletop-drill|Career 27: Running an incident as commander in a tabletop drill]].

For the people and access side, see [[learn/first-90-days-in-a-new-devops-job|Career 15]] and, for your mentor, [[learn/finding-and-working-with-a-mentor|Career 14: Finding and working with a mentor]]. If you manage the person arriving, read [[management/onboarding-engineers]]. When your map is good enough for others, turn it into a runbook with [[learn/writing-runbooks-and-technical-docs|Career 04]].

Senior reading: [[patterns/helm-chart-conventions]] for how values layers are usually arranged, [[standards/repository-baseline-standard]] for what a repository should tell a newcomer, [[standards/branching-and-merge-standard]] for how merge choices shape history, and [[patterns/feature-flag-lifecycle-and-kill-switches]] for flags that decide a code path at runtime. Back to [[learn/index|the learning path]].

## Sources

- Git documentation, git-log (https://git-scm.com/docs/git-log): `-S`, `-G`, `-L`, `--follow` and `--first-parent`.
- Git documentation, git-blame (https://git-scm.com/docs/git-blame): `-w`, `-C` and `--ignore-revs-file`.
- Git documentation, git-bisect (https://git-scm.com/docs/git-bisect): `git bisect run`, linked from the troubleshooting lesson.
- Helm documentation, `helm template` (https://helm.sh/docs/helm/helm_template/): rendering a chart locally with a given values file.

The sources were not re-checked on 2026-12-03.

## Related

- [[learn/first-90-days-in-a-new-devops-job]]
- [[learn/troubleshooting-method]]
- [[learn/writing-runbooks-and-technical-docs]]
- [[learn/reading-official-docs-release-notes-and-source]]
