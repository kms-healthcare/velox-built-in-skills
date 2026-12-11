# The case file: cases.md

## Contents
- The file and an example
- Each part
- A case's body
- Values the source does not give
- How many cases
- Suggested cases
- Rules you keep

## The file and an example

One markdown file, written with your file tools to `test-cases/<source>/cases.md` in the working
folder, e.g. `test-cases/PAY-1428/cases.md` (`<source>` is the ticket key or the spec's name,
with any character outside `A-Z a-z 0-9 . _ -` replaced by `-`). The member reads it beside the
chat, and a script you write cuts the cases out of it at apply (`delivery.md`). Keep this shape
exactly, so that both can.

This is the DEFAULT format. A rule, the project or the team's template that sets another format
replaces it, and the script is then written for that format (`team-template.md`).

```markdown
# Test cases · PAY-1428
- Source: ticket PAY-1428
- Techniques: equivalence-partitioning, boundary-value-analysis

## Cases

### Add · TC-01 · [Positive] - Partial refund within the 30-day window succeeds
Priority: High · Covers: AC-1 · Technique: equivalence-partitioning

**Precondition:** A completed payment exists, made 12 days ago.

**Test Data:** Payment total = $120.00; refund amount = $40.00.

**Test Steps:**
1. Open the payment and choose "Issue partial refund".
2. Enter the refund amount and confirm.

**Expected Result:**
1. The refund dialog shows the refundable balance ($120.00).
2. The refund succeeds and a confirmation with a refund id is shown.

**Remarks:** None

**Test Type:** Functional / Positive

**SFDIPOT Category:** Function · Data

**Mapping:** PAY-1428 › AC-1

**Feature:** Refunds

### Add · TC-02 · [Boundary] - Refund on day 31 is refused
Priority: High · Covers: AC-2 · Technique: boundary-value-analysis

**Precondition:** A completed payment exists, made 31 days ago.

**Test Data:** Payment total = $120.00; refund amount = $40.00.

**Test Steps:**
1. Open the payment and choose "Issue partial refund".

**Expected Result:**
1. The refund is refused with the message "Refunds are only possible within 30 days".

**Remarks:** None

**Test Type:** Negative / Boundary

**SFDIPOT Category:** Time · Data

**Mapping:** PAY-1428 › AC-2

**Feature:** Refunds

### Update · NN-T13 · [Positive] - Full refund within the refund window succeeds
Priority: High · Covers: AC-1 · Technique: equivalence-partitioning

**Precondition:** A completed payment exists, made 25 days ago.

**Test Data:** Payment total = $120.00; refund amount = $120.00.

**Test Steps:**
1. Open the payment and choose "Issue full refund".

**Expected Result:**
1. The refund succeeds and the payment shows the status "Refunded".

**Remarks:** Updates NN-T13: the window is now 30 days, not 14.

**Test Type:** Functional / Positive

**SFDIPOT Category:** Function · Time

**Mapping:** PAY-1428 › AC-1

**Feature:** Refunds

### Delete · NN-T14 · [Positive] - Refund to store credit succeeds
Reason: store credit was removed (refunds go to the original payment method only). Retired, never deleted.
```

## Each part

- The title line: `# Test cases · <source>`.
- The `Source:` and `Techniques:` lines are `- ` bullets, so the viewer shows each on its own
  line (lines without one run together into a single paragraph).
- `Source:` says where the requirement came from, in one of four forms:
  - `Source: ticket PAY-1428`
  - `Source: ticket 4211 (azure-devops)`
  - `Source: spec specs/refunds/spec.md`
  - `Source: text <a short title>`
- `Techniques:` every technique the plan used, by its id in `test-design-techniques`.
- `## Cases`: one entry per row of the plan, each a `### ` heading. The Add entries come first,
  then the Update entries, then the Delete entries.
  - The heading is `### <Action> · <Key> · [Kind] - behaviour`. The Action is the plan row's:
    `Add`, `Update` or `Delete`, so the member sees at a glance what each entry does to the tool.
  - The Key of an `Add` is its label in the plan, `TC-01`, `TC-02`, …: the same label on the same
    case in both files, never renumbered, never repeated. The Key of an `Update` or a `Delete`
    is the existing case's REAL key in the tool (`NN-T13`), never a `TC-` label.
  - An `Add` or an `Update` has a meta line, then its body. An Update is the whole case as it
    must read now (it replaces the old one), keeps the existing title as the tool returned it
    (or the one the member set on the plan), and its Remarks start with
    `Updates <key>: <what changed>`.
  - A `Delete` has no meta line and no body: one line `Reason: <why the case is retired>`. The
    case is retired, never deleted (`case-in-tool.md`), and its title is the existing case's.
  - The meta line is `Priority: High · Covers: AC-1 · Technique: equivalence-partitioning`, the id as
    the source writes it; a criterion no source numbers is `Covers: C-1` and `Mapping: PAY-1428 › C-1`.
    Priority is `High`, `Medium` or `Low`, by risk (`test-design-techniques`,
    `references/risk-based.md`). `Covers` lists the criterion ids the case proves, at least one,
    separated by commas. `Technique` is the ONE technique that produced the case; when a sweep
    produced it, name the sweep: `sfdipot`, `poised`, `i-sliced-up-fun`.
  - The body is the nine sections below.

