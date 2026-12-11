---
name: test-result-sync
description: Sync a finished manual run's test results from the chat to the tool each case came from — Jira result comments, one Azure DevOps test run per suite, one new Xray Test Execution per project, or one new Zephyr Scale test execution per case — after one preview card and one batch ask per tool, one case per worker, "written" only on the tool's confirmation. Use when the member asks to sync, push or record a run's results; the manual-test-execution skill loads it after a run. Not in the Manual Test Execution Review desk, which syncs with its own controls.
---

# Syncing the results

## Contents
- The rules
- The tool's recipe
- The preview and the ask
- The swarm, then the result card

In the Manual Test Execution Review desk, do not use this skill: the desk syncs its results with
its own controls.

Load the shared skill `test-management-tools` (`load_skill`) for how each tool models cases,
suites and runs. Everything comes from the "Run finished" message: each case's start and finish
as ISO 8601 with its UTC offset (`2026-12-01T10:09:52+07:00`), and every step's status and Actual. The results go to the tool
each case came from — never ask where, except for what the Zephyr Scale recipe says.

## The rules

- ONE "SYNC PREVIEW · <TOOL>" card and ONE batch ask PER TOOL. A mixed run (Jira cases and
  Azure DevOps cases) gets two previews and two asks, each with its own count.
