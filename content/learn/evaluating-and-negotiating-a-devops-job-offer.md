---
title: "Career 25: Reading an offer and a team before you accept"
description: "Read a DevOps job offer and team before accepting: the package, contract clauses, on-call and tooling evidence, comparing offers and respectful negotiation."
type: guide
tags:
  - learning
  - career
  - on-call
created: 2026-12-03
modified: 2026-12-03
draft: false
---

> [!info] Level: junior-middle | Time: about 3 h | You need: [[learn/becoming-a-middle-devops-engineer|Career 01: Becoming a middle DevOps engineer]] | Lab: none (paper and a Markdown file kept outside any repo; one optional exercise uses Python 3 and its standard library only)

> [!info] What was run, and what only read
> This is a reading and decision lesson. The only code is the small comparison script in exercise 5, and it was run once against the invented numbers in that exercise, so its output is real for those inputs and says nothing about any real offer. Everything about the law, tax, pay transparency and equity plans is general and was not checked against a specific country or plan document. Not verified: how any country has transposed the EU pay transparency directive, what exercise windows or cliffs your plan uses, whether a clause is enforceable where you live, and any statistic on how often negotiating changes an outcome. Check the sources and the documents you are actually given.

> [!warning] Not legal or HR advice
> This lesson is general guidance for a candidate. It is not legal, tax, employment or immigration advice. Contracts, non-compete and IP clauses, equity plans, contractor status, tax and visas differ by country and by document. Before you sign something that matters, get an employment lawyer, an accountant or an immigration adviser in the relevant country to read it. Never put real offer figures into a repository, a shared document or a public note.

An offer is a short document written by the side that knows more, and your task is to turn it into facts you can compare. Most regret after joining a team comes from a few things that were knowable on the day: a clause nobody read, an on-call rota that was smaller than it sounded, a stack that was ten years behind, a promotion path that existed only in conversation. None of them is hidden. They are usually just unasked, or asked in a way that invites a comfortable answer.

This lesson follows an invented candidate (the people, companies and numbers here are made up) through two offers and a week of questions, and has her make a decision with imperfect information. Then you repeat the working on paper, with the numbers changed. The short version: get the whole package in writing, ask for evidence on on-call, tooling and growth, compare offers on the same basis, and negotiate the package respectfully before you sign anything or resign.

This note is the candidate's side only. What interviewers score you on is in [[management/hiring-devops-engineers|Hiring DevOps engineers]], and the employer's view of bands and counter-offers is in [[management/pay-reviews-raises-and-counter-offers|Pay reviews, raises and counter-offers]]. What to do after you say yes is [[learn/first-90-days-in-a-new-devops-job|Career 15: Your first 90 days]].

## What you will learn

- How to read the parts of a package, including equity, sign-on and clawback, and how to put them on one basis.
- Which contract clauses to flag for a lawyer, and why you should not decide them from a blog post.
- How to turn "how is on-call?" into questions that produce numbers, examples and honest refusals.
- How to ask about tooling, level and growth, and whom to ask besides the hiring manager.
- How to compare two offers on one sheet, state your assumptions and notice what the sheet cannot hold.
- How to negotiate with reasons, ask for time, say no in writing and avoid leaking a current employer's confidential details.

## Reading the package, not the headline

A package is more than base pay. Write each part down as a line, with its source (the written offer, an email, a call), because a figure heard on a call is a rumour until it is on paper.

| Part                     | What to find out                                                         | Common way it misleads                                     |
| ------------------------ | ------------------------------------------------------------------------ | ---------------------------------------------------------- |
| Base                     | Gross or net, currency, paid how many times a year                       | Compared across countries without the same basis           |
| Bonus                    | Target, and what was actually paid out in the last two cycles            | The target is read as a promise                            |
| Equity                   | Type, grant size, vesting schedule, cliff, strike price, exercise window | Counted as cash                                            |
| Sign-on                  | Amount, when paid, repayment period and conditions                       | Counted as yearly pay; clawback missed                     |
| Relocation, learning     | Cap, what is covered, whether repayable                                  | Verbal promise that is not in the letter                   |
| Leave, notice, probation | Days of leave, length of notice both ways, probation terms               | Notice period longer than the time you have before a start |
| On-call                  | Allowance, time off in lieu, rules for rest after a bad night            | "Covered by base" with no rule written down                |

### Equity is not cash

Restricted stock units normally vest on a schedule and become shares or their value. Options give you the right to buy shares at a strike price, which means you pay to exercise and the value is the gap between the price then and the strike. Both depend on the plan document, not on the recruiter's summary. Read for four things: the vesting schedule, any cliff (commonly one year, but not universal, so read it), the strike price for options, and the exercise window after you leave. That window is set by the plan, short windows exist, and a short window can turn paper value into nothing if you cannot afford to exercise in time. I would not quote a number as a norm.