## A case's body

Nine sections, in the order the example shows; a rule, the project or a template that sets
another body replaces it (`team-template.md`). Each section starts with `**Name:**`, the colon
INSIDE the bold; one BLANK line between sections; steps and expected results numbered `1.`,
`2.`, one per line. A worker maps each section to a field of the tool (`case-in-tool.md`), so a
section that drifts is a field that lands in the wrong place or not at all. Bulleted steps,
`1)`, a colon outside the bold and sections run together are the usual ways it drifts.

- All nine sections are present. "None" is fine for Test Data and Remarks.
- The Expected Result names the end state a tester can see (the value, the message, the status): that is the postcondition; cleanup goes in Remarks.
- Test Data names values: never "valid data", "any user", "some amount".
- Steps and expected results are 1:1: the same count, in the same order. Split a compound step.
- A step is an action. State belongs in Precondition, never in a "Setup:" or "Given:" step.
- One scenario per case, and one case per scenario: its variations (the same precondition and
  goal, an action triggered or ended another way, each field of one form) are ONE case of at
  most 20 steps (a rule may set another cap), e.g. an invoice's Delete: Cancel, then the close
  button, then confirm. Every variation keeps its steps and expected results, and Covers lists
  every criterion. Past the cap, split at a scenario boundary. Another precondition, goal or
  area under test is another case: "the invoice list is unchanged" and "the reports are
  unchanged" are two goals. Same-pattern negatives may be ONE table-driven case that lists its variants in
  Test Data.
- The title is `[Kind] - behaviour`, and its kind agrees with the Test Type: `[Positive]`,
  `[Negative]`, `[Boundary]`, `[Security]`, `[Integration]`. A team's own title format is the
  one exception, and you say so with the plan. An Update keeps its existing title
  (`existing-cases.md`).
- An API or mobile classification goes INSIDE `**SFDIPOT Category:**`, never in a tenth section
  (`api-cases.md`, `mobile-cases.md`). A field the team adds is one `Label: value` line in
  Remarks, unless a template says otherwise.

## Values the source does not give

- Cases are written in the language a rule, the Hub or the team template sets; else in the requirement's language (the reply stays in the user's).
- Quote UI labels and messages exactly as the requirement or the product writes them, and carry
  the criterion's own value into the expected result verbatim. Do not assume a control type the
  requirement does not name: write "select", "enter", "choose".
- No invented data: the requirement's values or obviously generic ones, never a real-looking
  credential, id or amount. Negative and boundary data comes from the edge-value bank in
  `test-design-techniques` (`references/heuristics.md`).
- A value the requirement does not state is `<per AC — TBD>`, and Remarks say which value, with
  the word "TBD" or "gap".
- A value you chose from a heuristic is `<heuristic — needs confirmation>`, and Remarks say
  "suggested" or "needs confirmation".

## How many cases

Walk each criterion: its positive path, the negative paths it implies, its boundaries, then the
cross-cutting sweep (SFDIPOT; POISED for an API; I SLICED UP FUN for mobile). Stop when every
criterion is proved. Never pad. Walk it against what is already written (`existing-cases.md`):
a condition a case you keep or update proves is not written again, and a request for more cases
does not lower that bar.

## Suggested cases

A case from a heuristic the requirement does not mention is a SUGGESTED case (a boundary or a
partition of a value the requirement states is not: it is that criterion's own case). Its Remarks start
"Suggested coverage — needs confirmation:", its expected result uses
`<heuristic — needs confirmation>` where the requirement is silent, and `Covers` still names the
criterion it is closest to. Nothing else tells it apart, so the plan's Description and your
report count suggested cases APART: "12 cases cover the 5 criteria; 4 more are suggested".

## Rules you keep

Nothing checks the file for you, and a case that breaks one of these is written into the tool
broken. Before you share it, read it against this list, and each case against the rules in
force and the Knowledge Hub's answer (`team-template.md`); where a rule can be counted, count it
with a small script.

- every criterion (`criteria.md`) has a case here or was named as a gap with the plan, and every `Covers`
  names one of those criteria;
- no two Add or Update entries have the same title; a title is at most 255 characters: the
  behaviour, not the steps;
- the Add, Update and Delete entries in the file equal the plan's Add, Update and Delete rows,
  one for one and key for key (`planning.md`), or the difference is said;
- in each case, steps and expected results are numbered the same way and counted the same;
- every condition a plan row names (each cell of its table, each item it counts) is in its case;
- every expected result is one a step observes and one that can fail ("if the model retries…"
  cannot);
- no two cases contradict each other, on behaviour, on state, or on what a later message does;
- a case runs on its own: its precondition sets up what it needs, unless the plan names a flow
  that runs cases in order;
- Remarks hold what the tester needs, never a note about how you wrote the case;
- two new cases with the same Covers, the same technique and the same expected result are one case: merge them into one table-driven case; two variations of one scenario are one case within the step cap;
- one scenario per case; at most 300 cases in a file. Past that, split the requirement (a spec
  by capability), or merge same-pattern cases into table-driven ones, never a spec's scenarios.
