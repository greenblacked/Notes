---
title: "Career 48: Regular expressions for operators without the footguns"
description: "Anchors, greedy and lazy matching, grep -E against PCRE, a catastrophic backtracking demo, generated test samples and when to reach for a parser instead."
type: guide
tags:
  - learning
  - linux
  - observability
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: junior-middle (the backtracking section is middle) | Time: about 4 h | You need: [[learn/text-and-data-tools|Linux 03: Text and data tools: grep, sed, awk, find, regex, jq and yq]] and [[learn/python-for-ops|Scripting 03: Python for ops]] | Lab: Option A, the Ubuntu LTS VM from [[learn/lab-setup|Start 01: Set up your lab]]; standard-library Python, GNU grep, sed and awk only, no installs, no containers

> [!info] What was run, and what only read
> The scripts and commands in this lesson were run once while writing it, on one Linux host with Python 3.13.18, GNU grep 3.11, GNU sed 4.9 and mawk 1.3.4. Behaviour that depends on those versions is marked, and every timing is illustrative: yours will differ by a factor, though the shape (each extra character roughly doubling the time) should not. Not run, only read: macOS and BSD `grep`, `gawk` (the awk your host has may be a different one), Python versions before 3.13, and the RE2 and Rust `regex` engines. Check the manual pages and documentation in Sources for the versions you actually run. This lesson uses no `kubectl` or `helm`, so the `kind-lab` context rule does not apply.

> [!warning] Scope: files you make, nothing real
> Everything here runs on files the lesson generates in a throwaway `mktemp -d` directory. Do not point `sed -i` at a real configuration file while you are learning, and do not paste real log lines containing tokens or customer data into a regex tester, whether online or local. The team in the story is invented, as are its logs and its config.

A regular expression is a tiny program written in a dense notation, and it is run by an engine whose rules differ from tool to tool. Most trouble comes from one of three gaps: what the author thought the pattern matched against what it matched, which tool actually ran it, and how long it can take on input nobody tried. This lesson is about closing those gaps with evidence. The syntax tables live in [[learn/text-and-data-tools|Linux 03]] and are not repeated here, so if `[^"]*` or `(?:...)` looks unfamiliar, go back there first.

The team in this lesson is invented: three engineers who run a small order service and its log pipeline. Their week went badly in three separate ways, and none of the three was a hard problem. The first was an alert. A check scanned request logs for server errors with `status=5[0-9][0-9]` and paged the on-call engineer for a log line whose `status=200` was fine and whose `upstream_status=503` was somebody else's problem. The pattern was unanchored, so it matched the tail of a different field name. The page was a nuisance, and the nuisance taught nobody anything, so the pattern stayed.

The second was an edit. Someone moving a service to a new port ran `sed -i 's/port.*=.*/port = 9090/' app.conf` and read the first line of the diff. The command had also rewritten `support_port` into `support`, because `port` appeared inside it, and flattened a `port_range` line that something else read. The service started and the damage showed up two days later in a different component.

The third was a stall. A small log parser that sat between the application and the log store validated one field with `^(\w+\s?)*$`. At about two in the morning a single malformed message arrived, a long run of letters ending in an exclamation mark, and the parser went to one hundred percent CPU on that one line and stopped reading. The pipeline backed up behind it. There was nothing wrong with the load. One line, matched against one innocent-looking pattern, was holding up everything behind it.

They agreed on one rule for the following week: no regex goes into an alert, a script or a parser until it has been run against samples that include the lines it must reject, in the tool that will really run it, with a time limit. This lesson follows that week and then has you rebuild its tests on your own machine.

## What you will learn

- How anchors, word boundaries and line boundaries decide what a pattern matches, and why `search`, `match` and `fullmatch` give different answers in Python.
- How greedy and lazy quantifiers differ, why POSIX ERE has no lazy form, and what to write instead.
- How the same pattern behaves under `grep -E`, `grep -P`, `sed -E`, `awk` and Python, and how to find out before a script goes to another host.
- What catastrophic backtracking is, how to reproduce and measure it, and the order in which to reach for fixes.
- How to test a pattern with seeded, generated positives and negatives, expected counts, a time limit and a doubling check.
- Where the line sits between a pattern and a parser, for log lines, config files and structured formats.

## Anchors, boundaries and "what did it match"

A pattern with no anchors finds a match anywhere in the line. That is usually what you want when searching and almost never what you want when deciding. The first incident was exactly this: `status=5[0-9][0-9]` is satisfied by `upstream_status=503` because the substring `status=503` is right there.

There are three tools for saying where a match may start and end, and each has a cost.

An anchor, `^` and `$`, ties the match to the line start and end. A boundary, `\b`, ties it to the edge of a word, meaning a place where a word character (letter, digit, underscore) meets a non-word character. A delimiter in the pattern itself, such as `(^| )status=` and `( |$)`, spells out the separator you expect. The boundary is shortest and has one trap: `_` is a word character, so `\bstatus=` does not match inside `upstream_status=` (good), but it also would not match `x_status=` where that was intended. GNU `grep -E` accepts `\b` (measured here: `\bwarn\b` does not match `warning`), though POSIX does not define it, so a script that must run on every host should spell the delimiter out.

The config file of the second incident shows the same idea for keys.

```text
port = 8080
  port=8081
# port = 9000
support_port = 7000
port_range = 1000-2000
url = http://h/p#frag
port = 8082 # inline note
```

`port\s*=` matches five of the seven lines, including the comment and `support_port`. Adding `^` gets two, and loses the indented `port=8081` line. Allowing leading whitespace with `^[[:space:]]*port[[:space:]]*=` gets three. Whether the indented line should count is a decision about the file format, not a regex question, and the team made it explicitly: this config tool ignores leading whitespace, so the pattern allows it, and the comment line starts with `#` so it is correctly excluded by the anchor. If your tool treated indentation as nesting, the answer would be the other way round.

Python adds a second layer, because its functions differ in how much of the string they have to match.

| Call                     | Where the match must start | Must it reach the end? |
| ------------------------ | -------------------------- | ---------------------- |
| `re.search(p, s)`        | Anywhere                   | No                     |
| `re.match(p, s)`         | The start of the string    | No                     |
| `re.fullmatch(p, s)`     | The start of the string    | Yes, the whole string  |
| `grep` (any mode)        | Anywhere in the line       | No                     |
| PromQL `=~` (Prometheus) | The start of the label     | Yes (fully anchored)   |

The last row is the opposite of the grep row, and it is a real source of confusion: in [[learn/promql-for-alert-rules-and-recording-rules|Observability 04]] the matcher `code=~"5.."` matches `500` and not `1500`, while `grep '5..'` would match both. A pattern that is correct in one tool can be wrong in the next for exactly this reason, with no syntax error to warn you.

One more Python trap is worth knowing before you meet it in production. `$` matches at the end of the string and also just before a final newline, so `re.search(r"a$", "a\n")` is true. A log line read with `readline()` still carries its newline, and a `$`-anchored check will happily accept it. `re.fullmatch(r"a", "a\n")` is false, and so is `re.search(r"a\Z", "a\n")`. Exercise 1 prints all of these.

