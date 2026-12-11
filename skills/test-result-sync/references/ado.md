# Azure DevOps recipe

- A case whose source names its plan and suite keeps them. A case whose source names neither (a
  story's Tested By, a bare id) is placed by ONE call for all such cases:
  `testplan_case_suites` (the case ids). It answers each case's suites with their plan, and
  already groups them (`runs`, `comments`, `asks`). Do not search the plans or suites yourself.
- Then read each resolved suite with `testplan {action: "list_cases", project, planId, suiteId}`
  to verify membership and take one test point per case for the run's configuration.
- A case the read reports in no suite gets the comment below, and the preview says so. A case in
  several suites (more than one suite): ask which, naming each suite with its plan. A read that
  failed, or `testplan_case_suites` not being among the tools: say so and ask the member, never
  fall back to a comment.
- One run per suite with that suite's cases' outcomes, before the workers:
  `testplan_test_run_write {action: "create_run",
  project, name, plan: {id}, pointIds: [...], automated: false}`.
- Read the case's result with `testplan_test_run {action: "get_results", project, runId}` and
  its steps with `testplan_test_run {action: "get_iterations", project, runId, resultId}` when the
  tool offers it. Update only that result with
  `testplan_test_run_write {action: "update_results", project, runId}`. The result carries
  `id`, `outcome`, `state: "Completed"`, `comment` (at most 1000 characters), `startedDate` and
  `completedDate` (the case's start and finish from "Run finished", as given), the case's bug as
  `associatedBugs: [{id: <bug id>}]` when it has one, and
  `iterationDetails: [{id: 1, outcome, actionResults: [...]}]`.
- Include one `{actionPath, iterationId: 1, stepIdentifier, outcome, comment, errorMessage?}` in
  `actionResults` for every tracker step: `comment` is the step's own Actual from "Run finished",
  `errorMessage` a failed step's Expected-versus-Actual. Use the `actionPath` and `stepIdentifier` returned by
  `testplan_test_run {action: "get_iterations"}`. If those values are unavailable, use the step id
  from the Steps XML as
  an 8-digit lowercase hexadecimal string for both fields, for example `0000000a` for id 10.
  Write an unreached step at the skipped outcome. A skipped case is `NotApplicable`. The REST
  outcomes are `Passed`, `Failed`, `Blocked`, `NotApplicable` and `NotExecuted`. Read the result
  back and return `<runId>/<resultId>`.
- `complete_run` when every worker has answered: `testplan_test_run_write {action:
  "complete_run", project, runId}`.
- A case in no suite: its result is ONE comment on the Test Case
  (`wit_work_item_comment_write {action: "add", project, workItemId, text, format: "Markdown"}`),
  no run — the preview says so.
- `startedDate`/`completedDate` are the case's start and finish, as for Xray.
- Update: skip `create_run` and update the recorded result (`<runId>/<resultId>`). Record new: a new
  run, as above.