For equity in a company whose shares you cannot sell, apply an explicit haircut and write it down. The candidate below uses 80 percent. That is her judgment about an illiquid grant, not a rule, and the point of writing it down is that you can see what you assumed. If your answer to "what is it worth?" is "I don't know", put zero in the cash comparison and keep the grant as a note beside it.

### Cash now against equity later

| Choice      | What you gain                        | What you carry                                           |
| ----------- | ------------------------------------ | -------------------------------------------------------- |
| More base   | Predictable money, usable on day one | Possibly less upside                                     |
| More equity | Upside if the company does well      | Illiquidity, a cliff, an exercise cost, a chance of zero |

My leaning is to treat base as the number you can plan a life on and equity as a bonus you are happy to receive, unless you have a particular reason to believe in the company and the cash gap is small enough to absorb. Your situation (rent, savings, dependants) changes that more than any rule does.

### Sign-on, clawback and notice

A sign-on bonus often comes with a repayment condition if you leave within a set period. Read the period, the amount, whether it is gross or net, and whether it shrinks over time. A twelve-month clawback on a sign-on you then spend on a deposit is a loan with a trap door. Also read the notice period in both directions and any probation terms, and work out whether your current notice lets you start on the date they want. These are tax-and-law-adjacent, so see the section on professional advice below.

## Clauses worth a lawyer's eyes

You are not trying to out-lawyer the employer. You are trying to find the five or six sentences that change your life later, and to ask someone qualified about them.

- **Non-compete and non-solicit.** How enforceable these are varies widely by country and even by region, and by how they are worded: length, geography, which roles. Do not assume a clause is void because you have read that clauses like it often are. Ask an employment lawyer.
- **IP assignment.** Check the scope. Wording that reaches work done outside hours, or "any invention during the term", can touch side projects and homelab work. If you keep a public portfolio, see [[learn/portfolio-and-homelab-evidence-habit|Career 12: Building a portfolio and a homelab evidence habit]], and ask the employer in writing what is excluded, or for a list of prior work you can attach.
- **Confidentiality.** Normal, but check it does not forbid ordinary things like discussing your own pay where the law allows it.
- **Notice and garden leave.** Whether you can be paid to stay at home during notice, and whether you can start other work in that time.
- **Clawbacks.** Sign-on, relocation, training. Read the period and the amount.
- **Governing law and place.** Which country's law and courts apply, especially if you are remote for a company in another country.

If you cannot read a clause, or a lawyer tells you it is unusual, that is a negotiation point or a reason to decline. It is rarely a reason to sign and hope.

## On-call as a set of facts

"How is on-call?" gets "it's fine, mostly quiet". Ask for things that cannot be answered with a mood.

| Ask                                                                                        | What a good answer sounds like                                    | What the answer tells you                |
| ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------- | ---------------------------------------- |
| How many people are in the rota, and how often is each person on?                          | A number and a shift length, the same from the manager and a peer | Frequency of your own week               |
| Pages per on-call week, out-of-hours pages, and the non-actionable share, for last quarter | Figures, or a clear reason they cannot be shared                  | Whether anyone measures it               |
| Who is primary, who is secondary, and how does escalation work?                            | Named roles, a written path                                       | Whether you will be alone with a problem |
| How is on-call paid or compensated, and how is it tracked?                                 | A model and a tracking method                                     | See the compensation note linked below   |
| What happens after a night of broken sleep?                                                | A written rule about starting later or taking time back           | Whether recovery is policy or a favour   |
| What was the last significant incident, and was there a postmortem?                        | A specific story and a blameless write-up                         | Learning culture                         |
| Do I shadow before I am on the rota?                                                       | Yes, for a stated number of shifts                                | Whether onboarding is planned            |

The compensation models (standby, per call-out, time off in lieu, mixed) are explained in [[management/on-call-compensation-and-recovery|On-call compensation and recovery]], and rotation design in [[management/on-call-health|On-call health]]. That note suggests that a rota with fewer than about five or six engineers is under strain and says to decide the minimum from your own page load; I would use it as a question, not a verdict: if the answer to "how many people?" is three, ask what happens when one is on leave. For what a good postmortem looks like, see [[learn/on-call-incidents-and-postmortems|Incidents 02: On-call, incidents and postmortems]]; if the company publishes incident reports, read them first with [[learn/learning-from-public-incident-reports|Career 11]].

Two things to hold on to. A refusal to share pages-per-week numbers is not a sign of a light load; it is information, and the follow-up is "what stops you sharing it?". And a rota is a trade-off, not a good or a bad: follow-the-sun spreads night work but needs real people in each region, and a small single-region rota is cheaper for the company but harder on each person. Ask which one they chose and why.

## Tooling, level and growth: ask for evidence

You will spend most of your hours in the stack. Ask questions whose answers can be shown.