Their fix was small and worth copying: when the pattern is deciding whether a whole field or line is valid, use `fullmatch` (or `^...$` after stripping the newline yourself) and say so in a comment. When it is searching, `search` is right and the pattern needs delimiters rather than anchors. They never use `re.match` in new code, since it is a half-anchor that reads like a full one.

## Greedy, lazy and what to write instead

[[learn/text-and-data-tools|Linux 03]] shows the basic case, `<b>.*</b>` against `<b>a</b><b>c</b>`. This section is about what to do when you are not in a tool that has the lazy form.

A greedy quantifier takes as much as it can and gives characters back only when the rest of the pattern fails. A lazy one, written `*?` or `+?`, takes as little as it can and extends only when it must. Lazy quantifiers belong to PCRE and Python, and to JavaScript, Perl and others. POSIX ERE, which is what `grep -E`, `sed -E` and `awk` use, does not have them, and the behaviour when you write one anyway is the unpleasant part. `grep -E 'a+?b'` is accepted without an error, where the `?` is applied to `a+`, making it optional (POSIX leaves stacked quantifiers undefined; GNU accepts them), so the result is greedy and silently different from what you meant. The same thing happened to a log-scrubbing command the team tried later, `sed -E 's/".*?"/"X"/g'`: it was accepted and behaved greedily.

```text
ts=1 msg="disk full" path="/var/log/a" user="bob"

sed -E 's/".*"/"X"/'          ->  ts=1 msg="X"
sed -E 's/".*?"/"X"/g'        ->  ts=1 msg="X"
sed -E 's/"[^"]*"/"X"/g'      ->  ts=1 msg="X" path="X" user="X"
```

The portable substitute is the negated character class: instead of "any characters, but as few as possible, then a quote", write "any characters that are not a quote, then a quote". `"[^"]*"` cannot run past the closing quote because it is not allowed to consume one. It works in every dialect, and it is also faster in backtracking engines, because there is only one way to match each character.

It fails when the delimiter can legitimately appear inside the value. A message such as `say \"hi\" now`, with escaped quotes inside the quoted field, is cut into pieces by `"[^"]*"`. Python's `findall` returns `'"say \\"'`, `'" now"'` and `'"y"'` for `msg="say \"hi\" now" x="y"`. The pattern that handles it says: a quote, then any number of either an escaped character or a character that is neither a quote nor a backslash, then a quote.

```text
"(\\.|[^"\\])*"
```

That form is valid in ERE, PCRE and Python alike (measured in `grep -E`, `sed -E` and Python, all giving `"say \"hi\" now"` and `"y"`). Note that the alternation inside a repeated group is a nested quantifier of a kind, and it is safe here only because the two alternatives cannot match the same character: `\\.` starts with a backslash and `[^"\\]` excludes it. That property, that each character can be consumed in only one way, is the whole story of the next section.

The rule they settled on: choose the form by the dialect the script must run in. A script that only ever runs under Python or `grep -P` may use lazy quantifiers where they read most clearly. A shell one-liner that might be pasted onto a host with a different `grep`, or into `sed`, uses the negated class or the escape-aware form, and it never writes `*?` in ERE at all, because there it fails silently.

## The same pattern, different tool

[[learn/text-and-data-tools|Linux 03]] has the dialect table. What it cannot show you is how often the difference is silent. This is a matrix produced by the script in exercise 3: one pattern per row, one tool per column, and whether the pattern found a match in a single input line.

```text
pattern       grep-E  grep-P  sed-E   awk     python
[0-9]+        yes     yes     yes     yes     yes
\d+           no      yes     no      no      yes
\s            yes     yes     yes     no      yes
\bwarn\b      yes     yes     yes     no      yes
\w+@\w+       yes     yes     yes     no      yes
a{2}          yes     yes     yes     yes     yes
(?i)ERROR     no      yes     err     err     yes
(?:ab)+       no      yes     err     err     yes
a+?b          yes     yes     yes     yes     yes
```

Read the `\d+` row slowly. Against `abc 123`, `grep -E` says no, and it exits with status 1, the same status as "no line matched", so there is nothing to tell you the pattern is wrong. `sed -nE '/\d+/p'` prints nothing and exits 0. `awk '/\d+/'` prints nothing and exits 0. All three behave as if the line had no digits. In ERE the sequence `\d` means a literal `d`, which is nowhere in `abc 123`. Python and `grep -P` treat it as a digit class. The right answer in the portable tools is `[0-9]` or `[[:digit:]]`.

The `awk` column depends on which awk you have. On Debian and Ubuntu the default `awk` is often `mawk`, which here did not understand `\s`, `\b` or `\w`, while `gawk` has its own extensions. If a script uses awk with those escapes, state in the script which awk it needs. The rows with `err` are safe in a way the silent `no` rows are not: a syntax error stops you at once.

Two further sources of disagreement are environmental. `grep -P` exists in GNU grep (some versions of its manual call it experimental, so read yours), and BSD `grep` on macOS has no `-P` at all, so a script that uses it and moves to a Mac either errors or, worse in a pipeline with `|| true`, quietly finds nothing. Check `man grep` on the target version. And online regex testers commonly default to a JavaScript flavour, which has lazy quantifiers and `\d` but differs from both PCRE and ERE in details such as lookbehind support and flags. A pattern that "works in the tester" has been tested against none of the engines you will run it in.

The habit costs one command. Before any pattern leaves your laptop, run it, with its own samples, through the exact tool and version on the target host. For a shell pipeline that means `grep --version` in the CI image and on the host, not on your machine.

## When a pattern runs for hours

The third incident was catastrophic backtracking. A backtracking engine, which is what Python's `re`, PCRE (`grep -P`), Perl, Java and JavaScript use, tries one way of matching, and when that fails it goes back and tries another. Usually the number of ways is small. If the pattern lets the same text be split among its parts in many different ways, the number of ways grows exponentially with the input, and a failing match, which has to try them all, takes exponential time.

The standard demonstration is `^(a+)+$` against a run of `a` characters followed by `!`. The `!` forces a failure at the end, and the engine tries every way of cutting the run of `a`s into groups before giving up. This is the script in exercise 4, and this is what it printed here.

| n (the number of `a`) | match | seconds (illustrative) |
| --------------------- | ----- | ---------------------- |
| 16                    | False | 0.0039                 |
| 18                    | False | 0.0096                 |
| 20                    | False | 0.0406                 |
| 22                    | False | 0.1523                 |
| 24                    | False | 0.5860                 |

Every two extra characters multiplies the time by about four, so each single extra character roughly doubles it. Extrapolate that to 40 characters and you are into hours. Nobody writes `^(a+)+$` on purpose, which is why the realistic form matters: the parser in the story used `^(\w+\s?)*$`, in which `\w+` inside `(...)*` can split a long word in as many ways as the demonstration pattern can, because the optional space does nothing to stop it. Against `a` repeated 22 times then `!` it took about a quarter of a second here, and it quadruples for every two more characters.

The engine matters more than the pattern. The same `^(\w+\s?)*$` on 40 `a` characters and a `!`:

- Python `re` would run effectively forever, so exercise 4's script caps its own pattern at 26 for the same reason.
- `grep -E` returned in a few milliseconds with exit status 1. GNU `grep` compiles such patterns, when they have no back-references, to an automaton that does not backtrack; that is likely why, and the grep manual is the place to check.
- `grep -P` stopped quickly and printed `exceeded PCRE's backtracking limit` with exit status 2. The limit is a safety net in the PCRE library, and it is a failure, not a no-match, so a script that treats every non-zero exit as "no match" misreads it.

So "I tested it with grep and it was instant" tells you nothing about the same pattern in Python. The pattern has to be tested in the engine that will run it.

### The fixes, in order of preference

1. **Rewrite the pattern so each character can be consumed in only one way.** For the story's pattern, `^(?:\w+\s)*\w*$` accepts exactly the same strings (checked here by comparing both patterns on every string up to length 8 over the alphabet `a`, `1`, space, `!` and tab, with no differences) and runs in linear time. The group now has to end in whitespace, so the engine never has a choice about where a word ends. Likewise `^a+$` replaces `^(a+)+$`. If you find a quantifier directly inside a quantified group, ask whether the two can ever match the same characters.
2. **Use an atomic group or a possessive quantifier**, where the engine supports them. They tell the engine not to give characters back once matched, so the failure is immediate. Python's `re` gained both in 3.11 (`(?>...)` and `a++`; check the `re` documentation for your version), PCRE has had them for a long time, and ERE has neither. `^(?>a+)+$` returned at once here, and `grep -P '^(?>\w+\s?)*$'` finished instantly. They fix the symptom without necessarily making the pattern's intent clearer, so prefer the rewrite when you can.
3. **Bound the input length** before matching. A field that should be at most 200 characters is checked with `len(s) <= 200` first, which makes any pattern's worst case a fixed cost. This is cheap, robust and often forgotten.
4. **Run untrusted input under a time limit.** `timeout 5 grep -P ...` in a script, or a worker process that the parent can kill. In the main thread a signal such as SIGALRM or Ctrl-C can interrupt a long match in Python, but `re` has no timeout parameter, and in worker threads or library code you cannot rely on signals. So put the limit outside the match: `timeout` for a command line tool, or a subprocess the parent can kill.
5. **Use an engine that does not backtrack** for input you do not control. RE2 and Rust's `regex` crate are documented as matching in time linear in the input, at the price of leaving out features that need backtracking, such as back-references and arbitrary lookaround. Read each project's own documentation for the guarantee and the unsupported syntax before relying on it; neither was installed or run for this lesson.

There is a related slow case that is polynomial, not exponential, and is far more common in log work. `\s+$`, used to find trailing whitespace, is quadratic in Python on a long run of spaces that is not at the end of the string. The doubling test in exercise 5 shows it: at 10,000 spaces then an `x` it took about 0.27 seconds, and at 20,000 about 1.08, a ratio of about 4. A rewrite with a lookbehind, `(?<=\S)\s+$`, ran in linear time on the same input; it is not equivalent, though, because it needs a non-space character before the run and so does not match a line that is all whitespace. The takeaway: you cannot tell a linear pattern from a quadratic one by reading it, but you can by measuring it at two sizes.

The team chose the order above, with the rewrite first, because it removes the problem and makes the pattern easier to read. They added the length bound anyway, for every pattern fed from outside, because patterns get edited later by people who have not read this page. They did not switch engines, since a linear-time engine would have needed a new dependency in a parser whose real problem was one bad pattern; they wrote it down as the option to revisit if untrusted patterns ever became a feature, which is a different problem from untrusted input.

## Proving a pattern with generated samples

The first test the team wrote after the stall was a one-line check that the fixed pattern accepted a good line, and it passed. That told them very little, and they said so. A pattern is a claim about a set of strings. You prove such a claim by trying members and non-members, and the non-members are the ones that find the bugs.

So the harness has two corpora. The positives are lines that must match, generated with a seeded `random.Random(seed)` so every run is the same, and built from the awkward cases: empty messages, embedded escaped quotes, a combining accent, `a=b` and `#` inside values. The negatives are lines that must not match, derived from good lines by one small damage each: a missing closing quote, a trailing space, a CRLF line ending, lowercase level names, leading whitespace, an extra trailing field. The expected counts are written down before the run, and the test asserts them, since "it matches" is not a test but "1000 of 1000 positives match, and 0 of 1200 negatives do" is.

Two extra checks make the harness stronger than a match count. The harness also checks the round trip: the captured `msg` group must equal the escaped message the generator wrote. A pattern that matches every positive but captures the wrong part would pass a count and fail this. And it checks the speed in the same place.

The harness ran the naive pattern as well, on purpose, to confirm that it can fail. The naive version, `^(\S+) ([A-Za-z]+) svc=(\S+) msg="(.*)"` with no end anchor, matched all 1000 positives and also 842 of 1200 negatives, because it accepted trailing spaces, CRLF residue, lowercase level names, extra trailing fields and a few lines with a missing closing quote whose message held an inner quote; the fixed pattern matched 1000 and 0. A test that cannot fail on a bad pattern proves nothing, so run the broken version once. The counts you get could differ if the random module's generation changes between Python versions; what matters is that naive reports a non-zero number and fixed reports zero.

The timing check is the doubling test. Time the pattern at size n and at 2n on an adversarial input, and read the ratio.

| Ratio of time at 2n to time at n | What it suggests                           |
| -------------------------------- | ------------------------------------------ |
| About 2                          | Linear                                     |
| About 4                          | Quadratic                                  |
| Keeps climbing as n grows by 1   | Exponential; stop, do not go to a bigger n |

Measured here: `^a+$` on two million `a` then `!` gave a ratio of about 2 (at 200,000 it took about 2 ms and the ratio was noise), `\s+$` on a run of spaces then `x` gave about 4 (illustrative: 3.6 on one run, 4.0 on another), and the nested quantifier cannot be doubled at all, since a single step doubles it. Take the best of a few runs, because the first run includes noise.

There is a choice between three kinds of test for a pattern, and the team argued about it.

| Approach                   | Strength                                         | Weakness                                        |
| -------------------------- | ------------------------------------------------ | ----------------------------------------------- |
| Hand-written golden file   | Every line is a case someone thought about       | Small, goes stale, misses the cases nobody had  |
| Seeded generated samples   | Hundreds of cases, reproducible, cheap to extend | The generator only produces what you thought of |
| A property-testing library | Shrinks failures, explores more of the space     | A dependency to pin, and a new tool to learn    |

They used both of the first two: the generator for volume and a short hand-written list for the lines that had actually hurt them, like the one that stalled the parser. A property-testing library such as `hypothesis` is a good next step, and if you adopt one, pin its version in your requirements file like any other dependency. The lab does not need it, which keeps every exercise here installable on a bare VM.

Every case runs under a limit. In shell, `timeout 10 python3 -I harness.py` turns a stall into a failure with exit status 124 instead of a hung job.

## Logs and config: where the line is

Logs and config look like text and often are not simple text. The team sorted what they had into three groups.

