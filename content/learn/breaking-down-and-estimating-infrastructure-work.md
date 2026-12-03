---
title: "Career 07: Breaking down and estimating infrastructure work"
description: Turn an infrastructure task into reviewable steps, estimate with ranges and assumptions, track estimate against actual and report a range and what moves it.
type: guide
tags:
  - learning
  - career
  - delivery
  - terraform
created: 2026-12-02
modified: 2026-12-03
draft: false
---

> [!info] Level: middle | Time: about 3 h | You need: [[learn/becoming-a-middle-devops-engineer|Career 01: Becoming a middle DevOps engineer: ownership, certifications and interviews]] and [[learn/terraform-basics-on-gcp|Delivery 04: Terraform basics with a first GCP project]] | Lab: Lab A (a Linux shell) from [[learn/lab-setup|Start 01: Set up your lab]]; no cluster is needed

"How long will it take?" is the question that follows every task, and a single number is almost always wrong. Infrastructure work has more unknowns than most: an unfamiliar API, a permission nobody has, a pipeline runner that behaves differently from your laptop. The answer is not to refuse to estimate. Break the task into pieces, estimate each piece as a range, say what you assumed, and report the range together with what would move it.

This lesson uses one worked example, adding a GitLab CI pipeline for a Terraform module, and a small awk exercise on a tab-separated file so you can see the arithmetic. The numbers in the exercises are sample numbers for practice, not typical durations for any real task.

## What you will learn

- How to start from the outcome and write done criteria.
- How to split work into steps that each fit one reviewable merge request and can be rolled back.
- How to turn unknowns into timeboxed spikes.
- How to estimate in ranges, with assumptions and risks, and combine them with the three-point (PERT) formula.
- How to compare estimate with actual and re-estimate.
- How to communicate a range and what would change it.

## Start from the outcome

An estimate of vague work is a guess about a guess, so write the outcome first, in one sentence a stakeholder would recognise, and then the done criteria that prove it.

For the worked example, the outcome is "every merge request that touches the lab Terraform module is checked for formatting, validity and a plan before it can merge". The done criteria might be:

- A merge request that is not formatted fails the pipeline.
- A merge request with an invalid configuration fails the pipeline.
- A plan is produced and kept as an artifact the reviewer can read.
- The pipeline is documented in the module's README.
- The change is merged, and a rollback is known: revert the merge request.

Done criteria are also how you say no politely. If the stakeholder later wants a cost estimate on every plan, that is a different task with its own estimate, and the list is what you point at.

## Split into reviewable, reversible steps

A step is the right size when it fits one merge request that a reviewer can read in one sitting and that you could revert alone. Big-bang changes are hard to review, hard to estimate and hard to roll back, and they tend to fail late. For the worked example, a sensible split is:

1. Read the module and agree the job layout.
2. Add a job that runs `terraform fmt -check`.
3. Add a job that runs `terraform init -backend=false` and `terraform validate`.
4. Add a job that runs `terraform plan` and keeps the result as an artifact.
5. Document the pipeline in the README.
6. Review, fix comments and merge.

The commands behind the jobs are the three in Sources: `terraform fmt -check` fails when files are not formatted, `terraform validate` checks the configuration without contacting remote services, and `terraform plan` shows what would change. The plan job needs credentials and access to the state. Treat that as an assumption and a risk, not a detail, because it is where these estimates usually go wrong.

## Unknowns become spikes

Say a lead opens her queue on Monday and finds the request above (a made-up scene, but a familiar one). Steps two, three and five look easy; she could put a firm range on each over coffee. Step four is different: she does not know whether the runner can authenticate to the state bucket, or whether a service account has to be requested from another team. If she folds that into one big number, it will be either absurdly wide or quietly optimistic.

So she turns the unknown into a spike: a small, timeboxed piece of work whose only output is knowledge. "Can a runner authenticate to run `terraform plan`? Timebox: two hours. Output: yes or no, and what it needs." Once the spike is done, the step it was hiding can be estimated with a normal range. If the timebox runs out with no answer, that is an answer too, and the stakeholder needs to hear it before the estimate goes anywhere.

## Estimate in ranges

For each step give three numbers, in hours: low if things go well, likely for what you expect, and high if the usual snags appear. High is not the worst case you can imagine, just a plausible bad day.

Then write down the assumptions (what you take as true) and the risks (what could go wrong), and next to each say what it would do to the estimate. An estimate without assumptions cannot be corrected when the world turns out different, and the world usually does.

### The three-point (PERT) estimate

The three-point weighted estimate gives a single planning number from the range:

```text
estimate = (low + 4 x likely + high) / 6
```

It weights the likely case four times and pulls the result towards the high end when the high is far away. Treat it as a planning aid, not a promise. It hides the width of the range, so always report the range too. Steve McConnell's _Software Estimation_ (see Sources) is a good book-length treatment of why estimates are ranges and how to improve them.