- **How does a change reach production?** Ask for a diagram or a sample pipeline, and last month's change log. "Mostly automated" could mean anything; a pipeline file or a list of deploys is evidence.
- **What is manual?** Which steps need a person with special access, which are done over SSH, which only one person understands.
- **State and secrets.** Where infrastructure state lives, who can change it, how secrets are stored and rotated. You are looking for a plan, not perfection.
- **How old is the platform?** Versions of the main components and when they were last upgraded. See [[learn/upgrades-patching-and-end-of-life-hygiene|Career 10: Upgrades, patching and end-of-life hygiene]]; an honest "we are two minor versions behind and have a plan" beats "all current".
- **Who owns what?** Who decides, who is on the hook, who reviews.
- **Access and first change.** How long until a new person has access and ships a small change. A company that knows the answer has probably done it.
- **Learning budget and equipment.** Amount, conditions, what happens when you leave.

For growth, ask what level the role maps to and read it against [[management/career-ladder-devops|the DevOps career ladder]], because a title and a level do not always agree. Ask what a promotion requires, how many people were promoted in the last two years, how feedback is given, and how often the manager holds 1:1s ([[learn/feedback-one-on-ones-and-owning-your-growth|Career 16]]). Ask whether there are mentors ([[learn/finding-and-working-with-a-mentor|Career 14]]). Ask how long people on the team have been there and who left lately. A team of people who all started in the last six months, or a manager who will not discuss tenure, is data.

### Who to ask

| Person                    | Good for                                        | How to get access                                           |
| ------------------------- | ----------------------------------------------- | ----------------------------------------------------------- |
| Hiring manager            | Expectations, level, growth, priorities         | Already in the process                                      |
| A peer, alone             | What the week really looks like, on-call, tools | Ask the recruiter for a short call with someone on the team |
| Someone who left recently | Why they left, what they would ask              | Only if you can find one without breaching anyone's privacy |

Good questions ask for an example, not an opinion: "Tell me about the last time a deploy went wrong" works better than "Do you have a blameless culture?". Be ready for a company to decline a peer call; that is a data point too, though a smaller one than a refusal to share on-call numbers.

## Red flags and green signs

None of these decides anything alone; they are prompts to ask a follow-up.

| Warning sign                                            | Reassuring sign                                                  |
| ------------------------------------------------------- | ---------------------------------------------------------------- |
| Vague on-call answers; "we don't track that"            | Specific numbers and named examples                              |
| Expectations only spoken, nothing in writing            | A written job description and a written offer                    |
| Stories where one person "just fixes it" every time     | A rota, a runbook and a second person who can act                |
| No postmortems, or blame in how incidents are described | A recent incident told plainly, with changes that came out of it |
| "We are a family" used where a policy would be expected | Honest "we are working on that" with a plan and an owner         |
| Unpaid on-call with no rest rule                        | A written model and a recovery rule                              |
| Pressure to decide the same day                         | A reasonable decision window, agreed in writing                  |
| Peer access refused                                     | A peer call arranged without fuss                                |

## What an offer sheet cannot show

A comparison sheet captures what has a number. It does not capture whether you will like the people, whether the manager will advocate for you, or whether the roadmap is real. It does not capture the effect of a rota on your sleep, which is a function of the pages-per-week you were or were not given. It cannot show company risk: whether the funding runs out, whether a reorganisation is coming. It cannot show how a company behaves when you disagree, which is the most important thing and the one you only partly see during the process.

So the sheet is for the countable part, and the rest is a short list of written notes ("peer sounded tired", "manager answered every question without pausing") and your own gut check. Do not pretend the gut has no weight, and do not let it override a number you can actually check.

## Choices the candidate argued with herself

### A higher offer with a heavy rota against a lower one with a sustainable one

| Question                       | Higher base, heavier on-call                            | Lower base, lighter on-call      |
| ------------------------------ | ------------------------------------------------------- | -------------------------------- |
| Money                          | More, with a clawback and an illiquid grant             | Less, simpler, no repayment risk |
| On-call                        | More weeks a year, numbers not shared                   | Fewer weeks, numbers shared      |
| What you can verify            | Little                                                  | More                             |
| What you lose if it goes wrong | A year of poor sleep, possibly repayment of the sign-on | A smaller raise at the next move |

I lean to the option I can verify when the cash gap is modest, because the gap is recoverable and a year of bad nights is not. If the gap is large for you (debt, a visa, a family), the answer may reverse, and that is a legitimate choice. State it to yourself as a trade you are making.

### Push hard or accept

A firm push can cost goodwill and, rarely, the offer; a soft push can leave money or terms on the table. A measured push means one clear, reasoned request, made once, with the whole package in view, followed by a decision. Pushing three rounds on base alone is the failure mode, because by then you are negotiating against yourself.

### Negotiate by phone or in writing

A call is warmer and quicker; writing leaves a record and gives both sides time to check with a manager. I would use a call to explore and writing to confirm, and I would not treat anything as agreed until the revised offer is in writing.

## One candidate, two offers, a week of decisions

### Day 0: the verbal number

Mira, a platform engineer with three years in, got a call from a freight-software company, Company A, with a verbal figure and a deadline of Friday. The first fork was whether to say "great, I'm in" while the recruiter was warm. She said she was pleased, asked for the full package in writing, and asked what the process was for questions to the team. That cost her nothing and it turned out to matter.

