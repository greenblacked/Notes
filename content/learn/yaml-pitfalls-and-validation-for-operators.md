---
title: "Career 52: YAML traps for operators, and the layers that catch them"
description: "Find the YAML typing, tab, duplicate-key and block-scalar traps in a lab, then build layered checks with a stdlib scalar audit, pinned PyYAML and yamllint."
type: guide
tags:
  - learning
  - ci-cd
  - kubernetes
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: middle | Time: about 4 h | You need: [[learn/first-pipeline-gitlab-ci-and-jenkins|Delivery 02: Your first pipeline in GitLab CI and Jenkins]] and [[learn/python-for-ops|Scripting 03: Python for ops]] | Lab: Lab A (see [[learn/lab-setup|Start 01: Set up your lab]]) with Python 3.11 or newer and bash or zsh; one throwaway venv with a pinned PyYAML, which needs network access once. `yamllint`, `kubeconform` and a `kind-lab` cluster are optional

> [!info] What was run, and what only read
> The three scripts and the fixtures in exercises 2 to 8 were run while this page was written, with Python 3.13 and PyYAML 6.0.3, and the outputs there are what they printed. Not run: `yamllint`, `kubeconform`, `kubectl` and `helm`, and no `yamllint` version is pinned here, so you pick and record the pin. Their outputs, rule names and message wording are illustrative, and the columns for the YAML 1.2 rules and for Go-based tools are read from the specifications and documentation, not tested. Not verified: which YAML edition your Helm and `kubectl` versions follow, and the exact error text of your API server. Check the pages in Sources for the versions you run.

> [!warning] Do not audit real config with secrets in it
> The audit prints the value it complains about. Run it on the fixtures in this lesson, or on files that hold no secrets, and never paste its output from a real config into a ticket or a chat without reading it first.

Two configs can look identical to a person and parse to different things, and the parser never says which one it picked. A YAML file is a set of instructions for a program that guesses types, and the guess depends on the program. Most of the craft here is knowing which guesses are made, where they are made, and which of your tools makes them.

The team in this lesson learned it from a quiet-hours setting (an invented team, service and incident). A small platform group at an online shop ran a notifier service that sent alerts to on-call phones. Planned batch jobs ran overnight, so the config carried two values, `quiet_from` and `quiet_to`, and the service held non-urgent alerts between them. Both had been written as quoted strings, `"22:30"` and `"06:00"`. In a tidy-up commit titled "remove redundant quotes" someone dropped the quotes on both lines, because in the editor they looked like noise. The file was still valid YAML and the review showed a diff of four characters.

The service read the values with PyYAML. `06:00` stayed the string `'06:00'`. `22:30` became the integer `1350`, because under YAML 1.1 a colon between digits can mean base 60, so it read the value as 22 times 60 plus 30. The service's parser called `str()` on the value, split on a colon, found none in `"1350"`, raised, and a broad `except` logged at debug level and carried on with no quiet hours. Nothing failed. That night the batch jobs paged the on-call engineer three times, and nobody connected the pages to the config until the second one.

The fix for the file was two characters. The fix for the habit took the team a month, because their first two attempts each had a hole, and so did the rebuild. This lesson follows those attempts and then has you reproduce the traps and build the checks on your own machine.

## What you will learn

- How a parser decides the type of a plain value, and how the answer differs between PyYAML (YAML 1.1 rules) and a YAML 1.2 parser.
- A catalogue of coercions that [[learn/first-pipeline-gitlab-ci-and-jenkins|Delivery 02]] and [[learn/python-for-ops|Scripting 03]] do not cover: base-60 times, octal modes, exponent forms, dates, and what happens to an alias in a second document.
- How duplicate keys, merge keys, block scalars and comments change the data without changing how the file looks.
- Which layer catches which trap: style linting, parsing, a schema, and the tool that finally consumes the file. Which of those you can build with the Python standard library alone, and where it stops.
- How to write down which layers run in CI and which stay local, with a false-positive budget.

## The parser decides, not your eyes

A plain scalar is a value with no quotes. The YAML specification leaves its type to a schema, the set of rules that turn text into booleans, numbers and nulls. PyYAML implements the rules of YAML 1.1. A parser that follows YAML 1.2, such as the core schema of the 1.2 specification, uses shorter rules: for example only `true` and `false` are booleans there. Many tools sit somewhere between. Helm and `kubectl` are written in Go and use Go YAML libraries, not PyYAML, so a PyYAML result tells you what Python tools will see and only hints at what your cluster tools will see. Which edition each version of those tools follows is exactly the thing to look up for the versions you run.

The table compares what the same text becomes. The PyYAML column was run. The YAML 1.2 column is what the 1.2 core schema says, and it was not run.

| Plain value        | PyYAML 6.0.3 (run) | YAML 1.2 core schema (spec, not run) |
| ------------------ | ------------------ | ------------------------------------ |
| `NO`, `on`, `Off`  | bool               | string                               |
| `y`, `n`           | string             | string                               |
| `22:30`            | int `1350`         | string                               |
| `02:00`, `06:00`   | string             | string                               |
| `12:30:45`         | int `45045`        | string                               |
| `0644`             | int `420`          | int `644`                            |
| `0o644`            | string             | int `420`                            |
| `0888`             | string             | int `888`                            |
| `1e3`              | string             | float `1000.0`                       |
| `1.10`             | float `1.1`        | float `1.1`                          |
| `2026-12-03`       | `datetime.date`    | string                               |
| `1_000`            | int `1000`         | string                               |
| `<<` with an alias | merges the mapping | not part of the core schema          |

Two rows deserve a second look. `22:30` and `06:00` sit side by side in one file and parse to different types, because the base-60 rule in the YAML 1.1 integer and float definitions, as PyYAML implements them, wants the first digit to be non-zero. That inconsistency is what kept the notifier bug quiet: a developer who tested with `"06:00"`-style values never saw a number. And `0644` is the same text with three meanings. The Python tool sees 420, a YAML 1.2 parser sees 644, and a strict parser may refuse it. If a file mode crosses a tool boundary, the Kubernetes documentation for volumes says that JSON needs decimal mode bits while YAML accepts octal (not verified here: check the current page before you trust that), and see [[learn/kubernetes-config-secrets-and-namespaces|Kubernetes 04]] for where `defaultMode: 0440` appears.

### What stays safe

Quoting makes a value a string in every parser, so `"22:30"`, `"1.10"` and `"NO"` mean the same everywhere. The cost is discipline: nothing in YAML says a value should have been quoted, so the rule lives in your checks, not in the file. The second safe move is to make the consumer strict. A tool that gets an integer where it expects `HH:MM` text should refuse to start, loudly, rather than log at debug level and use a default. That is a design decision about your code, and it is the one that would have saved the team's first night.