Log lines from their own services are produced by code in a fixed format, so a fully anchored pattern with named groups and a test corpus is reasonable. It is bounded, reviewable, and a mismatch is a bug in the producer or the pattern, which the harness will catch. For lines emitted as JSON, a pattern is the wrong tool: use `jq`, as [[learn/searching-logs|Observability 02]] does, or better, have services log structured fields per [[standards/structured-logging-conventions]].

Key and value config files are where regex goes quietly wrong. The trouble is quoting and comments: `#` starts a comment, except inside a quoted value, such as a URL fragment `http://h/p#frag`, or a password. The pattern the team first used, `^\s*(?P<k>[A-Za-z_]\w*)\s*=\s*(?P<v>.*?)\s*(?:#.*)?$`, handled all the files in the repository, since none had a `#` in a value. It read `url = "http://h/p#frag" # note` as `http://h/p`, cutting at the `#` in the URL, and it read `note = "say \"hi\" # now"` as `say \"hi\`. For a format that has a real specification, such as TOML, the standard library has the parser: `tomllib` has been in Python since 3.11. The same four tests ran against both readers in exercise 7, and the regex failed the hard case while the parser passed it. If the config is not TOML, such as an INI file, `configparser` is in the standard library; for a hand-rolled format that you control, writing a short parser with a test file is usually clearer than a longer regex.

Multi-line formats such as YAML and pretty-printed JSON are the third group, and the answer is `yq` and `jq` from [[learn/text-and-data-tools|Linux 03]]. A regex cannot know that `port: 80` under `metrics:` is a different key from `port: 80` under `server:`. Reading them line by line is a heuristic that works until the file is reformatted.

## What the week looked like

The following numbers come from the story, not from a measurement.

### Day 1: reproduce before changing anything

They put the three bad patterns, copied from the incidents, into a scratch directory with the sample inputs that had triggered them, and watched each one fail. The alert pattern matched `upstream_status=503`. The `sed` edit rewrote `support_port`. The validator hung on a long run of letters and an exclamation mark. Writing the failures down first meant every later change could be shown to fix something, and it changed one belief: the person who wrote the `sed` command had been sure it would only touch the `port` line, because that was the only line they had looked at.

### Day 2: anchors and the whitespace decision

The alert became `(^| )status=5[0-9][0-9]( |$)`, which leaves `upstream_status` out because `status` must start at the beginning of the line or after a space. The config edit became `^([[:space:]]*)port([[:space:]]*)=.*`, which keeps the indentation (capture group 1) and touches no other key. The point they argued over was whether to allow leading whitespace at all. One engineer thought a config with an indented key was a bug and should be reported rather than quietly accepted. The other pointed out that the application's loader accepted it, and a checker that was stricter than the program it checks produces false alarms. They allowed it, and added a separate lint that warns about indented keys, so the question stayed visible.

### Day 3: greedy quotes in a ticket

A scrubber that replaced quoted values with `"X"` before logs were pasted into tickets had been written with `".*"` and was removing everything between the first and last quote on the line. It also meant a lot of useful context disappeared from tickets. The first fix was `".*?"`, which looked right and was tested in Python, where it did what they wanted. In the shell, with `sed -E`, it behaved greedily, with no error. They switched the shell version to `"(\\.|[^"\\])*"` and tested it with a line containing escaped quotes. They also noticed, from the output, that the scrubber was leaving the key names, which they decided was fine.

### Day 4: the stall, reproduced and fixed

The reproduction took ten minutes once somebody wrote a loop printing the time for each length. They fixed the pattern by rewriting it (`^(?:\w+\s)*\w*$`), added a length bound of 512 characters before the match, and ran the old and new patterns against each other on short strings to confirm they agreed. A harder discussion followed. The harness runs in CI, which has Python 3.13, and production runs an older Python. The group agreed they had no evidence about the older one, and listed it as an unverified difference, rather than pretending the CI result covered it.

### Day 5: the harness found something the review had not

The first corpus had only positives. It passed. When they added negatives, one case stood out: lines ending in a carriage return, which arrive from a Windows host that forwards logs, were accepted by the loose pattern. The tight pattern rejected them, which was right for the pattern but wrong for the pipeline, because real logs from that host would then fail to parse. The pattern was correct and the reader was wrong, so the fix was to strip `\r\n` at the point where lines are read, and the harness kept the CRLF line as a negative for the pattern and gained a positive for the reader. Without that case, the strict pattern would have shipped and dropped every line from that host.

### Day 6: config reading moves to a parser

They kept regex for the log lines and moved the config reading to `tomllib`, after the failing test in exercise 7. The cost was real: the config files had to be valid TOML, and two were not, with an unquoted value and a duplicate key. Fixing those files took an afternoon. They accepted that, since a reader that tolerates malformed files hides the malformed files.

### What went wrong in the retest, and what would change

On the second Monday, the fixed alert failed to fire in a staging check, because the staging log format put a tab, not a space, before `status=`. The pattern wanted a space. They changed `( |$)` and `(^| )` to `([[:space:]]|$)` and `(^|[[:space:]])`. That was a pattern problem, which the harness would have caught, if the generator had produced tabs. It now does. Two more changes: they would begin with the dialect matrix, since half of their early confusion was about which tool was running, and they would put the harness in CI from the first day, not the fifth.

## When I would not use a regular expression

For any format that has a real parser, use the parser. JSON goes to `jq`, YAML to `yq`, TOML to `tomllib`, CSV with quoted commas to the `csv` module, and XML and HTML to a parser, since HTML in particular is not a regular language, and the standard warning stands. A regex can find candidates in such text; the parser decides what they mean.

For validation of values with rules of their own, such as IP addresses, URLs and dates, use the library that knows the rules: `ipaddress`, `urllib.parse` and `datetime`. [[learn/text-and-data-tools|Linux 03]] already shows why `\d{1,3}(\.\d{1,3}){3}` accepts `999.999.999.999`.

Do not treat a regex as the only control for something that matters. A secret scanner built from patterns, like the ones in [[learn/building-a-searchable-personal-knowledge-base|Career 34]] and [[learn/writing-an-on-call-handover-note-and-shift-routine|Career 38]], finds the shapes its author remembered and misses the rest. Those are useful as a cheap heuristic guard, and each of those notes says as much. The regex should never be the thing standing between a secret and a repository.

Avoid a regex that a whole team has to maintain and nobody can read. A parser function with named steps and a test file is easier to review, and a failing test says which rule broke. And do not use a regex on free-text log messages as the basis of an alert if you can alert on a structured field instead: reword the message, and the alert stops working with no error.

None of that means avoiding regexes. A short, anchored, tested pattern for a fixed line format is often the simplest thing that works.

## Hands-on exercises

Run these in Lab A. The commands were run under Bash; they use nothing Bash-specific outside the script in exercise 3, but zsh was not tried. None uses `exit` or `return` outside of script files, loops are bounded, and every temporary path is created by `mktemp -d`. Outputs are illustrative, apart from the ones the text marks as measured, and your timings will differ.

