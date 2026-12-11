# Progress the member can see: the Tasks list and two cards

Now is the Tasks list above the composer (`update_plan`, SKILL.md), the only live view. What was
done is two cards, each drawn once; the details stay in `plan.md` and `cases.md`. Draw the cards
only when `show_ui` is in your tools; without it, write the same facts as text. A drawn card
cannot change, so there is no card per step.

- A card shows what `plan.md` and `cases.md` already say and what this run read or wrote; no
  row is invented.
- A card never asks: the questions and the reviews of `plan.md` and `cases.md` are `ask_user`
  (`planning.md`), the apply the swarm card (`delivery.md`). The plan card comes first, then the
  review's `ask_user`, so the question is the last thing on screen.
- Your text keeps what the card does not show; beside the plan card one line of text is often
  enough. The report's linked lines stay in the text: a copy, an export and the next turn keep
  text.

## The plan card

Right after `plan.md`, with the request to review it: the requirement's state, what was read and not, each
criterion with its cases and a badge for a gap (with the answer that settled it). The existing
cases' counts are the engine's: "N of M cases read, X not read" in the head, and a `not read` badge for the
cases whose steps you did not read, never a count of titles as if they were read.

```openui
root = Col([head, inputs, coverage])
head = Card("PAY-1428 · reviewing: 6 of 6 cases read, 0 not read", [Text("14 test cases: 12 Add, 1 Update, 1 Delete · 4 Keep · 1 gap")])
inputs = Table(["Read", "State"], [["Ticket PAY-1428 and 4 comments", Badge("read", "success")], ["6 linked cases: steps and results", Badge("read", "success")], ["Pull request <number>: diff and <n> tests", Badge("read", "success")], ["<a linked page>", Badge("not read: not connected", "warning")]])
coverage = Table(["Criterion", "Cases", "State"], [["AC-1 Partial refund within 30 days", "TC-01, NN-T13", Badge("covered", "success")], ["AC-3 Refund over the limit", "TC-03", Badge("gap: the limit", "warning")]])
```

## The report card

After the apply: one row per entry, its key, a badge (done, failed, unconfirmed) and an Open
button when the page is known (`@OpenUrl` takes the address written out in full).

```openui
root = Col([head, rows])
head = Card("PAY-1428 · 13 of 14 written to Zephyr Scale", [Text("1 failed: check it in the tool before writing again")])
rows = Table(["Entry", "Title", "State", "Page"], [["Add · NN-T21", "Partial refund within the 30-day window succeeds", Badge("done", "success"), Button("Open", @OpenUrl("https://<the case page>"))], ["Update · NN-T13", "Full refund within the refund window succeeds", Badge("failed", "danger"), "—"]])
```