### Day 1: the written offer

The letter arrived with a base of 62,000, a bonus described as "up to 8 percent", an option grant, a 4,000 sign-on and twelve months of repayment if she left. Her other offer, from a small company called Company B, was in the same range at 56,000 with a learning budget of 1,000 and 28 days of leave. In her head she had "62 against 56". She wrote both packages into a sheet like the one in exercise 1 and realised the sign-on had been sitting in her mental total as yearly pay. It was a one-off.

Her first mistake came here. On a short call she told the Company A recruiter that she held "another offer around 70". The 70 was really Company A's year-one total with the sign-on and bonus folded in, not a base. The recruiter asked "70 base?" and she had to correct herself. A number you cannot defend costs credibility, and she resolved to say only what she could show.

### Day 2: asking about on-call

Company A's manager answered every on-call question smoothly: "mostly quiet, we look after each other". When Mira asked for the out-of-hours page count for last quarter, he said they did not track it. She asked whether a peer could talk to her; he agreed after a pause and set up a call for the next day. Company B's lead sent, unprompted, a one-page summary of last quarter: a rota of nine, an average of three out-of-hours pages per on-call week, and a link to a redacted postmortem.

The second fork was how much weight to give the Company A peer's account. He said the rota was six, that last month had a rough week with broken nights, and that there was no written rule about starting late afterwards. One person's recollection is a report, not a measurement, and he had reasons to be careful. But it matched the manager's missing figures, and she treated the two together as a pattern, not as proof.

### Day 3: the sheet, and a confidentiality slip

She built the sheet with the script from exercise 5. On the invented inputs it showed Company A ahead on money (67,000 steady-state against 56,750), but with about 8.7 on-call weeks a year against 5.8, and page counts "not given" for one side. She had marked the options at an 80 percent haircut because the company was private and the exercise window in the plan was 90 days, which she was not sure she could fund.

During the peer call with Company B she began describing how many pages her current team got and which client had caused the worst one. She stopped mid-sentence and rephrased it as a general pattern: "a noisy alert that nobody owned". Disclosing a current employer's incidents, clients or pay is a breach of trust and possibly of her contract, and being asked a good question is not a reason to answer it. The fix is to prepare two or three generalised stories beforehand.

### Day 4: the deadline and the counter

Company A's recruiter reminded her the offer expired on Friday. She wrote asking for until the following Tuesday, giving the reason that she needed to read the plan document and the contract with a lawyer. They gave her until Monday. She read that as neutral: a short extension, not a hostile one. A flat refusal would have been information too.

She then wrote to Company B. Her question to herself was "would I be fine if they said no?". The answer was yes: the offer as written was one she would accept. She asked for three things, each with a reason: a base of 58,000 (her research of the market for the level, which she cited), a learning budget of 2,000 (she planned one certification), and a start date four weeks out (her notice period). She did not mention Company A's figures.

Company B's reply: the band was fixed and 56,000 stayed, but they would raise the learning budget to 2,000, agree the start date, and write the post-incident recovery rule into the offer letter. She had not asked for the last one by name, but it had come up in her questions.

### Day 5: deciding, declining in writing

Company A was higher in cash by about 10,000 a year on her assumptions. Against that were a twelve-month clawback, an illiquid grant she had valued at close to nothing, a rota she could only partly verify and a manager who would not share the numbers. Company B was lower, but she could see the pages, the rota, the recovery rule and a postmortem. She chose Company B and said so plainly to herself: this is a trade of money for verifiability, and she would revisit it if her situation changed.

She declined Company A in writing, thanked them, gave a brief honest reason ("a better fit on how the team runs on-call") and did not criticise them. She read the final Company B contract line by line for the clawback, IP clause and notice period, and took the two clauses she did not understand to an employment lawyer. Only after that did she sign, and she gave notice at her current job once the countersigned contract was back.

### What went wrong, and what she would change

She added a one-off sign-on to a yearly total, quoted a number she could not defend, nearly answered a confidential question and had to ask for more time to read documents she should have asked for on day 1. She would ask for the plan document and draft contract with the first written offer, and prepare her generalised stories before the first peer call.

## Tax, contractor or employee, visas and relocation

Keep this part general and ask a professional. The same headline figure can mean very different take-home pay depending on the country, whether it is gross or net, social contributions and the currency in which it is paid. Being an employee and being a contractor or sole proprietor can carry different tax, pension and benefit effects, as well as different protections if the work ends; check with an accountant in the relevant country before you accept a contractor arrangement, and do not assume the numbers translate. If the job involves relocation or a visa, sponsorship rules, how long the permit lasts and what happens if you leave are questions for an immigration adviser, and a relocation clawback is a clause to read like any other. No country-specific rule was verified for this lesson, so rely on local professional advice for yours.

Compare across countries or currencies only on one basis: the same currency, gross against gross or net against net, with social contributions and benefits treated the same way, and the exchange rate and its date written down.

## Negotiating respectfully