1. **Anchors and what matched.** Create the working directory and the config file from the second incident, then compare four patterns.

   ```bash
   WORK="$(mktemp -d)"
   [ -n "${WORK:-}" ] && [ -d "${WORK:?}" ] || { echo "stop: no work dir" >&2; false; }
   cat > "${WORK:?}/conf.txt" <<'EOF'
   port = 8080
     port=8081
   # port = 9000
   support_port = 7000
   port_range = 1000-2000
   url = http://h/p#frag
   port = 8082 # inline note
   EOF

   echo "--- unanchored";            grep -nE 'port\s*=' "${WORK:?}/conf.txt"
   echo "--- anchored, no indent";   grep -nE '^port\s*=' "${WORK:?}/conf.txt"
   echo "--- anchored, indent ok";   grep -nE '^[[:space:]]*port[[:space:]]*=' "${WORK:?}/conf.txt"
   echo "--- the damaging edit";     sed -E 's/port.*=.*/port = 9090/' "${WORK:?}/conf.txt"
   echo "--- the safe edit";         sed -E 's/^([[:space:]]*)port([[:space:]]*)=.*/\1port = 9090/' "${WORK:?}/conf.txt"
   ```

   Expected output (measured here, abridged to the interesting lines):

   ```text
   --- unanchored
   1:port = 8080
   2:  port=8081
   3:# port = 9000
   4:support_port = 7000
   7:port = 8082 # inline note
   --- anchored, no indent
   1:port = 8080
   7:port = 8082 # inline note
   --- anchored, indent ok
   1:port = 8080
   2:  port=8081
   7:port = 8082 # inline note
   --- the damaging edit
   port = 9090
     port = 9090
   # port = 9090
   support = 9090
   port = 9090
   url = http://h/p#frag
   port = 9090
   --- the safe edit
   port = 9090
     port = 9090
   # port = 9000
   support_port = 7000
   port_range = 1000-2000
   url = http://h/p#frag
   port = 9090
   ```

   Note what the damaging edit did to the comment, to `support_port` and to `port_range`. Then run the Python anchors check.

   ```bash
   python3 -I - <<'EOF'
   import re
   s = "a\n"
   print("search  a$   :", bool(re.search(r"a$", s)))
   print("match   a$   :", bool(re.match(r"a$", s)))
   print("fullmatch a  :", bool(re.fullmatch(r"a", s)))
   print("fullmatch a$ :", bool(re.fullmatch(r"a$", s)))
   print("search  a\\Z  :", bool(re.search(r"a\Z", s)))
   print("match on 'xa':", bool(re.match(r"a", "xa")), "search:", bool(re.search(r"a", "xa")))
   EOF
   ```

   Expected output (measured here):

   ```text
   search  a$   : True
   match   a$   : True
   fullmatch a  : False
   fullmatch a$ : False
   search  a\Z  : False
   match on 'xa': False search: True
   ```

   If you see something else: `grep` printing a warning about `\s` means your grep treats it differently, so use the `[[:space:]]` form in every pattern. If the Python lines differ from the above, check `python3 --version`, since these behaviours are long-standing and a difference would be worth a note.

2. **Greedy, lazy and the portable substitute.** Run the same task through several forms.

   ```bash
   printf '%s\n' 'ts=1 msg="disk full" path="/var/log/a" user="bob"' > "${WORK:?}/l.txt"
   echo '--- greedy .*';           sed -E 's/".*"/"X"/' "${WORK:?}/l.txt"
   echo '--- ".*?" in sed -E';     sed -E 's/".*?"/"X"/g' "${WORK:?}/l.txt"
   echo '--- negated class';       sed -E 's/"[^"]*"/"X"/g' "${WORK:?}/l.txt"
   echo '--- lazy in grep -P';     grep -oP '".*?"' "${WORK:?}/l.txt"
   echo '--- escaped quotes'
   printf '%s\n' 'msg="say \"hi\" now" x="y"' > "${WORK:?}/q.txt"
   grep -oE '"[^"]*"' "${WORK:?}/q.txt"
   grep -oE '"(\\.|[^"\\])*"' "${WORK:?}/q.txt"
   ```

   Expected output (measured here):

   ```text
   --- greedy .*
   ts=1 msg="X"
   --- ".*?" in sed -E
   ts=1 msg="X"
   --- negated class
   ts=1 msg="X" path="X" user="X"
   --- lazy in grep -P
   "disk full"
   "/var/log/a"
   "bob"
   --- escaped quotes
   "say \"
   " now"
   "y"
   "say \"hi\" now"
   "y"
   ```

   Which `sed` line surprised you? The one with `.*?` raised no error and gave the greedy answer. If you see something else: `grep: invalid option -- P` or `support for the -P option is not compiled in` means your grep has no PCRE; skip those lines and note it, since that is the point of exercise 3.

3. **A dialect matrix.** Save this script and run it. It makes its own temporary directory and removes it on exit, and it runs under Bash.

   ```bash
   cat > "${WORK:?}/dialect_matrix.sh" <<'EOF'
   #!/usr/bin/env bash
   # Run one pattern per row through five tools and print yes, no or err.
   set -Eeuo pipefail

   WORK="$(mktemp -d)"
   trap 'rm -rf -- "${WORK:?}"' EXIT

   run_case() { # pattern, input
     local pat="$1" input="$2" r out
     printf '%s\n' "$input" > "${WORK:?}/in.txt"
     printf '%-14s' "$pat"
     for tool in grep-E grep-P sed-E awk python; do
       case "$tool" in
         grep-E) grep -qE -- "$pat" "${WORK:?}/in.txt" 2>/dev/null && r=yes || { [ $? -eq 1 ] && r=no || r=err; } ;;
         grep-P) grep -qP -- "$pat" "${WORK:?}/in.txt" 2>/dev/null && r=yes || { [ $? -eq 1 ] && r=no || r=err; } ;;
         sed-E)  if out="$(sed -nE "\\~${pat}~p" "${WORK:?}/in.txt" 2>/dev/null)"; then [ -n "$out" ] && r=yes || r=no; else r=err; fi ;;
         awk)    if out="$(awk -v p="$pat" '$0 ~ p {print}' "${WORK:?}/in.txt" 2>/dev/null)"; then [ -n "$out" ] && r=yes || r=no; else r=err; fi ;;
         python) r="$(python3 -I -c 'import re,sys
   try:
       print("yes" if re.search(sys.argv[1], sys.argv[2]) else "no")
   except re.error:
       print("err")' "$pat" "$input")" ;;
       esac
       printf '%-8s' "$r"
     done
     printf '\n'
   }

   printf '%-14s%-8s%-8s%-8s%-8s%-8s\n' pattern grep-E grep-P sed-E awk python
   run_case '[0-9]+'        'abc 123'
   run_case '\d+'           'abc 123'
   run_case '\s'            'abc 123'
   run_case '\bwarn\b'      'a warn b'
   run_case '\w+@\w+'       'me@host'
   run_case 'a{2}'          'xaay'
   run_case '(?i)ERROR'     'an error'
   run_case '(?:ab)+'       'abab'
   run_case 'a+?b'          'aaab'
   EOF
   chmod +x "${WORK:?}/dialect_matrix.sh"
   "${WORK:?}/dialect_matrix.sh"
   ```

   Expected output (measured here, with mawk as `awk`; the `awk` column is the one most likely to differ on your host):

   ```text
   pattern       grep-E  grep-P  sed-E   awk     python
   [0-9]+        yes     yes     yes     yes     yes
   \d+           no      yes     no      no      yes
   \s            yes     yes     yes     no      yes
   \bwarn\b      yes     yes     yes     no      yes
   \w+@\w+       yes     yes     yes     no      yes
   a{2}          yes     yes     yes     yes     yes
   (?i)ERROR     no      yes     err     err     yes
   (?:ab)+       no      yes     err     err     yes
   a+?b          yes     yes     yes     yes     yes
   ```

   Add two rows of your own, for patterns your scripts use today, and record which cells differ. If you see something else: a column of `err` for `grep-P` means your grep lacks `-P`. A script exiting at once with `unbound variable` or similar means you ran it under a different shell, so run it with `bash` explicitly.

