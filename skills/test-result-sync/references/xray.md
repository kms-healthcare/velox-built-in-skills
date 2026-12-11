# Xray recipe

Xray Cloud runs on `xray_graphql` and `xray_import_execution`; Server/DC on `xray_rest`
(`/rest/raven/1.0/...` paths, JSON objects only). The chat creates one new Test Execution per Xray
project; then one worker per case writes that case's test run.

- Step results are written ONLY when the Test is of kind Steps (not Gherkin, not Unstructured) and
  its current steps match the run's steps one to one in count and meaning. Otherwise, before any
  write, ask: status only with the steps in the comment, or skip the case (a worker answers
  `needs_input`). A blocked step is FAILED with "[Velox] Original step status: BLOCKED." in the
  step's comment.

- Read the live status lists FIRST. Cloud: the project id from `getTests(jql: "key = X", limit:
  1){results{issueId jira(fields: ["project"])}}`, then `getStatuses(projectId)` and
  `getStepStatuses(projectId)` (statuses are separate lists). Server/DC:
  `GET /rest/raven/1.0/api/settings/teststatuses` and `.../teststepstatuses`. Match names ignoring
  case and spaces (`TO DO` is `TODO`). Take every name from the live list, never from this table:

  | Velox | Xray Cloud | Xray Server/DC |
  |---|---|---|
  | Passed | PASSED | PASS |
  | Failed | FAILED | FAIL |
  | Blocked | FAILED | FAIL |
  | Skipped | TODO | TODO |

  Xray has no Blocked: a blocked case is FAILED and its comment includes "[Velox] Original
  status: BLOCKED." A step not reached is TODO. A mapped name missing from the live list: that
  case's worker writes nothing and answers `needs_input`, asking which status to use.
- Read the Jira create metadata of the "Test Execution" issue type in that project after the batch
  yes and before the import (the Jira fields procedure in the `test-bug-filing` skill's `references/jira.md`:
  `getJiraProjectIssueTypesMetadata`, then `getJiraIssueTypeMetaWithFields` with
  `requiredFieldsOnly: false`). Ask each required field nothing fills; one the import cannot carry:
  say so before any write.
- Then the CHAT writes the group, before the workers. Cloud: ONE new Test
  Execution with each case's recorded status from the live list (a skipped case TODO) and its
  start and finish from "Run finished" — `xray_import_execution {execution: {info: {project,
  summary, description, testPlanKey?, startDate, finishDate}, tests: [{testKey, status, start, finish}]}}`, so the one
  group write says what was recorded: never `testExecutionKey`, never `testInfo`, never
  `executedBy`, and no comment or steps (the workers write those). The workers still write the
  status FIRST, then the rest, as below. It answers `{id, key, self}`: `id` is the Test Execution's issue id (what
  `getTestExecution(issueId)` takes), `key` its key. Server/DC: `xray_rest` `POST
  /rest/raven/1.0/import/execution` likewise (answers `{testExecIssue: {id, key}}`). NEVER re-import a Test Execution on DC. Never an existing Test Execution: the
  case's source one is never changed. When the case's source names a Test Plan, or a source Test
  Execution that belongs to one, set `info.testPlanKey`; link further plans with
  `addTestExecutionsToTestPlan` (it takes issue ids, not keys). Record new makes a new Test
  Execution; Update makes none (see the rules).
- Each worker writes its own run, one mutation per call. Cloud: read the run from
  `getTestExecution(issueId: "<id>"){ testRuns(limit: 100, start: 0){ results{ id status{name}
  test{jira(fields: ["key"])} steps{ id status{name} actualResult } } } }`, paging `start` past 100
  runs, and take the run of YOUR test only. Then `updateTestRunStatus(id, status)` FIRST,
  `updateTestRunComment(id, comment)`, then `updateTestRunStep` for EVERY step of the run
  (`testRunId`, `stepId`, `updateData` with status, `actualResult` — the step's own Actual from
  "Run finished" — and comment), then the case's bug as a defect when it has one —
  `addDefectsToTestRunStep(testRunId, stepId, issues: [<bug key>])` on the failed step
  (`addDefectsToTestRun(id, issues)` when no step failed) — then
  `updateTestRun(id, startedOn, finishedOn)` LAST with the case's start and finish from "Run finished",
  dates as `YYYY-MM-DDTHH:mm:ssZ` (UTC, no milliseconds; a date with milliseconds is refused; `Z` or an
  offset (`+07:00`) both work: write them as given).
  Measured 2026-11-30: each step write re-stamps the run's finishedOn to that write's time, so
  the dates go after every step and then read back as given. A status write sets the run's TODO steps to
  it and a step write recomputes the run's status, which is why the status goes first and an
  unreached step is written TODO. Read the run back with `getTestRunById(id)` and answer
  `<Test Execution key>/<test run id>`. A status that reads back differently (a skipped case with
  passed steps reads EXECUTING) is reported, never re-written. Updating a recorded run: read it with
  `getTestRunById(id: <its id>){steps{id}}`, then the same calls in the same order, no new Test
  Execution.
  Server/DC: the run `GET /rest/raven/1.0/api/testrun?testExecIssueKey=&testIssueKey=`, its steps
  `GET .../api/testrun/{id}/step`; `PUT .../testrun/{id}/status?status=<status>` FIRST; the comment
  with `PUT /rest/raven/1.0/api/testrun/{id}` and body `{"comment": "..."}`; then each step
  `PUT .../testrun/{id}/step/{stepResultId}` with `{status, comment, actualResult}`. The names are
  PASS/FAIL/TODO/EXECUTING/ABORTED. Server/DC writes no dates.
- The comment: one fact a line, joined with `<br>` (not markdown), the Velox status first. The facts
  are the Jira comment's — the status in capitals, the case key and title, the environment, the
  start and finish with their zone, each step that did not pass with its Expected, Actual and
  screenshot file name, and the bug. A step's own comment is its Actual and note.