### Environment values and a string-only slot

In Kubernetes an `env` entry's `value` is a string. Written as `value: 8080`, it reaches the API as a number, and the API refuses it with an error about the type (not verified here; the exact message depends on your version, so read it once in a lab). `value: "8080"` is what you want. Helm adds a second hop: a number in `values.yaml` rendered through a template may be quoted or not depending on the template, so put the `quote` function in the template where the slot wants a string, and add a type to `values.schema.json` for the value. [[learn/helm-chart-authoring-schema-dependencies-and-tests|Kubernetes 08]] teaches the schema, and this lesson only uses it as one layer.

## Structure that changes the data

### Duplicate keys and the merge key

PyYAML keeps the last of two equal keys without a word, so a file with `replicas: 2` and a later `replicas: 3` loads with 3. A review of the first block will not show it. Merge keys behave in the opposite direction from what people fear: with `<<: *defaults` followed by `timeout: 30`, the explicit key beside the merge wins, and you can check that in exercise 4. Anchors and aliases are also per document. In a stream of several documents separated by `---`, an alias in the second document cannot see an anchor from the first, and PyYAML reports an undefined alias. [[learn/container-storage-networking-and-compose|Containers 04]] and [[learn/gitlab-ci-rules-dag-matrix-and-includes|Delivery 06]] show where anchors, `extends` and `!reference` earn their place; this lesson only cares that they hide where a value came from.

Aliases can also multiply: a small file that nests aliases of aliases can expand to something far larger when it is loaded or written back out. This lesson did not measure that, so treat it as a risk to remember when a service parses files from outside, not as a number.

### Block scalars and the line that vanished

`|` keeps newlines. `>` folds a single newline into a space and keeps blank lines as newlines. For a `script:` entry that is the difference between two commands and one very long command. Exercise 5 shows `echo one` and `echo two` becoming `'echo one echo two\n'` under `>`. The indentation indicator, as in `|2`, tells the parser how much of the indentation belongs to the text, so a first line indented more than the rest does not get misread, and the extra spaces are kept. Chomping, `|-` and `|+`, was covered in Delivery 02 and is not repeated here.

### Comments, tabs and tags

A comment needs whitespace before the `#`: `x # c` is the value `x`, and `x#c` is the whole string. Indentation must be spaces; a tab raises a scanner error with a line and column. A tag such as `!!python/name:os.system` is refused by `safe_load`, and [[learn/python-for-ops|Scripting 03]] explains why `load` without a safe loader is the wrong call. One small modern wrinkle: in PyYAML 6 the call `yaml.load("a: 1")` with no loader raises a `TypeError`, which turns a security habit into a visible failure.

## Which layer catches what

No single tool covers all of this, and each layer has a cost: another pinned dependency and a share of your false-positive budget.

| Layer   | Tool                                                                                                       | Catches                                                                                                                                           | Misses                                                                          |
| ------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Style   | `yamllint` (pinned, with a config in the repo)                                                             | tabs, duplicate keys, bad indentation, boolean words in the `truthy` rule (flow lists like `[NO, SE]` included), implicit octal if the rule is on | a quoted string that should have been a number, `22:30`, `1.10`, a misspelt key |
| Parse   | a pinned parser, or `json` and `tomllib` for files you own                                                 | invalid syntax; with a strict loader, duplicate keys                                                                                              | what the file means                                                             |
| Types   | a schema, such as JSON Schema over the parsed data, `values.schema.json`, or `kubeconform` for manifests   | an integer where text belongs, a missing required field, unknown fields under strict mode                                                         | a value that is well typed and wrong                                            |
| Meaning | the tool that consumes the file: `helm lint --strict`, `kubectl apply --dry-run=server`, a CI lint service | unknown keys, rejected values, admission failures                                                                                                 | what only runs at 02:00 on the first of the month                               |

[[patterns/helm-chart-ci-quality-gates]] and [[ai/validating-ai-generated-infrastructure-code]] place these layers in a pipeline for charts, and [[ai/validating-model-generated-json]] makes the same argument for JSON. The part that is new here is the question underneath: for each trap, which layer would have stopped it, and is that layer running in CI?

## Where the standard library stops

Python has no YAML parser in its standard library. That sounds like the end of a stdlib-only story, and it is for parsing, but three useful things remain.

First, `json` is in the standard library, and JSON is nearly a subset of YAML 1.2, so a file that a program writes and humans do not edit can be JSON. It has no octal, no base 60 and no booleans in disguise. A hook that rejects repeated keys takes five lines (exercise 7). Second, `tomllib` has been in the standard library since Python 3.11. It reads TOML, rejects a repeated key, and refuses `0644` as invalid. It is not immune: a bare `22:30:00` is a TOML time, and `1.10` is a float. Third, you can scan lines for the shapes that cause trouble. That is the scalar audit in exercise 6, and it is deliberately narrow.

[[learn/reading-and-debugging-a-ci-pipeline-casebook|Career 44]] already built a line scanner for pipeline structure, and this lesson does not build a second one. The audit looks at one thing, plain scalars that parsers disagree about, plus tabs and a note when it sees anchors, merge keys or tags. It treats a block scalar as opaque by skipping lines indented under a `|` or `>` header. It does not understand flow collections (`[NO, SE]`), multi-line plain or quoted scalars, or keys that contain a colon, and exercise 6 puts one of those misses in front of you on purpose. `yamllint` does read flow lists, which is one reason to run both (exercise 9). A clean run proves the lines it understood are clean, not that the file is.

## What these checks cannot show

A scalar audit and a strict loader tell you about the file. They cannot tell you what your consumer does with a value, and they cannot tell you what a tool you do not run locally will do. If your cluster tooling follows a different YAML edition from PyYAML, a file can pass a Python check and still change type inside Helm. The honest answer is to run the consumer too, with a dry run or a template render, and to write in the change that the PyYAML check is a proxy. Second, the schema is only as good as its author: a schema that says `quiet_from` is a string passes `"2230"`, which then parses to the wrong time. A pattern, such as `^[0-2][0-9]:[0-5][0-9]$`, is the real check. Exercise 8 applies one with the standard library; a full schema validator is another dependency you would pin and trust. Third, no check sees a value that is valid, typed and wrong. That is review's job, which is why the diff of four characters in the story needed a person who knew what quotes were doing there.

## Choices the team argued over

### Quote everything, or detect

One camp wanted a rule that every string value is quoted. It is simple to say and cannot be enforced without a parser that reports which scalars were written plain, and a rule people cannot check gets ignored. The other camp wanted to detect risky values and let the rest alone. They chose detection plus types: the audit flags the risky shapes in changed files, a schema pins the fields that matter, and the service refuses a wrong type at load.