## Re-estimate and compare

After each step, write down the actual time next to the estimate. Two things follow. If the actual is far from the likely number, find the assumption that was wrong and re-estimate the steps that share it. Over several tasks, the ratio of actual to likely shows whether you tend to run over, which tells you how to adjust the next one. Do not use any of this to judge people. Estimates are for learning, and a team that is punished for a missed estimate will pad every number it gives you.

## Communicate a range and what moves it

Give stakeholders a range and the two or three things that would move it, not one number. For example: "About 7 to 26 hours of work, with a planning figure of about 14, over roughly two weeks of calendar time. It moves up if the runner cannot reach the state bucket, and down if the module is already formatted." Calendar time differs from hours of work because of reviews, meetings and other work, so say which you mean. For the wording and templates, see [[management/stakeholder-communication]] and [[learn/becoming-a-middle-devops-engineer#Stakeholder updates and saying no with numbers|Career 01: Stakeholder updates and saying no with numbers]].

If the task needs a design, do not repeat the template here. Use the short design doc in [[learn/becoming-a-middle-devops-engineer#A short design doc|Career 01: A short design doc]] and estimate from it.

## Hands-on exercises

Run these in Lab A. Exercises 3 and 5 are plain `awk` on your own files, and their expected output is exact for the sample data.

1. **Write the outcome and done criteria.**

   ```bash
   mkdir -p ~/lab-notes/estimate
   cat > ~/lab-notes/estimate/task.md <<'EOF'
   # Task: CI checks for the lab Terraform module

   Outcome: every merge request that touches the lab module is checked for formatting, validity and a plan before it can merge.

   Done criteria:
   - A merge request with unformatted files fails the pipeline.
   - A merge request with an invalid configuration fails the pipeline.
   - A plan is produced and kept as an artifact.
   - The pipeline is documented in the README.
   - Rollback: revert the merge request.
   EOF
   grep -c '^- ' ~/lab-notes/estimate/task.md
   ```

   Expected: `5`.
   If you see something else: a different number means a line was lost or does not start with a hyphen and a space. Run the whole block again. On macOS the commands are the same in zsh; on Windows, use Git Bash or WSL.

2. **Create the steps file.** Use real tab characters between the columns; `printf` writes them for you.

   ```bash
   printf 'step\tlow\tlikely\thigh\n' > ~/lab-notes/estimate/steps.tsv
   printf '%s\t%s\t%s\t%s\n' \
     "Read the lab module and agree the job layout" 1 2 4 \
     "Write the fmt job in .gitlab-ci.yml" 1 2 4 \
     "Add the validate job (init without a backend)" 1 2 5 \
     "Add the plan job and keep the plan as an artifact" 2 4 8 \
     "Document the pipeline in the README" 1 1 2 \
     "Review, fix comments and merge" 1 2 3 >> ~/lab-notes/estimate/steps.tsv
   cat ~/lab-notes/estimate/steps.tsv
   ```

   Expected: a header and six rows, with the numbers 1 2 4, 1 2 4, 1 2 5, 2 4 8, 1 1 2 and 1 2 3.
   If you see something else: if the numbers appear on separate lines, `printf` had fewer arguments than it needed for the last row; check that every row has four values. If the columns look misaligned in your terminal, that is only how tabs display.

3. **Sum the columns and compute the three-point total.** Set the field separator to a tab, because the step names contain spaces.

   ```bash
   awk -F'\t' 'NR > 1 {lo += $2; li += $3; hi += $4} END {printf "low %.1f likely %.1f high %.1f three-point %.1f\n", lo, li, hi, (lo + 4 * li + hi) / 6}' ~/lab-notes/estimate/steps.tsv
   ```

   Expected, for the sample data above (this command was run to confirm it):

   ```text
   low 7.0 likely 13.0 high 26.0 three-point 14.2
   ```

   The arithmetic is (7 + 4 x 13 + 26) / 6 = 85 / 6, which is 14.1667, printed as 14.2.
   If you see something else: all zeros mean the separator is wrong, so the columns were not split; check that you used `-F'\t'` and that the file has tabs, not spaces. `NR > 1` skips the header; without it, `awk` adds the words as zero and the result is unchanged, but check it anyway. Different totals mean the numbers in your file differ from the sample.

4. **Write three assumptions and three risks.** For each, write what would change the estimate.

   ```bash
   cat > ~/lab-notes/estimate/assumptions-risks.md <<'EOF'
   Assumptions
   1. The runner can reach the module's state. If not, add a spike of two hours and the plan step grows.
   2. One service account is enough for validate and plan. If not, add an access request and wait time.
   3. The module is already formatted. If not, the fmt step needs one extra commit.

   Risks
   1. The plan job needs credentials we do not have. The estimate moves to the high column or beyond.
   2. The provider download is slow or blocked on the runner. Add time to the validate step.
   3. Review is slow because the owner is away. Calendar time grows, hours of work do not.
   EOF
   grep -c '^[0-9]\.' ~/lab-notes/estimate/assumptions-risks.md
   ```

   Expected: `6`.
   If you see something else: a different number means a numbered line is missing. Write your own for a real task: the value is in what each one would change, not in matching these.

5. **Record an actual and print the ratio to likely.** Suppose the first step took 3 hours. Compare it with its likely value (2).

   ```bash
   awk -F'\t' -v actual=3 'NR == 2 {printf "actual/likely = %.2f\n", actual / $3}' ~/lab-notes/estimate/steps.tsv
   ```

   Expected, for the sample data (this command was run to confirm it):

   ```text
   actual/likely = 1.50
   ```

   If you see something else: `actual/likely = inf` or a division error means `$3` is zero or empty, so the separator is wrong. `NR == 2` picks the first data row, because row 1 is the header. Which assumption explains the 1.5? Write it down, then check whether it affects the other steps.

6. **Write a two-sentence update with a range.** Write the update to a file and keep it for the exercise's real task.

   ```bash
   cat > ~/lab-notes/estimate/update.md <<'EOF'
   The CI checks for the lab module should take about 7 to 26 hours of work, most likely around 13, which is roughly two weeks of calendar time with reviews. The range grows if the runner cannot reach the module's state, and shrinks if the module is already formatted; I will update this after the first step.
   EOF
   wc -w ~/lab-notes/estimate/update.md
   ```

   Expected: a word count and the path. The count depends on your wording.
   If you see something else: if the update has more than two sentences, shorten it; stakeholders read the first two. If it contains one number and no range, add the low and the high.

## Common mistakes

Giving one number and no range turns your guess into a promise. Give low, likely and high, and say what would move them.

Estimating an unknown produces a guess, and usually a wrong one. Timebox a spike first, then estimate what it uncovered.

Steps that are too big make reviews slow and turn the rollback into a rewrite. Aim for one merge request per step.

Leaving assumptions unwritten means nobody can say later why the estimate was wrong. List each assumption and what it would change.

Treating the PERT number as a commitment hides the width of the range. Report the range alongside it.

Never comparing with actuals means you repeat the same bias on every task. Record the actual after each step.

Mixing hours of work with calendar time leads stakeholders to hear "14 hours" as "tomorrow". Say which one you mean.

## Check your understanding

1. Why start from the outcome and done criteria?
2. What makes a step the right size?
3. What is a spike, and when do you use one?
4. What is the three-point formula, and why report the range as well?
5. What does the ratio of actual to likely tell you?
6. What should an update to a stakeholder contain besides the number?

> [!question]- Answers
>
> 1. You cannot estimate vague work, and done criteria let you say no to extra scope.
> 2. It fits one merge request that can be reviewed in one sitting and reverted alone.
> 3. A small, timeboxed piece of work whose output is an answer, not a feature. Use it when a step hides an unknown.
> 4. (low + 4 x likely + high) / 6. It is a planning aid; the range shows the uncertainty the single number hides.
> 5. Whether an assumption was wrong and whether you tend to run over, so you can re-estimate related steps and adjust the next estimate.
> 6. A range, the main assumptions or risks that would move it, whether it is hours or calendar time, and when you will update it.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/asking-for-help-and-contributing-to-communities|Career 06: Asking for help and contributing to open source]]. Next optional lesson: [[learn/working-with-product-teams-and-developers|Career 08: Working with product teams: requests, intake and saying no]].

Senior reading: [[management/planning-and-prioritization]] for how estimates feed quarterly planning, [[management/flow-metrics-and-forecasting]] for forecasting from data instead of guesses, and [[management/tech-debt-management]] for estimating and paying down debt. Back to [[learn/index|the learning path]].

## Sources

- Terraform documentation, `terraform fmt` (https://developer.hashicorp.com/terraform/cli/commands/fmt), `terraform validate` (https://developer.hashicorp.com/terraform/cli/commands/validate) and `terraform plan` (https://developer.hashicorp.com/terraform/cli/commands/plan): what each command checks and prints. Not checked against a specific version.
- GNU awk manual (https://www.gnu.org/software/gawk/manual/): field separators, `NR`, variables and `printf`.
- Steve McConnell, _Software Estimation: Demystifying the Black Art_ (Microsoft Press, 2006): estimating in ranges, and why single-point estimates fail.

Not verified: the commands were not run for this page, apart from the two `awk` commands in exercises 3 and 5, which were run on the sample data; the other outputs are illustrative and the links were not re-checked on 2026-12-02.