4. **Reproduce the backtracking and measure the fixes.**

   ```bash
   cat > "${WORK:?}/backtrack_demo.py" <<'EOF'
   #!/usr/bin/env python3
   """Time a nested-quantifier pattern against input that almost matches."""
   import re
   import sys
   import time

   MAX_N = 26  # hard cap: each +1 roughly doubles the time


   def timed(pattern: str, text: str) -> tuple[bool, float]:
       start = time.perf_counter()
       matched = re.search(pattern, text) is not None
       return matched, time.perf_counter() - start


   def main() -> int:
       patterns = {
           "nested  ^(a+)+$": r"^(a+)+$",
           "plain   ^a+$": r"^a+$",
           "atomic  ^(?>a+)+$": r"^(?>a+)+$",
       }
       sizes = [int(a) for a in sys.argv[1:]] or [16, 18, 20, 22, 24]
       if any(n > MAX_N for n in sizes):
           print(f"refusing n above {MAX_N}: it would take minutes", file=sys.stderr)
           return 2
       for label, pat in patterns.items():
           print(label)
           for n in sizes:
               matched, secs = timed(pat, "a" * n + "!")
               print(f"  n={n:<3} match={matched!s:<5} {secs:8.4f} s")
       return 0


   if __name__ == "__main__":
       sys.exit(main())
   EOF
   timeout 120 python3 -I "${WORK:?}/backtrack_demo.py"
   ```

   Expected output (illustrative; the first block is the one to compare with the table above):

   ```text
   nested  ^(a+)+$
     n=16  match=False   0.0039 s
     n=18  match=False   0.0096 s
     n=20  match=False   0.0406 s
     n=22  match=False   0.1523 s
     n=24  match=False   0.5860 s
   plain   ^a+$
     n=16  match=False   0.0001 s
     n=18  match=False   0.0000 s
     n=20  match=False   0.0000 s
     n=22  match=False   0.0000 s
     n=24  match=False   0.0000 s
   atomic  ^(?>a+)+$
     n=16  match=False   0.0000 s
     ...
   ```

   Then compare engines on the story's pattern, with a limit on every command.

   ```bash
   python3 -c 'print("a"*40 + "!")' > "${WORK:?}/bt.txt"
   timeout 10 grep -E '^(\w+\s?)*$' "${WORK:?}/bt.txt";    echo "grep -E        rc=$?"
   timeout 10 grep -P '^(\w+\s?)*$' "${WORK:?}/bt.txt";    echo "grep -P        rc=$?"
   timeout 10 grep -P '^(?>\w+\s?)*$' "${WORK:?}/bt.txt";  echo "grep -P atomic rc=$?"
   timeout 10 grep -E '^([[:alnum:]_]+[[:space:]])*[[:alnum:]_]*$' "${WORK:?}/bt.txt"; echo "rewritten     rc=$?"
   ```

   Expected output (measured here, with GNU grep 3.11; the second command also prints the PCRE message on stderr):

   ```text
   grep -E        rc=1
   grep: /tmp/tmp.XXXXXXXXXX/bt.txt: exceeded PCRE's backtracking limit
   grep -P        rc=2
   grep -P atomic rc=1
   rewritten     rc=1
   ```

   Exit status 1 means "no match", and 2 means "something went wrong". If you see something else: a `grep -P` that returns 1 quickly means your PCRE has a different limit or uses a JIT, which is fine; try a longer run of `a` characters, though always under `timeout`. If Python hangs, press Ctrl-C and use the sizes above; the script's cap exists so that this does not happen.

5. **Doubling tests.** Measure a pattern at n and 2n.

   ```bash
   cat > "${WORK:?}/scaling.py" <<'EOF'
   #!/usr/bin/env python3
   """Doubling test: time at n and 2n, print the ratio."""
   import re
   import time


   def best_of(pattern: str, text: str, runs: int = 3) -> float:
       best = float("inf")
       for _ in range(runs):
           start = time.perf_counter()
           re.search(pattern, text)
           best = min(best, time.perf_counter() - start)
       return best


   CASES = {
       "^a+$ on a*n + '!'": (r"^a+$", lambda n: "a" * n + "!", 2_000_000),
       "\\s+$ on spaces*n + 'x'": (r"\s+$", lambda n: " " * n + "x", 10_000),
       "(?<=\\S)\\s+$ on the same input": (r"(?<=\S)\s+$", lambda n: " " * n + "x", 10_000),
   }
   for label, (pat, make, n) in CASES.items():
       t1 = best_of(pat, make(n))
       t2 = best_of(pat, make(2 * n))
       print(f"{label:<45} n={n:<6} {t1:8.4f}s  2n {t2:8.4f}s  ratio {t2 / t1:5.1f}")
   EOF
   timeout 120 python3 -I "${WORK:?}/scaling.py"
   ```

   Expected output (illustrative; the ratios matter, not the seconds):

   ```text
   ^a+$ on a*n + '!'                             n=2000000  0.0087s  2n   0.0182s  ratio   2.1
   \s+$ on spaces*n + 'x'                        n=10000    0.2706s  2n   1.0786s  ratio   4.0
   (?<=\S)\s+$ on the same input                 n=10000    0.0001s  2n   0.0002s  ratio   2.0
   ```

   A ratio near 2 is linear and near 4 is quadratic. If you see something else: a quadratic row with a ratio of 2 or less at these sizes means a newer Python has optimised that pattern, so write down the version and try a different adversarial input. Times near zero make ratios jump about, so raise `n` until the first time is at least a few milliseconds.