### Where the type check lives

| Place                   | Strength                                                                      | Cost                                                         |
| ----------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------ |
| In the service, at load | Catches every route the file arrives by, including a ConfigMap edited by hand | Every service needs the code, and a fix means a release      |
| Schema in CI            | One definition, run before merge, shared by people and tools                  | Only catches files that pass through CI                      |
| Audit on changed files  | No dependency, quick, runs in a pre-commit hook                               | Line-based, so it misses flow style and misreads odd layouts |

They kept all three, in that order of importance, and wrote down that the first is the one that protects production on the night something else failed.

### Human YAML or machine JSON

The notifier's overrides file was generated by a script from the on-call rota. It moved to JSON, because nobody edits it by hand and JSON has no coercions to worry about. The hand-edited files stayed YAML, because CI and Kubernetes want YAML and a format change would have cost more than the traps did. TOML was considered for the service's own settings and left alone: it avoids the traps in this lesson but adds a format to a team that already has two.

## The month after the paging, in four steps

None of the numbers here were measured, and none is a recommendation. The sequence is the point.

### First attempt: grep

The first check was a `grep` in CI for lines of the shape `key: digits:digits`. It found the two lines that had just broken, and a week later missed `quiet_window: 2:00` because the pattern wanted two digits. Grep on structured text finds the shape you saw, not the shape the parser sees. The engineers who had read [[learn/text-and-data-tools|Linux 03]] knew that, and said so, but the check shipped anyway because it was already written.

### Second attempt: a scanner nobody trusted

A larger regular-expression scanner followed. It flagged `on`, `yes` and times inside `script:` blocks, because it had no idea where block scalars began, and half the repository's findings were shell commands. Within two weeks people committed with the hook skipped and said why in the commit message. A checker that people argue with is bypassed, and a bypassed checker is worse than none, because the pipeline's green tick now means less. The scanner lost its credibility in one afternoon of false positives and did not get it back.

### Third attempt: layers, and a stated budget

The rebuild had the layers in the table above. The audit grew a simple rule, skip block scalars, and a stated limit at the top of its file. A pinned PyYAML ran a strict loader and a type dump in CI for the files the Python tools read. `yamllint` ran with a short config and one change per week to it at most, to keep the false-positive budget small. The notifier refused to start on a wrongly typed time. The team's decision about the budget was explicit: a new rule needs a file in the repository that it would have caught, or it does not go in.

### What went wrong in the rebuild

Two things. A later file listed `regions: [NO, SE]`, in flow style, and the audit said nothing. A reviewer read the clean run as a pass, merged it, and Norway turned into `False` in a service that sent alerts by region. The audit had said at the top of its output that it was not proof, but the line was easy to skim. They added the flow-style limit to the failure message itself and added one more check: the type dump runs over every file the service loads, in CI, and compares against a short expected-types list (exercise 8 builds a small version of it).

The second was subtler: the PyYAML job passed a Helm values file that then rendered a number into a string slot. The Python job and Helm did not agree. `helm lint --strict` and a values schema caught it the next time, and the lesson was that a pinned PyYAML job is a stand-in for a Go parser and never the real thing.

### What would change on a fourth try

They would put the expected-types list in the schema from day one rather than in a second file. They would not have a debug-level log for a value the service could not use. And they would put "remove redundant quotes" on a short list of commit subjects that get a second look.

## How a coercion shows itself

The earliest sign is a value that behaves, in code, as the wrong type: a time that no comparison ever matches, a count that is a float, a country list with a `False` in it. The second sign is a config that works in one environment and not another, because the two parse through different tools. The third sign is a default that is quietly used, so look in logs for the fallback path and make it loud. After a deploy, a bare `true` or number in a slot that wants text shows up as an API type error in the rollout, which is the loud version of the same fault. If the audit is silent and you still suspect a value, run the type dump, because it reports what the parser decided, which is the question you were asking.

## When the audit is not worth its upkeep

For a single repository with a handful of YAML files that nobody edits often, a pinned `yamllint` and the `helm lint --strict` run you already have may be enough. A scalar audit pays for its upkeep when many people edit config by hand and values flow through several tools. Skip the schema step for a file whose consumer already validates every field at startup and exits non-zero. None of this replaces the real fix, which is a service that refuses what it cannot parse. And do not trust the stdlib audit on a file shape it was not written for, such as a Compose file full of flow-style lists, without running the type dump or `yamllint` as well.

## Hands-on exercises

Run these in Lab A. They are zsh and Bash compatible, none uses `exit`, `return`, `set -e` or `set -u` at the top level, and loops are bounded. The scripts in exercises 2, 6 and 8 are complete. Outputs from the scripts are what they printed with Python 3.13 and PyYAML 6.0.3, on fixtures with no secrets. Exercises 9 and 10 are optional and their output is illustrative.

1. **Make a workspace and a pinned venv.** The venv holds the one third-party package. Exercises 2 to 5, 8 and the last command of exercise 6 need it; the rest run on the standard library. The `pip` pin fixes the version but has no `--require-hashes`, which is acceptable in a lab and not in a pipeline. Exercises 2 to 11 use relative paths, so the first write in each block checks that the shell is still in `$WORK`, and later writes in the same block go to `"${WORK:?}/name"`, which refuses to expand when `WORK` is empty.

   ```bash
   WORK="$(mktemp -d)" && [ -n "$WORK" ] && [ -d "$WORK" ] || echo "mktemp failed; stop here" >&2
   if [ -d "${WORK:-}" ] && python3 -c 'import sys; sys.exit(0 if sys.version_info >= (3, 11) else 1)'; then
     python3 -m venv "$WORK/venv" && "$WORK/venv/bin/python" -m pip install --quiet "PyYAML==6.0.3"
     VPY="$WORK/venv/bin/python"
     "$VPY" -I -c 'import sys, yaml; print(sys.version.split()[0], yaml.__version__)'
     cd "$WORK" && pwd
   else
     echo "no workspace, or Python older than 3.11; stop here" >&2
   fi
   ```

   Expected output (illustrative, with your own Python and path):

   ```text
   3.13.18 6.0.3
   /tmp/tmp.k3TmPq9xYz
   ```

   If you see something else: `No such file` for `$VPY` means the venv or the install failed, so read the earlier error. A network refusal means `pip` could not reach the index; use a mirror you trust or skip the exercises that need `yaml`. If `pwd` prints a different directory, the `cd` failed, so stop and fix that before writing fixtures.

