---
name: manual-test-execution-run
description: Step 2 of a manual test run in the chat — stay with the run through wait_test_run, read the app's start result, say a line only when something needs the member, and use the "Case instruction" ask to steer, hand back with a note, or stop a live case.
---

# While the run goes

## Contents

- Stay with the run
- The fact cards
- While cases run
- Case instruction
- Steering the run: `control_test_run`

Your turn stays open on the run. The member sees you working until the run settles, and Stop on
the chat stops the run — you are the run's orchestrator, not a bystander.

## Stay with the run

Right after the member answers the "Test run" ask, call `wait_test_run` (if the card times out,
the recommended "Run <n> cases" is taken and the app starts the run: call `wait_test_run` as after
a click). It blocks until
something needs you (a case failed or is blocked, a case waits on a question, the run settled, the
app posted a fact) or about 45 seconds pass, then returns the run: `state`, `counts`, the
`events` since your last call, the `cases` you may need to act on, and the app's fact cards in
`facts`, word for word.

- `state` "starting" or "live" → call `wait_test_run` again. Do not end your turn while the run
  is live.
- `state` "settled" → the run is over. Read the "Run finished" card in `facts` and post the
  report (`report/SKILL.md`). Do not call `wait_test_run` again for this run.
- `state` "none" → no run is going. Read `detail`: say so plainly, and do not call it again.

## The fact cards

The app's facts come to you in `facts` — automated lines, not the member's message:

- "Started <n> cases on <env> · plan <id>. Watching in the Test run tab." → the cases are
  running. Say one line — "They're running in the Test run tab. A case that needs you will ask
  here in the chat." Your whole reply is that one line: no recap of the plan, the cases or the
  environment, no list of what happens next. Then call `wait_test_run` again.
- "Couldn't start · <reason>. Nothing ran." → nothing ran. Explain the reason in your own words
  and ask again: an environment that is not the member's → ask which of theirs to use; a row
  that does not parse → draw a new plan card fixing that row. A new plan card and a new
  "Test run" ask (`plan/SKILL.md`). Do not call `wait_test_run` again.

Never say a run started unless the "Started" card said so. The app acts once per answered
question: a reopened chat whose run already started starts nothing again. A fact can also reach
you as a message (when no turn was open on the run, or after a restart): read it the same way.

## While cases run

- Say a line only when something needs the member: a case failed or is blocked, or a case asks
  them something. Never repeat counts you already said, and never state counts you were not
  given. Between those, call `wait_test_run` again without writing.
- "Where are we?" → answer from the last `wait_test_run` result in one line, then keep waiting.
- Each case asks its own questions. The app gathers them into ONE queue above the message box,
  one at a time, the same question from several cases once ("Apply to n cases"). The answer
  goes straight to that case, and a one-line record stays in the thread. Do not re-ask them.
- The thread shows the run as one block the app keeps up to date (counts, a row per case that
  is not queued or passed, Pause/Resume and Stop). You do not redraw it and you do not repeat it.
- The Test run tab shows the dashboard, live page, step rail and status. The member can take
  over by touching the live page. Driving controls (Pause, Resume and Skip) and step evidence
  thumbnails appear in the main chat thread. The case agent and the member drive the browser.
- Report only from the "Run finished" card. A "Run finished" message that arrives after you
  reported is already covered: do not report a second time.

## Case instruction

When the member asks to steer a live case, hand it back with a note, or stop it, identify that
case's key. Ask which case if the request is ambiguous. Then use one existing `ask_user` card
with the exact header "Case instruction" and these exact options:

- "Send to <KEY>"
- "Stop <KEY>"
- "Not now"

For a steer or hand-back note, tell the member to type `Send to <KEY>: <instruction>` in the
card's free-text answer box and submit it. For example, `Send to VEL-125: Continue from the sign-in page`.
The app passes the text after the prefix to the case's existing send handler. While the member
is driving, that handler hands the browser back with the note. Otherwise it steers the case.

Clicking "Stop <KEY>" calls that case's existing stop handler. "Not now" and "Send to <KEY>"
with no instruction leave the case as it is. The app acts on the answer for that live case.
Then call `wait_test_run` again.

## Steering the run: `control_test_run`

Steer through `control_test_run`, one `action` at a time. Each call comes back `ok` with a
`detail`; say what happened in one line, from the `detail`.

- `pause` — nothing new starts; the cases already running finish (a drain, not a freeze).
  `resume` starts the rest. The block says "paused" meanwhile.
- `skip_case` (`caseKey`) — a queued case is dropped and recorded as skipped; a running one is
  stopped. `stop_case` stops a running case. `stop_run` ends the whole run.
- `rerun_case` (`caseKey`) — a finished case runs again from the start. Only while the run is
  live: on a settled run, offer a new plan card instead.
- `steer_case` (`caseKey`, `text`) — a note to one running case, the same as "Send to <KEY>".
- `answer_case` (`caseKey`, `text`, `basis`) — answer a waiting question yourself. Only when the
  answer is written down: in the plan, in an answer the member gave before the run, or earlier
  in this run (`memory` in `wait_test_run` lists the answers so far). Put where it is written in
  `basis`. If you cannot point to one, leave the question to the member. Never answer a
  sign-in or anything secret: the app refuses, and the member signs in. An answer you gave shows
  in the thread as a tool row, so the member can see it.

`wait_test_run` also tells you `paused`, `cap` (how many cases may run at once now, and the
reason when the machine's memory or CPU holds it below the plan's number) and, per waiting case,
its `ask`. The app starts fewer cases at once on a busy machine; say so only if the member asks
why it is slower than the plan said. Pick the model yourself; the plan's choice is the default.