6. **A seeded harness with expected counts.** Generate positive and negative log lines, test the naive and the fixed pattern, and check the round trip.

   ```bash
   cat > "${WORK:?}/sample_harness.py" <<'EOF'
   #!/usr/bin/env python3
   """Generate positive and adversarial log lines from a seed and check a pattern."""
   import random
   import re
   import sys

   SEED = 20261203
   COUNT = 1000
   FIXED = re.compile(
       r'^(?P<ts>\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ) (?P<level>INFO|WARN|ERROR) '
       r'svc=(?P<svc>[a-z][a-z-]*) msg="(?P<msg>(?:\\.|[^"\\])*)"$'
   )
   NAIVE = re.compile(r'^(?P<ts>\S+) (?P<level>[A-Za-z]+) svc=(?P<svc>\S+) msg="(?P<msg>.*)"')
   PATTERNS = {"fixed": FIXED, "naive": NAIVE}
   WORDS = ["disk", "full", "retry", "timeout", "cafe\u0301", "queue", "", "a=b", "x#y"]


   def esc(msg: str) -> str:
       return msg.replace("\\", "\\\\").replace('"', '\\"')


   def positives(rng: random.Random) -> list[tuple[str, str]]:
       out = []
       for _ in range(COUNT):
           msg = " ".join(rng.choice(WORDS) for _ in range(rng.randint(0, 4)))
           if rng.random() < 0.2:
               msg += ' said "stop"'
           ts = f"2026-12-{rng.randint(1, 28):02d}T{rng.randint(0, 23):02d}:{rng.randint(0, 59):02d}:{rng.randint(0, 59):02d}Z"
           line = f'{ts} {rng.choice(["INFO", "WARN", "ERROR"])} svc={rng.choice(["api", "web-edge", "db"])} msg="{esc(msg)}"'
           out.append((line, msg))
       return out


   def negatives(rng: random.Random, good: list[tuple[str, str]]) -> list[str]:
       out = []
       for line, _ in good[:200]:
           out += [
               line[:-1],                     # missing closing quote
               line + " ",                    # trailing space
               line + "\r",                   # CRLF residue
               line.replace("INFO", "info").replace("WARN", "warn").replace("ERROR", "error"),
               " " + line,                    # leading space
               line + ' extra="1"',           # trailing field
           ]
       rng.shuffle(out)
       return out


   def main() -> int:
       name = sys.argv[1] if len(sys.argv) > 1 else "fixed"
       if name not in PATTERNS:
           print(f"usage: {sys.argv[0]} [fixed|naive]", file=sys.stderr)
           return 2
       line_re = PATTERNS[name]
       rng = random.Random(SEED)
       good = positives(rng)
       bad = negatives(rng, good)
       hits = [line_re.search(line) for line, _ in good]
       roundtrip = sum(1 for m, (_, msg) in zip(hits, good) if m and m.group("msg") == esc(msg))
       false_hits = sum(1 for b in bad if line_re.search(b))
       print(f"pattern={name} seed={SEED} positives={len(good)} matched={sum(1 for m in hits if m)} roundtrip={roundtrip}")
       print(f"negatives={len(bad)} false_hits={false_hits}")
       return 0 if roundtrip == len(good) and false_hits == 0 else 1


   if __name__ == "__main__":
       sys.exit(main())
   EOF
   timeout 60 python3 -I "${WORK:?}/sample_harness.py" fixed; echo "rc=$?"
   timeout 60 python3 -I "${WORK:?}/sample_harness.py" naive; echo "rc=$?"
   ```

   Expected output (measured here; the naive count could differ if the random module's generation changes between versions):

   ```text
   pattern=fixed seed=20261203 positives=1000 matched=1000 roundtrip=1000
   negatives=1200 false_hits=0
   rc=0
   pattern=naive seed=20261203 positives=1000 matched=1000 roundtrip=1000
   negatives=1200 false_hits=842
   rc=1
   ```

   Now add a tab-separated variant as one more negative-then-positive case, as the team did after the retest: decide whether a tab between fields should match, change the pattern or the reader, and re-run. If you see something else: a `positives` count below 1000 under `fixed` means the pattern and the generator disagree, so print the first line that fails and decide which one is wrong.

7. **Replace a regex with a parser, with one test on both.** This is the config case from the story.

   ```bash
   cat > "${WORK:?}/config_regex_vs_parser.py" <<'EOF'
   #!/usr/bin/env python3
   """Same config, read by a regex and by tomllib; the same test runs on both."""
   import re
   import sys
   import tomllib

   EASY = 'port = 8080\nname = "api"  # primary\n'
   HARD = 'port = 8080\nurl = "http://h/p#frag" # note\nnote = "say \\"hi\\" # now"\n'

   LINE = re.compile(r'^\s*(?P<k>[A-Za-z_]\w*)\s*=\s*(?P<v>.*?)\s*(?:#.*)?$')


   def by_regex(text: str) -> dict:
       out = {}
       for line in text.splitlines():
           m = LINE.match(line)
           if m:
               v = m.group("v")
               out[m.group("k")] = int(v) if v.isdigit() else v.strip('"')
       return out


   def by_parser(text: str) -> dict:
       return tomllib.loads(text)


   def check(name: str, reader, text: str, want: dict) -> bool:
       got = reader(text)
       ok = got == want
       print(f"{'PASS' if ok else 'FAIL'}  {name}")
       if not ok:
           print(f"      want {want!r}\n      got  {got!r}")
       return ok


   def main() -> int:
       easy = {"port": 8080, "name": "api"}
       hard = {"port": 8080, "url": "http://h/p#frag", "note": 'say "hi" # now'}
       results = [
           check("regex  easy", by_regex, EASY, easy),
           check("parser easy", by_parser, EASY, easy),
           check("regex  hard", by_regex, HARD, hard),
           check("parser hard", by_parser, HARD, hard),
       ]
       return 0 if all(results) else 1


   if __name__ == "__main__":
       sys.exit(main())
   EOF
   timeout 30 python3 -I "${WORK:?}/config_regex_vs_parser.py"; echo "rc=$?"
   ```

   Expected output (measured here):

   ```text
   PASS  regex  easy
   PASS  parser easy
   FAIL  regex  hard
         want {'port': 8080, 'url': 'http://h/p#frag', 'note': 'say "hi" # now'}
         got  {'port': 8080, 'url': 'http://h/p', 'note': 'say \\"hi\\'}
   PASS  parser hard
   rc=1
   ```

   The non-zero exit is the point: the same two cases pass on both readers and only the hard one separates them. Try to fix the regex until it passes, and decide whether the result is something you would want to maintain. If you see something else: `ModuleNotFoundError: No module named 'tomllib'` means Python older than 3.11; use `python3 --version`, and treat this exercise as read-only on that host.

8. **Clean up.** Everything lives under the one directory, and the guard stops a bad variable from removing something else.

   ```bash
   [ -n "${WORK:-}" ] && [ -d "${WORK:?}" ] && case "${WORK:?}" in /tmp/*|"${TMPDIR:-/tmp}"/*) rm -rf -- "${WORK:?}" && echo "removed $WORK" ;; *) echo "refusing to remove $WORK" >&2 ;; esac
   ```

   Expected: `removed /tmp/tmp.XXXXXXXXXX`. If you see `refusing to remove`, your `mktemp` put the directory elsewhere; check the path by eye and remove it yourself.

## Common mistakes

- **Leaving a pattern unanchored where it decides something.** Why it bites: `status=5..` matches `upstream_status=503`, `port` matches `support_port`, and the damage is a page or an edit in the wrong place. Fix: anchor, or spell out the delimiters, and test with the near-miss lines.
- **Writing `\d`, `\s` or `\b` in a pattern for `grep -E`, `sed -E` or `awk` and assuming they work everywhere.** Why it bites: `\d` is a literal `d` in ERE, and the failure looks like "no match", with no error. Fix: `[0-9]` and `[[:space:]]` in the portable tools, and run the dialect matrix on the target host.
- **Testing in an online tester, then running in `grep` or `sed`.** Why it bites: the tester's default flavour is usually not the engine you will use. Fix: test in the real tool, with real samples, and never paste real log content into a tester.
- **Using `.*?` in `sed -E` or `grep -E`.** Why it bites: it is accepted and behaves greedily. Fix: the negated class `[^"]*`, or the escape-aware form when the delimiter can appear inside a value.
- **Using `re.match` or `$` when the whole string was meant.** Why it bites: `match` checks only the start, and `$` also accepts a trailing newline. Fix: `fullmatch`, and strip line endings where you read them.
- **A quantifier inside a quantified group on input you do not control.** Why it bites: `(\w+\s?)*` can take exponential time on a line that almost matches, in Python or PCRE, and one line can hold up a pipeline. Fix: rewrite so each character has one way to match, bound the length, and run under a limit.
- **Treating `grep -P` exit status 2 as "no match".** Why it bites: a backtracking-limit error is a failure, and a script that tests only for zero treats it as a quiet pass. Fix: handle statuses 0, 1 and 2 separately.
- **Testing only positives.** Why it bites: a pattern that matches everything passes. Fix: build negatives from good lines with one small damage each, assert expected counts and run the broken pattern once to see the test fail.
- **Using a regex where a parser exists.** Why it bites: quoting, escapes and comments cost more in the pattern than a library call would. Fix: `jq`, `yq`, `tomllib`, `csv`, `ipaddress`; keep the regex for finding candidates.

## Check your understanding

1. `grep -E 'status=5[0-9][0-9]'` pages on a line containing `status=200 upstream_status=503`. Why, and give two corrections that work in ERE.
2. What do `re.search`, `re.match` and `re.fullmatch` each require, and why does `re.search(r"a$", "a\n")` return a match?
3. Why does `sed -E 's/".*?"/"X"/g'` replace everything between the first and last quote, and what would you write instead?
4. `echo 'abc 123' | grep -E '\d+'` exits with status 1. What does it mean, and what would you write?
5. Why does `^(a+)+$` take exponential time on `aaaa...!`, and what is the first fix you would try?
6. `grep -P` printed `exceeded PCRE's backtracking limit`. What exit status do you expect, and why does that matter for a script?
7. In a doubling test, the time at 2n is four times the time at n. What does that suggest, and what do you do next?
8. A generated-sample test for a log pattern passes with 1000 of 1000 positives. What else must it show before you trust it?
9. Give two cases where a parser is better than a regex, and one case where a regex is still the right choice.

> [!question]- Answers
>
> 1. The pattern is unanchored, so it matches the substring `status=503` inside `upstream_status=503`. Either require a delimiter, `(^|[[:space:]])status=5[0-9][0-9]([[:space:]]|$)`, or use `grep -w`, which refuses a match that starts or ends inside a word (and `_` counts as a word character, so `upstream_status` is rejected).
> 2. `search` can match anywhere, `match` must match at the start, and `fullmatch` must match the whole string. `$` matches at the end of the string and also just before a trailing newline, so `a$` finds `a` in `a\n`. `fullmatch` and `\Z` do not.
> 3. POSIX ERE has no lazy quantifier, so `.*?` is read as a greedy `.*` with an optional marker and not as an error, and greedy `.*` runs to the last quote. Use `"[^"]*"`, or `"(\\.|[^"\\])*"` when quotes can be escaped inside a value.
> 4. In ERE `\d` is a literal `d`, so there is no match and the status is the ordinary "no line matched" status. Write `[0-9]+` or `[[:digit:]]+`, which work in every dialect.
> 5. The engine can divide the run of `a` characters among the inner and outer quantifier in exponentially many ways, and the `!` forces it to try them all before failing. Rewrite the pattern so each character has one way to match, here `^a+$`; then add a length bound and a time limit.
> 6. Exit status 2, which `grep` uses for errors. A script that checks only for 0 or "non-zero means no match" will treat a failed match as a clean result, so distinguish 1 from 2.
> 7. A ratio near 4 suggests quadratic growth, which is fine for small inputs and dangerous for large ones. Look for a way to remove the repeated rescan, such as an anchor or a lookbehind, bound the input length, and re-measure.
> 8. It must also show that negatives are rejected (an expected false-hit count of 0, with a broken pattern shown to fail), that the captured groups equal what the generator started from, and that the pattern runs within a time limit on adversarial input.
> 9. Any two of: JSON, YAML, TOML, CSV with quoted commas, XML or HTML, validation of IPs, dates or URLs. A regex is still right for a short, anchored, tested match on a fixed log line format, or for finding candidates that a parser or library then validates.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/sql-for-operators-with-sqlite|Career 47: SQL for operators with SQLite: inventory, incidents and drift]]. Next optional lesson: [[learn/trunk-based-development-and-branching-strategies-in-a-lab|Career 49: Trunk, GitHub flow and release branches in a git lab]].