2. **Predict, then run.** Write the config from the story, write the type dump script, and guess the seven types before you run it.

   ```bash
   [ "$PWD" = "$WORK" ] || { echo "not in WORK" >&2; false; } && cat > cfg.yaml <<'EOF'
   service: notifier
   quiet_from: 22:30
   quiet_to: 06:00
   version: 1.10
   file_mode: 0644
   country: NO
   released: 2026-12-03
   EOF

   cat > "${WORK:?}/types_dump.py" <<'EOF'
   #!/usr/bin/env python3
   """Print the type the parser chose for every leaf, and refuse duplicate keys.

   Needs PyYAML (pin it). Exit 0: parsed. Exit 1: duplicate key or YAML error.
   Exit 2: file unreadable.
   """
   from __future__ import annotations

   import sys
   from pathlib import Path

   import yaml


   class StrictLoader(yaml.SafeLoader):
       """SafeLoader that raises on a repeated key instead of keeping the last."""

       def construct_mapping(self, node, deep=False):
           seen = set()
           for key_node, _ in node.value:
               if key_node.tag == "tag:yaml.org,2002:merge":
                   continue
               key = self.construct_object(key_node, deep=True)
               if key in seen:
                   raise yaml.constructor.ConstructorError(
                       None, None, f"duplicate key {key!r}", key_node.start_mark
                   )
               seen.add(key)
           return super().construct_mapping(node, deep)


   def walk(value, path=""):
       if isinstance(value, dict):
           for k, v in value.items():
               yield from walk(v, f"{path}.{k}" if path else str(k))
       elif isinstance(value, list):
           for i, v in enumerate(value):
               yield from walk(v, f"{path}[{i}]")
       else:
           yield path, value


   def main(argv: list[str]) -> int:
       if len(argv) != 2:
           print("usage: types_dump.py FILE", file=sys.stderr)
           return 2
       try:
           text = Path(argv[1]).read_text(encoding="utf-8")
       except OSError as err:
           print(f"cannot read {argv[1]}: {err}", file=sys.stderr)
           return 2
       try:
           data = yaml.load(text, Loader=StrictLoader)  # a SafeLoader subclass
       except yaml.YAMLError as err:
           print(f"{argv[1]}: {err}", file=sys.stderr)
           return 1
       for path, value in walk(data):
           print(f"{path:24} {type(value).__name__:10} {value!r}")
       return 0


   if __name__ == "__main__":
       sys.exit(main(sys.argv))
   EOF

   "$VPY" -I types_dump.py cfg.yaml
   "$VPY" -I -c 'import yaml; yaml.load("a: 1")' 2>&1 | tail -n 1
   ```

   Expected output:

   ```text
   service                  str        'notifier'
   quiet_from               int        1350
   quiet_to                 str        '06:00'
   version                  float      1.1
   file_mode                int        420
   country                  bool       False
   released                 date       datetime.date(2026, 12, 3)
   TypeError: load() missing 1 required positional argument: 'Loader'
   ```

   Those seven lines hold the story's bug and most of the table in one run. Note that `quiet_to` is the only time value that survived. If you see something else: `ModuleNotFoundError: yaml` means you ran the script with the system `python3` and not `"$VPY"`. A heredoc that produced an empty file means the `EOF` line was indented, so paste it again with `EOF` at the start of its line.

3. **Tabs and comments.** [[learn/first-pipeline-gitlab-ci-and-jenkins|Delivery 02]] exercise 9 already drills the tab error, so this is a reminder, and it makes the `tab.yaml` fixture that exercise 6 reuses.

   ```bash
   [ "$PWD" = "$WORK" ] || { echo "not in WORK" >&2; false; } && printf 'service: notifier\nlimits:\n\tretries: 3\n' > tab.yaml
   printf 'a: x # c\nb: x#c\n' > "${WORK:?}/comment.yaml"
   "$VPY" -I types_dump.py tab.yaml; echo "exit=$?"
   "$VPY" -I types_dump.py comment.yaml
   ```

   Expected output:

   ```text
   tab.yaml: while scanning for the next token
   found character '\t' that cannot start any token
     in "<unicode string>", line 3, column 1:
       	retries: 3
       ^
   exit=1
   a                        str        'x'
   b                        str        'x#c'
   ```

   If the tab file parses, your `printf` turned `\t` into spaces; check with `od -c tab.yaml | head`.

4. **Duplicate keys, and which key wins beside a merge.** First see the silent version, then the strict one.

   ```bash
   [ "$PWD" = "$WORK" ] || { echo "not in WORK" >&2; false; } && printf 'service: notifier\nreplicas: 2\nreplicas: 3\n' > dup.yaml
   cat > "${WORK:?}/merge.yaml" <<'EOF'
   defaults: &defaults
     retries: 3
     timeout: 10
   notifier:
     <<: *defaults
     timeout: 30
   EOF
   "$VPY" -I -c 'import sys, yaml; print(yaml.safe_load(open(sys.argv[1])))' dup.yaml
   "$VPY" -I types_dump.py dup.yaml; echo "exit=$?"
   "$VPY" -I types_dump.py merge.yaml
   ```

   Expected output:

   ```text
   {'service': 'notifier', 'replicas': 3}
   dup.yaml: duplicate key 'replicas'
     in "<unicode string>", line 3, column 1:
       replicas: 3
       ^
   exit=1
   defaults.retries         int        3
   defaults.timeout         int        10
   notifier.retries         int        3
   notifier.timeout         int        30
   ```

   Plain `safe_load` returns 3 with no warning, and the strict loader names the key and the line. In the merge file, `notifier.timeout` is 30, so the explicit key beside `<<` won. If you see something else: `notifier.timeout` of 10 would mean your parser puts merged keys last, which is worth knowing about that parser. Check its documentation.

5. **Block scalars in a script slot.** Print the value, not the file. The chomping forms `|-` and `|+` are in Delivery 02 exercise 9, so only the fold is repeated here.

   ```bash
   [ "$PWD" = "$WORK" ] || { echo "not in WORK" >&2; false; } && cat > ci.yaml <<'EOF'
   literal:
     script: |
       echo one
       echo two
   folded:
     script: >
       echo one
       echo two
   joined: >
     apt-get update &&
     apt-get install -y curl
   EOF
   "$VPY" -I types_dump.py ci.yaml
   ```

   Expected output:

   ```text
   literal.script           str        'echo one\necho two\n'
   folded.script            str        'echo one echo two\n'
   joined                   str        'apt-get update && apt-get install -y curl\n'
   ```

   `folded.script` is one command line that tells `echo` to print three words (`one echo two`), which is the failure to remember. `joined` is the legitimate use of `>`: one long command written over several lines.