1. **Learn the range early if they will share it.** Pay transparency rules are changing: the EU directive (EU) 2023/970 set a deadline of 7 June 2026 for member states to transpose it, including pay information before hiring and limits on asking about pay history. I do not know the transposition status in any given country as of 2026-12-03, so check the national text. Several places elsewhere restrict salary-history questions too; check locally.
2. **Negotiate the package.** Within a fixed band, base is often the least flexible part, while start date, sign-on, title, learning budget, leave and on-call terms can move. That is a common practitioner observation, not a measured fact, so test it for your company instead of assuming it.
3. **Give a reason with each ask.** "A budget of 2,000 because I plan to sit one certification this year" is easier to approve than "more budget".
4. **Ask for time when the deadline is short,** in writing, with a reason.
5. **Do not bluff a competing offer** or state a number you cannot show. If you have another offer, you may say you do, without disclosing its details if you prefer.
6. **Finish negotiating before you sign or resign,** and get the final terms in writing.
7. **Accept or decline in writing,** warmly, and keep the door open.

### A message you can adapt

The numbers are invented; change every one of them for your own case.

```text
Subject: Offer for Platform Engineer - a few questions before I accept

Hello Alex,

Thank you for the offer. I would like to accept, and I have three points
I would like to discuss before I do.

1. Base: the offer is 56,000. Based on the roles I have compared at this
   level, I was hoping for 58,000. If the band is fixed, I understand.
2. Learning budget: I plan to sit one certification this year, which
   would cost about 1,800. Could the budget be 2,000?
3. Start date: my notice period ends on 14 January, so a start on 15
   January would work well.

Could you also send the equity plan document and the full contract, so
I can read both before I sign? I would like to give you an answer by
Monday.

Thank you,
Mira
```

### Exploding offers

An offer with a very short deadline is common. Asking for reasonable time, in writing and with a reason, is ordinary practice. How they respond tells you something: a short extension is neutral; a flat refusal to give a business day to read a contract is worth noting, and may be a reason to ask more questions.

### Confidentiality while you answer

Do not disclose your current employer's confidential pay data, clients, systems or incident details to help your answer sound better. Use generalised, non-confidential examples ("a noisy alert nobody owned"), and prepare two or three before you start talking to people.

## Small gaps, and the lines worth walking away over

I would not push hard when the gap is small, when the role is a strong learning one you actively want, or when the team is one you already trust from working with them. A third round of haggling over a few hundred a year costs more than it earns.

I would walk away from on-call that I could not sustain with my own life (a small rota with no rest rule and no numbers), from unpaid overtime written into the contract, from a contract I cannot read or have not been allowed to have reviewed, and from a company that treats a request for time as a hostile act. Walking away is a legitimate result of the process; it means the process worked.

## Hands-on exercises

Everything here is paper and a plain text file, except the optional script. Use invented numbers; do not copy real offers into any of these files. Keep them in a temporary directory, not in a repository.

1. **Compare two invented offers on one sheet.** Create a file outside any repo and fill it in with the two offers below, then add one line per assumption.

   ```bash
   WORK="$(mktemp -d "${TMPDIR:-/tmp}/offer-lesson.XXXXXX")"
   cat > "$WORK/sheet.md" <<'EOF'
   # Offer sheet (invented numbers)

   | Item                       | Offer A (Company A) | Offer B (Company B) |
   | -------------------------- | ------------------- | ------------------ |
   | Base (gross, EUR)          | 62,000              | 56,000             |
   | Bonus target / actually paid | up to 8% / 5%     | none               |
   | Equity                     | options, 12,000 paper value, 4-year vest, 1-year cliff, 90-day exercise window | none |
   | Sign-on / repayment        | 4,000 / 12 months   | none               |
   | Leave days                 | 25                  | 28                 |
   | Learning budget            | none                | 1,000              |
   | Rota size, on-call pay     | 6, 150 per week     | 9, time off in lieu |
   | Out-of-hours pages / week  | not given           | 3                  |
   | Notes                      | peer: rough month   | postmortem shared  |

   ## Assumptions
   - Equity haircut 80 percent, because it is illiquid.
   - Bonus counted at what was paid last year, not the target.
   - Sign-on counted in year one only.
   - Learning budget counted at 750, the part of the 1,000 I expect to use before I plan any certification.
   EOF
   cat "$WORK/sheet.md"
   ```

   Expected output: the file is printed back. Now answer on paper: which offer is higher in year one, which is higher steady-state, and which cells are guesses? Illustrative answer: Offer A is higher in both, and the guesses are the haircut, the bonus and the learning budget. If you see something else: an empty print means the `EOF` line was indented when you pasted it, so paste again with it at the start of its line.

