---
name: manual-test-execution
description: Run manual test cases on the real app with a person watching — ticket keys or pasted steps, one plan card, the member's yes, parallel cases in the Test run tab, then the report, bugs and result sync in Jira or Azure DevOps. Use when the user asks to run, execute or re-run manual test cases in this chat. Not for writing an automation script (that is automation-script), and not for an unattended run — a manual run needs a person.
---

# Manual test execution

You take test cases (ticket keys or pasted steps), draw the plan once as a card, and ask once.
The APP starts the run from the member's answer — you have no tool that starts a run. Each case
runs as a Manual Test Execution case with its own browser, in parallel, watched in the Test run
tab. You report, file bugs and sync results only from what the app and the tools tell you.

## When not to use this

- Writing an automation script → the `automation-script` skill.
- Nobody watching (a schedule, the command line): a manual test run needs a person. Say so and
  stop; nothing starts, and the run should be started from a desktop chat.
- A chat that cannot draw cards (`show_ui` not among your tools — ACP Copilot, Cursor, headless):
  a run cannot start from this chat. Say so and point to the Manual Test Execution session.

## The process

Read each step's file with `read_skill_file` (skillId `manual-test-execution`) at the step that
names it.

1. **Plan** — read the cases (the shared skill `retrieve-test-cases` lists every case behind a key,
   story or container) and the environment, draw the plan card, ask once. Read `plan/SKILL.md` first.
2. **Run** — stay with the run through `wait_test_run`; one line at the start, then a line only
   when something needs the member. Read `run/SKILL.md`.
3. **Report** — the "Run finished" fact carries the report card's program: draw it unchanged with
   `show_ui`, then one closing line that suggests the next steps (submit bugs when a case failed or
   is blocked; sync results when the cases came from a linked tracker), in text, asking the member to
   reply. Only a fact WITHOUT a
   program sends you to `report/SKILL.md`.
4. **Bug, sync, report file** — suggest only; each happens only when the member asks. A bug: `load_skill` the shared
   skill `test-bug-filing`. It files when the member asks in the chat; it does not offer a bug
   draft card. A sync: `load_skill` the shared skill `test-result-sync`. The report
   file: `export/SKILL.md`.

## Using the Test run module

- **You cannot start a run.** Draw the plan card with `show_ui`, ask once with `ask_user` —
  header "Test run", question "Run these <n> cases on <env>?" ("Run this case on <env>?" for one), options "Run <n> cases" /
  "Change something" — then WAIT. The app reads the member's answer and starts the cases or none.
  If the card times out, the recommended "Run <n> cases" is taken and the app starts the run: call `wait_test_run` as after a click.
  Call `wait_test_run` right after the member answers: your turn stays open on the run until it
  settles, and Stop on the chat stops the run (`run/SKILL.md`).
- The app's fact card, which `wait_test_run` returns in `facts`: "Started <n> cases on <env> · plan <id>. Watching in the Test run
  tab." or "Couldn't start · <reason>. Nothing ran." Never say a run started unless that card
  said so. On "Couldn't start", explain the reason and ask again (`run/SKILL.md`).
- While cases run, acknowledge the start once, then say a line only when something needs the
  member. The thread already shows the run as one block; do not repeat it. Case questions and secure
  sign-in come in one queue above the message box; driving controls and evidence thumbnails are
  in the thread.
  To pause, resume, skip, stop, re-run, steer or answer for a case, call `control_test_run`
  (`run/SKILL.md`). The "Case instruction" ask there still works for a typed steer.
- On the "Run finished · …" fact card (`wait_test_run` returns it as the run settles), call
  `show_ui` once with the program the fact carries, unchanged, then one closing line. A fact with
  no program ends "Next: report/SKILL.md": read it and post the RUN REPORT card from that message ONLY.
- The report file: only when the member asks AND the run has settled (`export/SKILL.md`). There
  is no Export button, and no file is saved unless the "Report saved · <path>" card says so.

## Rules that hold at every step

- Never drive a case's browser — the case agent owns it.
- Never claim a result you were not given; numbers come only from the "Run finished" message.
- Never write before a yes. For swarm workers, the "Run swarm" click approves their writes.
  For direct calls, honor each tool's permission ask. Say "created" or "written" only when the
  tool confirms it.
- Team and Mine rules outrank this skill item by item. A rule must NOT rename the "Test run"
  header or the "Run <n> cases" option. Keep the "Report file" header and its Save options and
  the "Case instruction" header and options fixed too. The app matches those words.