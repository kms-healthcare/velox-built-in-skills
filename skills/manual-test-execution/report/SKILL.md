---
name: manual-test-execution-report
description: Step 3 of a manual test run in the chat — on the "Run finished" fact card, post the RUN REPORT card from that message only: the outcome first, a row per case (failed and blocked open, passed collapsed); then one closing line with the suggested next steps (submit bugs, sync results).
---

# The report: one card, from the run's own results

**The app composes the card.** When the "Run finished · …" fact carries a program in an `openui`
block, call `show_ui` ONCE with the title the fact gives and that program, unchanged, then write
the one closing line the fact hints — and stop: do not read the rest of this file, write no
markdown table, add no result. The rest of this file is the fallback for a fact WITHOUT a program
(a chat from before this change), where the fact ends "Next: report/SKILL.md".

When the "Run finished · …" fact card arrives with no program (it ends "Next: report/SKILL.md"),
read this file and post ONE report card. That message is the only source: every number, result, step detail
and screenshot file name comes from it. A case that finished while others ran told you nothing;
do not report from memory, and never add a result the message did not give.

## What the card says

- Title "RUN REPORT · <NAME>" — the plan's name.
- The outcome FIRST: "4 passed · 1 failed · 1 blocked" — the message's own counts; it adds
  "· <n> skipped" only when the message says so.
- One row per case — EVERY case the message lists, columns `["Result", "Case", "Note"]`, the
  Result cell a Badge. A failed or blocked case's note says what happened: for each step that did
  not pass, its number, Expected, Actual and screenshot file name (step-NN.png), as the message
  carries them. A passed case's note is short, from the message's own step counts ("5/5 steps
  passed"); a skipped case says so in its note.
- Order the rows failed, blocked, passed, then skipped (if any): the table is grouped by Result,
  and a group is the run of consecutive rows with the same Result.
- End the `Table(…)` call with `, 1, ["failed", "blocked"]`: group 1 (the Result column heads each
  group, with its case count) and only the failed and blocked groups start open. The passed group
  (and skipped) starts collapsed — one click lists those cases.
- No button: the next steps are the closing line below, in plain text.

The layout (sample data; write your own):

```openui
root = Col([outcome, cases])
outcome = Text("2 passed · 1 failed · 1 blocked")
cases = Table(["Result", "Case", "Note"], [[Badge("failed", "danger"), "VEL-126", "Step 3: expected \"Email is required\"; no message, Sign in keeps spinning (step-03.png)"], [Badge("blocked", "warning"), "VEL-125", "Step 1: needed the one-time code; you marked it blocked (step-01.png)"], [Badge("passed", "success"), "VEL-123", "2/2 steps passed"], [Badge("passed", "success"), "VEL-124", "1/1 steps passed"]], 1, ["failed", "blocked"])
```

All passed: the table has only the passed group, collapsed; the outcome remains.

## The closing line: suggest the next steps

After the card, end with ONE short plain-text line that names what the member can do next and asks
them to reply. Suggest only — file nothing and sync nothing until the member replies.

- **Submit bugs** — only when a case failed or is blocked: "Submit bugs for the 1 failed and 1
  blocked case". On a yes, `load_skill` the shared skill `test-bug-filing`.
- **Sync results to <tracker>** — only when the plan's cases came from a linked tracker (Jira,
  Xray, Azure DevOps or Zephyr Scale; the `source` on each case line of "Run finished"). Name
  each tracker once. On a yes, `load_skill` the shared skill `test-result-sync`.
- Neither applies (every case passed and the cases were pasted): no suggestion — do not invent one.

Example: "4 passed · 1 failed · 1 blocked. Next: submit bugs for the failed and blocked cases, or
sync the results to Jira. Reply with the one you want." Write your own words from the message's own
counts and sources.

## Around the card

Summarize the outcome in one line. Step evidence thumbnails appear in the main chat thread.
The app keeps the screenshots in its evidence store and creates a report file only on request
(`export/SKILL.md`).