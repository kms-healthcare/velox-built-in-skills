# Zephyr Scale recipe

Zephyr Scale runs on the `zephyr_*` tools. A case from Zephyr Scale gets ONE NEW test execution in
the cycle it came from (earlier executions stay); the chat creates a new cycle first only when the
sync needs one. Then one worker per case writes that case's execution.

- Where the results go, from each case's source, never from the groups that exist:
  - cases from a cycle: that cycle, one new execution per case;
  - a case entered as a separate key, with no rule saying where such cases go: ask ONCE, before any
    write, with `ask_user`: "Report only" (nothing is written), "a new test cycle" or "an existing
    test cycle" (ask its key, read it with `zephyr_get_test_cycle`). A rule that places it decides
    without asking. A new cycle is made with `zephyr_create_test_cycle` before the workers, named
    as the rules say, else "<session> — <date>".
- Read the live status list FIRST: `zephyr_get_statuses {projectKey, statusType: "TEST_EXECUTION",
  maxResults: 1000}`, and use the returned `name` exactly. Velox Passed is Pass, Failed is Fail,
  Blocked is Blocked, Skipped is Not Executed; a step not reached is Not Executed. A mapped name
  missing from the live list: that case's worker writes nothing and answers `needs_input`, asking
  which status to use.
- Step results are written ONLY when the case's current steps (`zephyr_get_test_case_steps
  {testCaseKey, maxResults: 1000}`) match the run's steps one to one in count and meaning, and the
  case is a plain step-based case (no call-to-test step, no `{name}` placeholder in a step).
  Otherwise, before any write, ask: "Status only" (the steps go in the comment) or "Skip this case"
  (a worker answers `needs_input`). Never write a step result onto a step it does not belong to.
- Create, per case: `zephyr_create_test_execution {projectKey, testCaseKey, testCycleKey,
  statusName, testScriptResults: [exactly one per step, in order, {statusName, actualResult?}],
  actualEndDate: <the case's finish in UTC, ending in Z; none: leave it out>, executionTime: <the
  case's duration in ms>, comment, automated: false}`. Separate the comment's lines with `<br>`.
  It answers only `{id, self}`: read it back with `zephyr_get_test_execution
  {testExecutionIdOrKey: "<id>"}` and report the numeric `id` AND the `key` (`NN-E412`).
- Each worker's task ends by saying how it answers: `submit_write_result` with `status`, `summary`,
  `keys` AND `result: {caseKey: <the Zephyr test case key>, resultKey: <the execution key>,
  resultId: <the execution's numeric id>, group: <the cycle key>}`, every value read back from Zephyr.
  The app reads `result`, not the summary: it shows the row as Synced and, for "Sync <n> with PDF
  report", finds each case's execution to upload to. A case that did not sync still names its
  `caseKey` in `result`.
- A bug filed earlier in this chat for the case: link it to the execution the sync wrote,
  `zephyr_create_test_execution_issue_link {testExecutionIdOrKey, issueId}` with the bug's numeric
  Jira id, after the read-back. This write follows the tool's own permission ask.

## The asks

ONE ask per Zephyr Scale destination, worded exactly (the app reads the words):

- "Record <n> results as new test executions in cycle <cycle key>?"
- "Record <n> results as new test executions in a new test cycle in project <project>?"
- "Update <n> test executions (<execution key>, …)?" — only after the member chose to update, naming
  every recorded execution by its key, as many as <n>.

Options: "Sync <n>", "Sync <n> with PDF report" and "Not now". "Sync <n>" writes the results and
uploads nothing. "Sync <n> with PDF report" also has the app upload each synced case's PDF onto its
execution afterwards, through the member's Jira sign-in — you write no file and no link, and the
result comment has no Report line.

## A re-sync

A case whose execution this chat already recorded (its key, in this chat's earlier SYNC RESULT
card) asks first, as the skill says. "Update": write the recorded execution again by its KEY, never
by the case key and never a second execution: `zephyr_update_test_execution_steps
{testExecutionIdOrKey, steps}` FIRST (the steps array is positional, `{}` keeps a step), then
`zephyr_update_test_execution {testExecutionIdOrKey, statusName, actualEndDate: <the case's finish in
UTC, ending in Z>, executionTime, comment}` LAST, because Zephyr stamps the end date to now when
steps are written. The finish stays the case's own finish. Read `zephyr_get_test_execution_steps`
back. A 409 means it is no longer the latest execution: stop and say so.

## The result comment

```
Velox run #<runId> · <caseKey>
Test Result: <PASSED, FAILED, BLOCKED or SKIPPED>
Test Case: <key> (<title>)
Environment: <environment>
Duration: <duration>
Executed At: <M/D/YYYY, h:mm:ss AM/PM, the case's own finish time>
```

Test Result is the Velox status, never the mapped one. Leave out a line you cannot fill. Nothing from
the cards goes in it.