2. **Score invented on-call answers against the question list.** Score each answer 0 (evasive), 1 (partial) or 2 (specific and checkable), using the seven questions in the on-call table.

   ```text
   Team X manager's answers (invented):
   Q1 Rota size?               "About six, I think, depends on holidays."
   Q2 Pages and non-actionable? "We don't track that; it's mostly quiet."
   Q3 Primary and secondary?   "Primary is whoever is on; I'm the backup."
   Q4 Compensation?            "It's covered in base, we are flexible."
   Q5 After a broken night?    "People use judgment."
   Q6 Last incident?           "A DNS thing in the autumn. We fixed it quickly."
   Q7 Shadowing?               "Yes, two shifts before you go solo."
   ```

   Expected result (illustrative): Q1 gets 1, Q2 gets 0, Q3 gets 1, Q4 gets 0, Q5 gets 0, Q6 gets 1, Q7 gets 2, a total of 5 out of 14. Write one follow-up question for each zero. If you see something else: a higher score is fine if you can say what made the answer checkable; the exercise is the follow-ups, not the sum.

3. **Find the red flags in an invented offer-letter excerpt.** Read the excerpt and list every clause you would ask a lawyer about.

   ```text
   4. Sign-on. A payment of 6,000 is made on the first payroll. If employment ends
      for any reason within 24 months, the full amount is repayable within 14 days.
   6. Working time. Base salary covers all hours worked, including overtime and
      out-of-hours availability, for which no additional remuneration is due.
   9. Inventions. All inventions and works conceived by the Employee during the
      term of employment, whether or not during working hours or using Company
      resources, belong to the Company.
   11. Restriction. For 18 months after leaving, the Employee shall not work for
       any business that competes with the Company anywhere in the world.
   14. Acceptance. This offer lapses at 17:00 tomorrow.
   ```

   Expected result (illustrative): clause 4, a 24-month repayment of the full amount "for any reason"; clause 6, unpaid on-call and overtime with no rest rule; clause 9, an IP assignment that reaches non-work hours and side projects or homelab work; clause 11, a broad non-compete (enforceability depends on where you live, so ask a lawyer); clause 14, a deadline of about a day. Beside each, write the question you would send. If you see something else: you may have found others, such as missing probation terms, which is fine; the goal is a list you could hand to a lawyer.

4. **Write a counter-proposal and apply the test.** Using the message earlier as a template, write your own with invented numbers, three asks each with a reason, and a request for the plan document and contract. Then answer these on one line each:

   - If they said no to every ask, would I accept the offer as written?
   - What is the lowest outcome I would still be glad to take?
   - Is every number in the message one I can defend from something I can show?

   Expected result: a message of about 150 words, and three written answers. If the first answer is "no", you are not ready to negotiate; you are ready to decline or to ask more questions first.