- A case that already has a recorded result asks first, BEFORE the preview. The chat's recorded
  results are the ids in its own earlier "SYNC RESULT · <TOOL>" card for this run. When cases of a
  tool already have one: ONE `ask_user` per tool, "Update the <n> results synced earlier, or
  record new ones?" (e.g. "Update the 6 results synced earlier, or record new ones?"), options
  "Update <n>" ("Update 6") / "Record new". The preview then says which. Update: Jira edits the
  recorded comment (`commentId: <id>`); Azure DevOps skips `create_run` and updates the recorded
  `<runId>/<resultId>` (no `complete_run` when the run was already completed — say "update the
  recorded result"); Xray reads the recorded run and writes it again, no new Test Execution; Zephyr
  Scale writes the recorded execution again by its key, no second execution (`references/zephyr.md`).
  Record new: Jira a new comment, Azure DevOps a new run, Xray a new Test Execution, Zephyr Scale a
  new execution.
- Nothing is written before the yes. "Not now" → no comment, test run or result.
- After the batch yes, show the swarm proposal, one case per worker. The member's "Run swarm"
  click approves the workers' writes. Solo writes use the connected tools' per-write permission
  asks. Then show one "SYNC RESULT · <TOOL>" card from the confirmed outcomes.
- "Written" only on the tool's confirmation: a comment id, a `<runId>/<resultId>`. A refusal is
  reported as the tool gave it, per case — never as written.
- Real times and real actuals, as the Manual Test Execution Review writes them: each case's own
  start and finish (a time without a zone is never written), and each step's result is the step's
  own Actual from "Run finished" — never a stock phrase ("Passed in Velox run").
- The case's bug, when one was filed in this chat (its "Created <key>" reply), is linked to the
  result the sync writes: Xray `addDefectsToTestRunStep` on the failed step, Azure DevOps
  `associatedBugs` on the result, Zephyr Scale `zephyr_create_test_execution_issue_link` to the
  execution the sync wrote, and on Jira the result comment names the bug (its Relates link to the
  Test issue already exists).
- No step file is uploaded. Only the SYNC RESULT card says so (its last line); offer the report file.
  Zephyr Scale is the one exception, and only for "Sync <n> with PDF report": the app uploads each
  synced case's PDF onto its execution, you write no file and no link, and the card's last line says
  the PDF reports are uploaded by the app and each failure is shown on its row.
- A tracker comment (the Jira result comment, an Azure DevOps result or step comment, an Xray run or
  step comment) carries ONLY the case's result facts its recipe names. The cards' own lines never go
  in it: not "No step files uploaded. Ask for the report file if you need one.", not a tally, not
  "written", not the tokens line, and no note to the member or to a worker.

## The tool's recipe

Read the recipe of each tool the results go to with `read_skill_file` (skillId
`test-result-sync`) before the preview: `references/jira.md` (Jira), `references/ado.md` (Azure
DevOps), `references/xray.md` (Xray) or `references/zephyr.md` (Zephyr Scale).

## The preview and the ask

The card titled "SYNC PREVIEW · <TOOL>": one row per case — its key, its status, what will be
written. Then ONE `ask_user` per tool:

- Jira: "Add <n> result comments to the Jira test issues?"
  (e.g. "Add 6 result comments to the Jira test issues?"; for one result
  "Add 1 result comment to the Jira test issue?").
- Azure DevOps: "Record <n> results in a new test run in suite <suite> of plan <plan name> (<plan id>)?"
  (e.g. "Record 6 results in a new test run in suite Login of plan Acme Ledger (12)?"; for one
  result "Record 1 result in a new test run in suite <suite> of plan <plan name> (<plan id>)?").
  Always give the plan id in brackets, the one your `list_cases` read used.
- A re-sync asks "Update the <n> results synced earlier, or record new ones?" first (see the
  rules); the preview and this ask then say update or new.
- Xray, one ask per Xray project: "Record <n> results in a new Xray Test Execution in project <project>?"
  (e.g. "Record 6 results in a new Xray Test Execution in project ACME?"; for one result
  "Record 1 result in a new Xray Test Execution in project <project>?").

Options: "Sync <n>" ("Sync 6") / "Not now". Zephyr Scale asks its own words and adds a third option,
"Sync <n> with PDF report" (`references/zephyr.md`).

The layout (sample data; write your own):

```openui
root = Col([where, syncPreview])
where = Text("Each case is a Test issue in Jira, so each gets one result comment. From the \"Run finished\" message.")
syncPreview = Table(["Case", "Status", "Comment"], [["VEL-123", Badge("Passed", "success"), "2/2 steps passed · Staging"], ["VEL-125", Badge("Blocked", "warning"), "Step 1: needed the one-time code"], ["VEL-126", Badge("Failed", "danger"), "Step 3 · bug ACME-140"]])
```

## The swarm, then the result card

After the batch yes, use `propose_agents` with `writes` naming the app. Wait for the member to
click "Run swarm" before calling `run_agents` with one write task per case. That click is the
approval for the proposed worker writes, and workers do not ask for approval. Each task carries
the case key, result, step details, environment and the exact write from the recipe above, with
the exact comment text, and nothing after it. Use
`submit_write_result`: `done` with the confirmed id, `failed` with the tool's reason, or
`needs_input` with the question for the member. Ask that question in chat and obtain approval
for the revised task before running it.

If the member chooses "Go solo" or `propose_agents` is unavailable, write one case at a time
and honor each connected tool's permission ask. For Xray, the chat creates the Test Execution before the workers write their runs. For Azure DevOps, the chat creates the run before
updating case results and completes it after all case results are accounted for. Both are direct
calls, so honor their per-write permission asks when required.

Then show one card titled "SYNC RESULT · <TOOL>" from confirmed tool outcomes: "6 of 6 results
written to Jira" with each comment's id — or "5 of 6" with the five ids and VEL-127's refusal
as the tool gave it, ending on one next step for the refused case. For Xray: "6 of 6 results written to Xray · Test
Execution ACME-200" with each test run id. For Zephyr Scale: "6 of 6 results written to Zephyr Scale ·
cycle NN-R12" with each case's execution key (`NN-E412`) and numeric id, read back after the create.

The layout (sample data; write your own):

```openui
root = Col([tally, syncResult, files])
tally = Text("6 of 6 results written to Jira · each row is a tool's answer")
syncResult = Table(["Case", "Comment", "Result"], [["VEL-123", "#10231", Badge("written", "success")], ["VEL-125", "#10233", Badge("written", "success")], ["VEL-126", "#10234", Badge("written", "success")]])
files = Text("No step files uploaded. Ask for the report file if you need one.")
```