Senior reading: [[learn/searching-logs|Observability 02]] for searching logs under pressure and the `retry_on_error` trap, [[learn/bash-scripting-fundamentals|Scripting 01]] and [[learn/safe-bash-scripts|Scripting 02]] for `[[ =~ ]]` and input validation in Bash, [[learn/promql-for-alert-rules-and-recording-rules|Observability 04]] for fully anchored label matchers, [[standards/structured-logging-conventions]] for logging fields so that you do not need to parse messages at all, and [[standards/bash-scripts]] for the conventions behind the scripts above. Back to [[learn/index|the learning path]].

## Sources

- Python documentation, `re`, Regular expression operations (https://docs.python.org/3/library/re.html): `search`, `match`, `fullmatch`, the behaviour of `$`, `\Z`, and the atomic group and possessive quantifier syntax added in 3.11.
- Python documentation, `tomllib` (https://docs.python.org/3/library/tomllib.html): the standard-library TOML parser, available from Python 3.11.
- GNU grep manual (https://www.gnu.org/software/grep/manual/grep.html): `-E`, `-P`, `-w`, exit status, and the notes on regular expression syntax and performance.
- The Open Group Base Specifications, Regular Expressions (https://pubs.opengroup.org/onlinepubs/9699919799/basedefs/V1_chap09.html): what POSIX basic and extended regular expressions define, and what they leave out.
- GNU sed manual (https://www.gnu.org/software/sed/manual/sed.html): `-E`, regular expression addresses and how special characters are treated.
- PCRE2 documentation (https://www.pcre.org/current/doc/html/): backtracking limits, atomic groups and possessive quantifiers.
- RE2 syntax documentation (https://github.com/google/re2/wiki/Syntax) and the Rust `regex` crate documentation (https://docs.rs/regex/latest/regex/): the syntax each engine leaves out in return for a time guarantee. Read for the guarantee, not run.

The sources were not re-checked on 2026-12-03. Not verified: how BSD and macOS `grep` treat the patterns in the matrix, how `gawk` treats them, and how any Python older than 3.13 behaves on the timings.

## Related

- [[learn/text-and-data-tools]]
- [[learn/searching-logs]]
- [[learn/python-for-ops]]
- [[learn/safe-bash-scripts]]
- [[learn/promql-for-alert-rules-and-recording-rules]]
- [[standards/structured-logging-conventions]]