5. **Optional: normalise the numbers with a small script.** Python 3.11 or newer, standard library only, no packages installed. It stops with a message when a field is missing or the currencies differ, and shows "NOT GIVEN" for missing page counts instead of treating them as zero.

   ```bash
   : "${WORK:?WORK is not set; run exercise 1 first}"
   [ -d "$WORK" ] || { echo "WORK is not a directory; run exercise 1 first" >&2; false; }

   cat > "$WORK/offers.json" <<'EOF'
   {
     "offers": [
       {"name": "Company A", "currency": "EUR", "base": 62000, "bonus_paid_pct": 5, "signon": 4000,
        "equity_value": 12000, "equity_haircut_pct": 80, "vest_years": 4,
        "allowance_per_week": 150, "rota_size": 6, "benefits_value": 0, "leave_days": 25,
        "oob_pages_per_oncall_week": null},
       {"name": "Company B", "currency": "EUR", "base": 56000, "bonus_paid_pct": 0, "signon": 0,
        "equity_value": 0, "equity_haircut_pct": 100, "vest_years": 4,
        "allowance_per_week": 0, "rota_size": 9, "benefits_value": 750, "leave_days": 28,
        "oob_pages_per_oncall_week": 3}
     ]
   }
   EOF

   cat > "$WORK/compare_offers.py" <<'EOF'
   #!/usr/bin/env python3
   """Normalise job offers from a JSON file onto one basis. Standard library only."""
   from __future__ import annotations

   import json
   import sys

   REQUIRED = (
       "name", "currency", "base", "bonus_paid_pct", "signon", "equity_value",
       "equity_haircut_pct", "vest_years", "allowance_per_week", "rota_size",
       "benefits_value", "leave_days",
   )


   def load(path: str) -> list[dict]:
       with open(path, encoding="utf-8") as fh:
           data = json.load(fh)
       if not isinstance(data, dict) or not isinstance(data.get("offers"), list):
           raise ValueError('the top level must be an object with an "offers" list')
       offers = data["offers"]
       if len(offers) < 2:
           raise ValueError("need at least two offers to compare")
       for offer in offers:
           if not isinstance(offer, dict):
               raise ValueError("each offer must be an object")
           missing = [key for key in REQUIRED if key not in offer]
           if missing:
               raise ValueError(f"{offer.get('name', '?')}: missing fields {missing}")
           for key in REQUIRED[2:]:
               value = offer[key]
               if isinstance(value, bool) or not isinstance(value, (int, float)):
                   raise ValueError(f"{offer['name']}: {key} must be a number")
           pages = offer.get("oob_pages_per_oncall_week")
           if pages is not None and (isinstance(pages, bool) or not isinstance(pages, (int, float))):
               raise ValueError(f"{offer['name']}: oob_pages_per_oncall_week must be a number or null")
           if offer["rota_size"] < 1 or offer["vest_years"] < 1:
               raise ValueError(f"{offer['name']}: rota_size and vest_years must be at least 1")
           if not 0 <= offer["equity_haircut_pct"] <= 100:
               raise ValueError(f"{offer['name']}: equity_haircut_pct must be 0 to 100")
       if len({o["currency"] for o in offers}) != 1:
           raise ValueError("offers use different currencies; convert them first, on one stated basis")
       return offers


   def normalise(o: dict) -> dict:
       bonus = o["base"] * o["bonus_paid_pct"] / 100
       equity = o["equity_value"] * (1 - o["equity_haircut_pct"] / 100) / o["vest_years"]
       weeks = 52 / o["rota_size"]
       oncall_cash = weeks * o["allowance_per_week"]
       steady = o["base"] + bonus + equity + oncall_cash + o["benefits_value"]
       pages = o.get("oob_pages_per_oncall_week")
       return {
           "name": o["name"], "base": o["base"], "bonus": bonus, "equity": equity,
           "oncall_cash": oncall_cash, "benefits": o["benefits_value"],
           "steady": steady, "year_one": steady + o["signon"],
           "oncall_weeks": weeks, "leave": o["leave_days"],
           "pages_year": None if pages is None else pages * weeks,
       }


   def main(argv: list[str]) -> int:
       if len(argv) != 2:
           print("usage: compare_offers.py OFFERS.json", file=sys.stderr)
           return 2
       try:
           rows = [normalise(o) for o in load(argv[1])]
       except (OSError, ValueError, KeyError, TypeError, json.JSONDecodeError) as exc:
           print(f"error: {exc}", file=sys.stderr)
           return 1
       labels = [
           ("base", "base"), ("bonus (as paid)", "bonus"), ("equity per year, after haircut", "equity"),
           ("on-call allowance per year", "oncall_cash"), ("benefits you will use", "benefits"),
           ("steady-state annual", "steady"), ("year one (adds sign-on)", "year_one"),
           ("on-call weeks per year", "oncall_weeks"), ("leave days", "leave"),
       ]
       print(f"{'':34}" + "".join(f"{r['name']:>12}" for r in rows))
       for label, key in labels:
           print(f"{label:34}" + "".join(f"{r[key]:>12,.1f}" if key == "oncall_weeks" else f"{r[key]:>12,.0f}" for r in rows))
       print(f"{'out-of-hours pages per year':34}" + "".join(
           f"{'NOT GIVEN':>12}" if r["pages_year"] is None else f"{r['pages_year']:>12,.0f}" for r in rows))
       if any(r["pages_year"] is None for r in rows):
           print("warning: page counts missing for at least one offer; that is a gap, not a zero", file=sys.stderr)
       return 0


   if __name__ == "__main__":
       sys.exit(main(sys.argv))
   EOF

   python3 -I "$WORK/compare_offers.py" "$WORK/offers.json"
   ```

   Expected output for these inputs:

   ```text
                                     Company A   Company B
   base                                    62,000      56,000
   bonus (as paid)                          3,100           0
   equity per year, after haircut             600           0
   on-call allowance per year               1,300           0
   benefits you will use                        0         750
   steady-state annual                     67,000      56,750
   year one (adds sign-on)                 71,000      56,750
   on-call weeks per year                     8.7         5.8
   leave days                                  25          28
   out-of-hours pages per year          NOT GIVEN          17
   warning: page counts missing for at least one offer; that is a gap, not a zero
   ```

   The script treats the missing page count as a gap, and the warning goes to stderr, so it may appear before the table when both share a terminal. Try changing `equity_haircut_pct` to 0 and watch the ranking tighten, then change one currency to "USD" and watch it refuse. The script is arithmetic, not advice: it cannot weigh sleep. If you see something else: `WORK is not set` means you are in a new shell, so run exercise 1 first (or set `WORK` to a directory you created); `error: ... missing fields` names the key to add, and `must be a number` names the field to fix; `python3: command not found` means Python is not installed, and the exercise is optional.

6. **Clean up.** Remove only the temporary directory this lesson created.

   ```bash
   case "${WORK:-}" in */offer-lesson.*) [ -d "$WORK" ] && rm -rf "$WORK" ;; *) echo "WORK is not the offer-lesson directory; not removing anything" >&2 ;; esac
   unset WORK
   ```

   If you see something else: in a new shell `WORK` is empty and the guard removes nothing, so delete the directory by hand.

## Common mistakes