6. **The scalar audit, and a miss on purpose.** The script is stdlib only. Read its limits in the docstring before you run it.

   ```bash
   [ "$PWD" = "$WORK" ] || { echo "not in WORK" >&2; false; } && cat > scalar_audit.py <<'EOF'
   #!/usr/bin/env python3
   """Report YAML plain scalars that different parsers may type differently.

   This is a line scanner, not a YAML parser. A clean run is not proof that a
   file is safe. Flow collections, multi-line scalars and unusual keys are not
   inspected. Exit 0: nothing to fix. Exit 1: at least one warning or error.
   Exit 2: a file could not be read.
   """
   from __future__ import annotations

   import argparse
   import re
   import sys
   from pathlib import Path

   RULES = (
       ("BOOL", re.compile(r"(?i)(y|n|yes|no|on|off)"),
        "bool in YAML 1.1 (PyYAML 6.0.3 keeps y and n as text); text in YAML 1.2. Quote it."),
       ("TIME", re.compile(r"[-+]?\d+(:\d{1,2})+(\.\d*)?"),
        "base-60 in YAML 1.1: PyYAML reads 22:30 as 1350 but 02:00 as text. Quote it."),
       ("OCTAL", re.compile(r"[-+]?0o?[0-7]+"),
        "octal in YAML 1.1 (0644 is 420), decimal or text elsewhere. Quote it, or write the decimal."),
       ("ZERO", re.compile(r"[-+]?\d+\.\d*0"),
        "float with a trailing zero: 1.10 is read as 1.1. Quote a version."),
       ("EXP", re.compile(r"[-+]?\d+(\.\d*)?[eE][-+]?\d+"),
        "float in YAML 1.2, text in PyYAML 6.0.3. Quote it if it is a code."),
       ("DATE", re.compile(r"\d{4}-\d{2}-\d{2}([ Tt].*)?"),
        "date or timestamp object in PyYAML. Quote it if it is a label."),
   )
   ITEM = re.compile(r"^-(\s+|$)")
   KEY = re.compile(r"""^(?P<key>"[^"]*"|'[^']*'|[^\s'"#\[\]{}&*!|>%@`,-][^:#]*?|<<)\s*:(?:\s+(?P<val>.*))?$""")
   BLOCK = re.compile(r"^[|>][-+0-9]*$")
   COMMENT = re.compile(r"\s#.*$")


   def indent_of(line: str) -> int:
       return len(line) - len(line.lstrip(" \t"))


   def audit(path: Path, show_info: bool) -> tuple[list[str], int]:
       out: list[str] = []
       bad = 0
       skip_above: int | None = None
       for no, raw in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
           stripped = raw.strip()
           lead = raw[: indent_of(raw)]
           if "\t" in lead:
               out.append(f"{path}:{no}: [TAB] tab in indentation; YAML allows spaces only")
               bad += 1
               continue
           if skip_above is not None:
               if not stripped or indent_of(raw) > skip_above:
                   continue
               skip_above = None
           if not stripped or stripped.startswith("#") or stripped in ("---", "..."):
               continue
           rest = stripped
           while ITEM.match(rest):
               rest = ITEM.sub("", rest, count=1)
           m = KEY.match(rest)
           val = (m.group("val") or "") if m else (rest if rest != stripped else "")
           if m and m.group("key") == "<<" and show_info:
               out.append(f"{path}:{no}: [MERGE] merge key; explicit keys beside it win")
           val = COMMENT.sub("", val).strip()
           if val.startswith("&") and show_info:
               out.append(f"{path}:{no}: [ANCHOR] anchor {val.split()[0]}")
           val = re.sub(r"^&\S+\s*", "", val)
           if BLOCK.match(val):
               skip_above = indent_of(raw)
               continue
           if val.startswith("!") and show_info:
               out.append(f"{path}:{no}: [TAG] explicit tag {val.split()[0]}; check your loader accepts it")
               continue
           if not val or val[0] in "\"'[{*&!":
               continue
           for code, pattern, why in RULES:
               if pattern.fullmatch(val):
                   out.append(f"{path}:{no}: [{code}] {val}: {why}")
                   bad += 1
                   break
       return out, bad


   def main() -> int:
       ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
       ap.add_argument("files", nargs="+", type=Path)
       ap.add_argument("--no-info", action="store_true", help="hide anchor, merge and tag notes")
       args = ap.parse_args()
       total = 0
       unreadable = 0
       for f in args.files:
           try:
               lines, bad = audit(f, not args.no_info)
           except (OSError, UnicodeDecodeError) as err:
               print(f"{f}: cannot read: {err}", file=sys.stderr)
               unreadable += 1
               continue
           for line in lines:
               print(line)
           sys.stdout.flush()
           total += bad
       if unreadable:
           return 2
       print(f"{total} finding(s)" if total else "no findings (this is not proof: see the limits)", file=sys.stderr)
       return 1 if total else 0


   if __name__ == "__main__":
       sys.exit(main())
   EOF

   cat > "${WORK:?}/audit-fixture.yaml" <<'EOF'
   service: notifier
   quiet_from: 22:30
   quiet_to: 06:00
   version: 1.10
   file_mode: 0644
   country: NO
   regions: [NO, SE]
   released: 2026-12-03
   label: "no"
   note: plain text # no
   defaults: &defaults
     retries: 3
   notifier:
     <<: *defaults
     steps:
       - yes
       - !!str 12
     script: |
       echo on
       echo 22:30
   EOF

   python3 -I scalar_audit.py audit-fixture.yaml; echo "exit=$?"
   python3 -I scalar_audit.py --no-info audit-fixture.yaml tab.yaml 2>&1 | tail -n 4
   "$VPY" -I types_dump.py audit-fixture.yaml | grep 'regions\[0\]'
   ```

   Expected output:

   ```text
   audit-fixture.yaml:2: [TIME] 22:30: base-60 in YAML 1.1: PyYAML reads 22:30 as 1350 but 02:00 as text. Quote it.
   audit-fixture.yaml:3: [TIME] 06:00: base-60 in YAML 1.1: PyYAML reads 22:30 as 1350 but 02:00 as text. Quote it.
   audit-fixture.yaml:4: [ZERO] 1.10: float with a trailing zero: 1.10 is read as 1.1. Quote a version.
   audit-fixture.yaml:5: [OCTAL] 0644: octal in YAML 1.1 (0644 is 420), decimal or text elsewhere. Quote it, or write the decimal.
   audit-fixture.yaml:6: [BOOL] NO: bool in YAML 1.1 (PyYAML 6.0.3 keeps y and n as text); text in YAML 1.2. Quote it.
   audit-fixture.yaml:8: [DATE] 2026-12-03: date or timestamp object in PyYAML. Quote it if it is a label.
   audit-fixture.yaml:11: [ANCHOR] anchor &defaults
   audit-fixture.yaml:14: [MERGE] merge key; explicit keys beside it win
   audit-fixture.yaml:16: [BOOL] yes: bool in YAML 1.1 (PyYAML 6.0.3 keeps y and n as text); text in YAML 1.2. Quote it.
   audit-fixture.yaml:17: [TAG] explicit tag !!str; check your loader accepts it
   7 finding(s)
   exit=1
   audit-fixture.yaml:8: [DATE] 2026-12-03: date or timestamp object in PyYAML. Quote it if it is a label.
   audit-fixture.yaml:16: [BOOL] yes: bool in YAML 1.1 (PyYAML 6.0.3 keeps y and n as text); text in YAML 1.2. Quote it.
   tab.yaml:3: [TAB] tab in indentation; YAML allows spaces only
   8 finding(s)
   regions[0]               bool       False
   ```

   The summary line goes to standard error, which is why it appears before `exit=1` in the first run, and why the second command, with `2>&1`, ends on `8 finding(s)` (seven from the fixture plus the tab). The TIME warning on `06:00` (line 3) is deliberate: PyYAML keeps that value as text, but the audit flags the unquoted pair so the two values stay consistent. Look at what is missing. Line 7, `regions: [NO, SE]`, produced no finding, and the type dump on the last line shows `regions[0]` is `False`. `yamllint` does catch this one (exercise 9). Line 10's `# no` comment and line 9's quoted `"no"` were correctly ignored, and the `echo on` and `echo 22:30` lines inside the block scalar were skipped, which is the point of the block-skipping rule. The `7 finding(s)` count covers the warnings (and any tab); the anchor, merge and tag notes are information and do not count. If you see something else: a `Traceback` with `re.error` means the heredoc lost a character in the long `KEY` line; paste it again. An empty output means the file was written with an indented `EOF`.

7. **Stdlib alternatives for files you own.** `json` with a hook that rejects repeated keys, and `tomllib`.

   ```bash
   [ "$PWD" = "$WORK" ] || { echo "not in WORK" >&2; false; } && cat > alt.py <<'EOF'
   import json
   import tomllib


   def no_dups(pairs):
       d = {}
       for k, v in pairs:
           if k in d:
               raise ValueError(f"duplicate key {k!r}")
           d[k] = v
       return d


   print(json.loads('{"replicas": 2, "replicas": 3}'))
   try:
       json.loads('{"replicas": 2, "replicas": 3}', object_pairs_hook=no_dups)
   except ValueError as err:
       print("json:", err)
   print(json.loads('{"quiet_from": "22:30", "mode": 420, "version": "1.10"}'))
   for text in ('quiet_from = "22:30"\nversion = "1.10"\nmode = 0o644', "quiet_from = 22:30:00", "a = 1\na = 2", "mode = 0644"):
       try:
           print(repr(text), "->", tomllib.loads(text))
       except tomllib.TOMLDecodeError as err:
           print(repr(text), "-> TOMLDecodeError:", err)
   EOF
   python3 -I alt.py
   ```

   Expected output:

   ```text
   {'replicas': 3}
   json: duplicate key 'replicas'
   {'quiet_from': '22:30', 'mode': 420, 'version': '1.10'}
   'quiet_from = "22:30"\nversion = "1.10"\nmode = 0o644' -> {'quiet_from': '22:30', 'version': '1.10', 'mode': 420}
   'quiet_from = 22:30:00' -> {'quiet_from': datetime.time(22, 30)}
   'a = 1\na = 2' -> TOMLDecodeError: Cannot overwrite a value (at end of document)
   'mode = 0644' -> TOMLDecodeError: Expected newline or end of document after a statement (at line 1, column 9)
   ```

   Standard `json` also keeps the last duplicate until you add the hook. TOML refuses the repeated key and the leading-zero octal, and still turns a bare `22:30:00` into a time object, so it removes a class of traps and not all of them. If you see something else: `ModuleNotFoundError: tomllib` means Python is older than 3.11.

8. **Check types and a time pattern.** This is the story's fix, built: the parsed data is compared against an expected-types list, and the two time fields must also match `HH:MM`. It reuses the strict loader from exercise 2 and needs the venv.

   ```bash
   [ "$PWD" = "$WORK" ] || { echo "not in WORK" >&2; false; } && cat > schema_check.py <<'EOF'
   #!/usr/bin/env python3
   """Check parsed YAML against a list of expected types and an HH:MM pattern.

   Needs PyYAML (pin it) and types_dump.py in the same directory.
   Exit 0: every file matches. Exit 1: at least one problem. Exit 2: usage or unreadable file.
   """
   from __future__ import annotations

   import datetime
   import re
   import sys
   from pathlib import Path

   import yaml

   sys.path.insert(0, str(Path(__file__).resolve().parent))
   from types_dump import StrictLoader  # noqa: E402

   EXPECTED: dict[str, type] = {
       "service": str,
       "quiet_from": str,
       "quiet_to": str,
       "version": str,
       "file_mode": str,
       "country": str,
       "released": datetime.date,
   }
   HHMM = re.compile(r"^[0-2][0-9]:[0-5][0-9]$")
   TIME_KEYS = ("quiet_from", "quiet_to")


   def check(path: str) -> list[str]:
       data = yaml.load(Path(path).read_text(encoding="utf-8"), Loader=StrictLoader)
       if not isinstance(data, dict):
           return [f"{path}: top level is {type(data).__name__}, expected a mapping"]
       problems = []
       for key, want in EXPECTED.items():
           if key not in data:
               problems.append(f"{path}: {key}: missing")
           elif type(data[key]) is not want:
               got = type(data[key]).__name__
               problems.append(f"{path}: {key}: expected {want.__name__}, got {got} {data[key]!r}")
       for key in TIME_KEYS:
           value = data.get(key)
           if isinstance(value, str) and not HHMM.match(value):
               problems.append(f"{path}: {key}: {value!r} does not match HH:MM")
       for key in sorted(data.keys() - EXPECTED.keys()):
           problems.append(f"{path}: {key}: unknown key")
       return problems


   def main(argv: list[str]) -> int:
       if len(argv) < 2:
           print("usage: schema_check.py FILE [FILE ...]", file=sys.stderr)
           return 2
       problems: list[str] = []
       for path in argv[1:]:
           try:
               problems += check(path)
           except (OSError, yaml.YAMLError) as err:
               print(f"{path}: {err}", file=sys.stderr)
               return 2
       for line in problems:
           print(line)
       return 1 if problems else 0


   if __name__ == "__main__":
       sys.exit(main(sys.argv))
   EOF

   cat > "${WORK:?}/good.yaml" <<'EOF'
   service: notifier
   quiet_from: "22:30"
   quiet_to: "06:00"
   version: "1.10"
   file_mode: "0644"
   country: "NO"
   released: 2026-12-03
   EOF
   sed 's/"22:30"/"2230"/' "${WORK:?}/good.yaml" > "${WORK:?}/shortform.yaml"

   "$VPY" -I schema_check.py cfg.yaml good.yaml shortform.yaml; echo "exit=$?"
   ```

   Expected output:

   ```text
   cfg.yaml: quiet_from: expected str, got int 1350
   cfg.yaml: version: expected str, got float 1.1
   cfg.yaml: file_mode: expected str, got int 420
   cfg.yaml: country: expected str, got bool False
   shortform.yaml: quiet_from: '2230' does not match HH:MM
   exit=1
   ```

   The original config fails on the four values the story's quotes were protecting, `good.yaml` passes, and `shortform.yaml` shows why a type alone is not enough: `"2230"` is a string and still wrong, so only the pattern catches it. In CI the non-zero exit fails the job, and the key and value are in the log. If you see something else: `ModuleNotFoundError: types_dump` means the two scripts are not in the same directory.

9. **Optional: lint with `yamllint` and see what it adds.** Choose a version yourself: look up the current release on PyPI, set `YAMLLINT_VERSION` to it, and record it in your requirements file. This page does not pin one because it did not run `yamllint`. Rule names and message text below are illustrative: check the rule list of the version you install.

   ```bash
   if [ -n "${YAMLLINT_VERSION:-}" ]; then
     "$VPY" -m pip install --quiet "yamllint==${YAMLLINT_VERSION}"
   else
     echo "set YAMLLINT_VERSION to a release you looked up, then rerun" >&2
   fi
   [ "$PWD" = "$WORK" ] || { echo "not in WORK" >&2; false; } && cat > .yamllint.yaml <<'EOF'
   extends: default
   rules:
     truthy:
       allowed-values: ["true", "false"]
       level: error
       check-keys: false
     octal-values:
       forbid-implicit-octal: true
     key-duplicates: enable
     document-start: disable
     line-length: disable
   EOF
   "$VPY" -m yamllint -c .yamllint.yaml cfg.yaml dup.yaml audit-fixture.yaml; echo "exit=$?"
   ```

   Expected output (illustrative, wording and columns differ by version):

   ```text
   cfg.yaml
     5:12      error    forbidden implicit octal value "0644" (octal-values)
     6:10      error    truthy value should be one of [false, true] (truthy)

   dup.yaml
     3:1       error    duplicate of key "replicas" (key-duplicates)

   audit-fixture.yaml
     5:12      error    forbidden implicit octal value "0644" (octal-values)
     6:10      error    truthy value should be one of [false, true] (truthy)
     7:11      error    truthy value should be one of [false, true] (truthy)
     10:18     warning  too few spaces before comment (comments)
     16:7      error    truthy value should be one of [false, true] (truthy)

   exit=1
   ```

   The config sets `level: error` on `truthy` because the default config uses `warning`, and a warning does not fail the run unless you pass `--strict`. Look at `audit-fixture.yaml` line 7. The `truthy` rule checks plain scalars inside flow collections, so it should report the `[NO, SE]` value that the stdlib audit missed on purpose, which is a good reason to run both. Not verified: that your pinned version does the same, so check its rule documentation. The rule list does not appear to include a check for a base-60 time or a trailing-zero float, so `22:30` and `1.10` should still pass `yamllint`. If they do, that is the gap the audit, the type dump and the exercise 8 check fill. If you see something else: rule names in the config that your version does not know make `yamllint` stop with a configuration error, so remove the one it names. A `No module named yamllint` means the install did not run.

10. **Optional: let the consumer have the last word.** A Deployment with a number in a string slot and a misspelt field. This needs `kubeconform` and a `kind-lab` cluster. The commands fail loudly when either is missing, and the cluster call is a server-side dry run pinned to the lab context.

    ```bash
    [ "$PWD" = "$WORK" ] || { echo "not in WORK" >&2; false; } && cat > deploy.yaml <<'EOF'
    apiVersion: apps/v1
    kind: Deployment
    metadata:
      name: notifier
    spec:
      replicas: 1
      selector:
        matchLabels:
          app: notifier
      template:
        metadata:
          labels:
            app: notifier
        spec:
          containers:
            - name: notifier
              image: registry.example.com/notifier:dev
              imagePullPolice: IfNotPresent
              env:
                - name: PORT
                  value: 8080
    EOF
    command -v kubeconform >/dev/null && kubeconform -strict -summary deploy.yaml || echo "kubeconform not found or it reported a problem" >&2
    if kubectl config get-contexts -o name | grep -qx kind-lab; then
      kubectl --context kind-lab apply --dry-run=server -f deploy.yaml
    else
      echo "no kind-lab context; skipping the server-side dry run" >&2
    fi
    ```

    Expected result (illustrative): `kubeconform` should report the file invalid in strict mode, naming `imagePullPolice` as an additional property and the `value` as the wrong type, and the dry run should be refused by the API with a type error about the `env` value. The wording differs by version. Fix both lines (`imagePullPolicy`, `value: "8080"`) and run again to see them pass. If you see something else: if the dry run is accepted, your API server is lenient about the number for your version, so record that and keep the quoted string anyway. `kubeconform` needs schemas and may fetch them from the network, so check its documentation if it complains about a missing schema.

11. **Write down which layers run where.** This is the decision record from the story, as a template to fill from your own results.

    ```bash
    [ "$PWD" = "$WORK" ] || { echo "not in WORK" >&2; false; } && cat > yaml-checks.md <<'EOF'
    # YAML checks: which layer runs where

    | Layer | Tool and pinned version | Runs in | Catches | Known misses | False-positive budget |
    | ----- | ----------------------- | ------- | ------- | ------------ | --------------------- |
    | Style |                         |         |         |              |                       |
    | Parse |                         |         |         |              |                       |
    | Types |                         |         |         |              |                       |
    | Meaning |                       |         |         |              |                       |

    Files read by Python tools:
    Files read by Helm or kubectl:
    Machine-written files (JSON or TOML?):
    A new rule needs: a file in this repository that it would have caught.
    Parser edition checked for Helm and kubectl (version, date):
    EOF
    head -n 3 yaml-checks.md
    ```

    Expected output:

    ```text
    # YAML checks: which layer runs where

    | Layer | Tool and pinned version | Runs in | Catches | Known misses | False-positive budget |
    ```

    Fill it from exercises 2 to 10. A layer you did not run stays empty with its reason written in. If you see something else: an empty file means the `EOF` line was indented.

12. **Clean up.** Remove only the temporary directory this lesson made, and only if it sits directly under the temp root.

    ```bash
    cd "$HOME" || echo "cannot leave the workspace" >&2
    TMPBASE="${TMPDIR:-/tmp}"
    TMPBASE="${TMPBASE%/}"
    case "${WORK:-}" in
      *..*) echo "WORK contains '..'; not removing anything" >&2 ;;
      "$TMPBASE"/tmp.*|/tmp/tmp.*) [ -d "$WORK" ] && rm -rf "$WORK" ;;
      *) echo "WORK is not a mktemp path under the temp root; not removing anything" >&2 ;;
    esac
    unset WORK VPY TMPBASE YAMLLINT_VERSION
    ```

    Expected output: none. If you see something else: the guard message means `WORK` is empty in this shell or outside the temp root, so delete the directory from exercise 1 by hand. If you ran exercise 10 against `kind-lab`, nothing was created, because it was a dry run.

## Common mistakes

- Reading a clean audit as a pass. The audit is a line scanner. A flow-style list, a multi-line scalar or an odd key defeats it, and the type dump is the check that reports what the parser decided. `yamllint` covers the flow-list case.
- Assuming the PyYAML result is the answer for Helm and `kubectl`. They are Go programs. Run the consumer, or a dry run, and write down which edition each version follows once you have looked it up.
- Quoting one value in a group and not the others. `quiet_from: "22:30"` beside `quiet_to: 06:00` works until someone changes the first, and the second is only safe by accident.
- Letting a service fall back to a default on a value it cannot parse. Fail at startup with the key and the value, and log it at error level.
- Calling `yaml.load` on a file you do not own, or on one you do. Use `safe_load` or a strict subclass of the safe loader.
- Turning on every `yamllint` rule on day one. The rules people argue with are the ones that get bypassed, and the hook goes with them.
- Treating an integer where a string belongs as a style problem. It is a type error, and a schema is the layer that owns it.
- Writing a mode as a bare `0644` in a file that crosses tools. Check what each reader makes of it, or write the decimal with a comment.

## Check your understanding

1. In the story, why did `06:00` survive the quote removal and `22:30` not?
2. Why can the PyYAML type dump pass while a Helm render of the same values changes a type?
3. A teammate wants the audit to fail the build whenever it prints a line. What are two reasons to make the TAB and BOOL findings blocking and the ANCHOR and MERGE notes informational?
4. What does `>` do to a two-line `script:` value, and when is that behaviour what you want?
5. Name a trap that `yamllint` cannot see and the layer that does see it.
6. Why does `tomllib` not make the problem go away?

> [!question]- Answers
>
> 1. PyYAML reads a plain value like `22:30` as a base-60 number because it starts with a non-zero digit, so it became 1350. A value starting with `0`, such as `06:00`, does not match that rule and stays text. That rule comes from the YAML 1.1 integer and float definitions, which PyYAML implements, and this was run here with PyYAML 6.0.3.
> 2. They are different parsers. PyYAML implements YAML 1.1 rules, and Helm and `kubectl` use Go libraries whose edition and quirks differ and depend on version. The PyYAML job is a stand-in. Run `helm lint --strict`, a values schema or a server-side dry run to see what the real consumer does.
> 3. TAB and BOOL describe a file that is wrong or likely wrong now, and a person can fix each with a small edit. Anchors and merge keys are legitimate and common, so blocking on them creates the false positives that make people bypass the check. They are worth a note for review because they hide where a value came from.
> 4. It folds a single newline into a space, so two commands become one line. It is what you want for one long command written over several lines, such as an `apt-get` line with `&&`.
> 5. A time or version written as a plain scalar, such as `22:30` or `1.10`, because no style rule targets it. A schema that says the field is a string, applied to the parsed data, or the consumer refusing a wrong type at load, sees it.
> 6. It rejects duplicates and leading-zero octal, but reads a bare `22:30:00` as a time and `1.10` as a float. Switching format removes some traps and adds the format's own, and it does not change what a consumer does with a wrong type.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/profiling-a-slow-python-script-in-a-lab|Career 51: Profiling a slow Python script in a lab: cProfile, sampling and a text flame graph]]. Next optional lesson: [[learn/time-zones-and-timestamps-for-operators|Career 53: Timestamps for operators: UTC, epoch, ISO 8601 and clock skew in a lab]].

Related reading: [[learn/helm-chart-authoring-schema-dependencies-and-tests|Kubernetes 08]] for `values.schema.json` and `helm lint --strict`, [[patterns/helm-chart-ci-quality-gates]] for putting the layers into a pipeline, [[learn/reading-and-debugging-a-ci-pipeline-casebook|Career 44]] for the line scanner this lesson did not repeat and why its limits were accepted, [[standards/ci-pipeline-standard]] for what a pipeline gate should do, [[learn/safe-bash-scripts|Scripting 02]] for the shell habits the exercises use, and [[learn/writing-a-safe-change-plan|Career 09]] for turning a check you trust into a change you can ship.

## Sources

- YAML 1.1 specification (https://yaml.org/spec/1.1/): the implicit types for booleans, integers including octal and base 60, floats, timestamps and the merge key.
- YAML 1.2.2 specification (https://yaml.org/spec/1.2.2/): the core schema, block scalars with indentation indicators, and anchors and aliases.
- PyYAML documentation (https://pyyaml.org/wiki/PyYAMLDocumentation): `safe_load`, loaders and the tag resolution used here. Tested with PyYAML 6.0.3.
- Python documentation, `tomllib` (https://docs.python.org/3/library/tomllib.html) and `json` (https://docs.python.org/3/library/json.html): `object_pairs_hook`, and read-only TOML parsing from Python 3.11.
- yamllint documentation (https://yamllint.readthedocs.io/): rule names and options such as `truthy`, `key-duplicates` and `octal-values`, for the version you pin.
- kubeconform repository (https://github.com/yannh/kubeconform): `-strict`, `-summary` and how schemas are fetched.
- Kubernetes documentation, ConfigMaps and defining environment variables (https://kubernetes.io/docs/concepts/configuration/configmap/ and https://kubernetes.io/docs/tasks/inject-data-application/define-environment-variable-container/): string values for `env`, and `defaultMode` and its decimal form in JSON.

The sources were not re-checked on 2026-12-03.

## Related

- [[learn/first-pipeline-gitlab-ci-and-jenkins]]
- [[learn/python-for-ops]]
- [[learn/reading-and-debugging-a-ci-pipeline-casebook]]
- [[learn/helm-chart-authoring-schema-dependencies-and-tests]]