- Comparing headline base only. Build the one-sheet comparison with bonus, equity, benefits and on-call pay on the same basis, and put the sign-on in year one only.
- Counting unvested or illiquid equity as cash. Apply an explicit haircut and write it next to the number.
- Accepting a verbal offer, or resigning before the written offer and contract are final. Ask for the written package and read the clauses first.
- Missing the clawback or the non-compete. Read the repayment period and the restriction wording, and get a lawyer's view when it matters.
- Asking about on-call only in general terms. Ask for rota size, page counts, out-of-hours pages, the last incident and its postmortem, and the pay and recovery rules.
- Reading a refusal to share on-call numbers as a light load. Treat it as information and ask why.
- Asking only the hiring manager. Ask a peer alone, and someone who left recently if you can.
- Bluffing about a competing offer, or stating a number you cannot defend. Give a reason for each ask; "no" is an answer.
- Negotiating after you have signed. Finish before you accept.
- Disclosing confidential details of your current employer while answering questions. Use generalised, non-confidential examples.
- Comparing gross figures across countries or currencies. Normalise currency, tax basis and benefits, and ask an accountant.
- Storing real offer numbers in a repository or a shared file. Keep the sheet outside any repo and use invented numbers in anything you publish.
- Treating this lesson as legal, tax or immigration advice. Ask a professional in the relevant country.
- Skipping the step after yes: start date, whether you shadow on-call first and equity paperwork. Confirm each in writing, then follow [[learn/first-90-days-in-a-new-devops-job|Career 15]].

## Check your understanding

1. A package has a 4,000 sign-on with a 12-month repayment clause. How does it appear in the year-one and steady-state comparison, and what do you check in the letter?
2. Why is an option grant in a private company a poor thing to count as cash, and what four things do you read in the plan?
3. A manager says "we don't track pages". What does that tell you, and what is your next question?
4. Why ask a peer alone, and what do you do with what the peer says?
5. A recruiter gives you a one-day deadline. What do you do, and what does the response tell you?
6. What does "would I be fine if they said no?" protect you from?

> [!question]- Answers
>
> 1. It belongs in year one only, not the steady-state figure. Check the repayment period, whether the amount is gross or net, whether it shrinks over time, and what ends the repayment obligation.
> 2. It is illiquid and uncertain, and you pay to exercise. Read the vesting schedule, any cliff, the strike price and the post-departure exercise window. Apply a stated haircut or count it as zero in the cash comparison.
> 3. That nobody measures the load, or will not share it, which is data in itself. Ask what stops them sharing it, and how they would know if the rota became too heavy.
> 4. A peer is more likely to describe the real week without the manager listening. Treat it as one person's report, compare it with the manager's answers and look for a pattern, not a verdict.
> 5. Ask in writing for a reasonable extension, with a reason, such as reading the contract. A short extension is neutral; a flat refusal is a reason to ask more questions.
> 6. It stops you from negotiating from fear, or asking for something you could not live without hearing "no". If the answer is not "yes, I would accept as written", gather more information before you push.

## Next steps

This is an optional Going deeper lesson of Stage 11. Previous optional lesson: [[learn/interview-preparation-for-devops-roles|Career 24: Preparing for DevOps and SRE interviews with labs]]. Next optional lesson: [[learn/learning-an-unfamiliar-platform-or-codebase-fast|Career 26: Learning an unfamiliar platform or codebase fast]]. After you accept, move to [[learn/first-90-days-in-a-new-devops-job|Career 15: Your first 90 days in a new DevOps job]]. For interview preparation before an offer exists, see [[learn/interview-preparation-for-devops-roles|Interview preparation for DevOps roles]] and the Interviews section of [[learn/becoming-a-middle-devops-engineer|Career 01]]; for the employer's side of a raise or counter-offer, see [[management/pay-reviews-raises-and-counter-offers|Pay reviews, raises and counter-offers]]. Back to [[learn/index|the learning path]].

## Sources

- Directive (EU) 2023/970 on pay transparency, EUR-Lex (https://eur-lex.europa.eu): the pay-range disclosure and pay-history provisions, and the transposition deadline of 7 June 2026. Check the Official Journal text for the exact wording and your country's national law for its transposition status.
- The equity plan document and the grant agreement from the company in question: vesting, cliff, strike price and post-departure exercise window. These are plan-specific.
- Employment-law and tax guidance from the authority or a qualified adviser in your own country, for non-compete, IP assignment, notice, clawback, contractor status and social contributions.
- Immigration guidance from the authority or an adviser for the destination country, for sponsorship and permit conditions.
- The notes linked in the text: [[management/on-call-compensation-and-recovery|On-call compensation and recovery]], [[management/on-call-health|On-call health]] and [[management/career-ladder-devops|the DevOps career ladder]].

The sources were not re-checked on 2026-12-03.

## Related

- [[learn/first-90-days-in-a-new-devops-job]]
- [[learn/interview-preparation-for-devops-roles]]
- [[management/pay-reviews-raises-and-counter-offers]]
- [[management/hiring-devops-engineers]]
- [[management/on-call-compensation-and-recovery]]
- [[learn/feedback-one-on-ones-and-owning-your-growth]]
