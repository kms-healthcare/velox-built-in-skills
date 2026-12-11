# Xray recipe

An Xray case is a Jira issue: file its bug with the Jira recipe (`references/jira.md`), then:

- An Xray case: the links are the same (Relates to the Test issue and its single story). When the
  case's result was already synced to Xray, ALSO link the defect to that recorded test run — Cloud
  `addDefectsToTestRunStep` on the step that failed (`addDefectsToTestRun` when no step failed), with
  the run and step ids read from `getTestRunById`; it accepts the Jira KEY (`issues: [<bug key>]`)
  and answers `addedDefects` with the bug's issue id. Xray then adds Jira "Defect" links from the
  bug to the Test and the Test Execution by itself, so the bug's read-back shows those links too:
  describe links as read back, and never create those Defect links yourself; Server/DC the step PUT
  `.../testrun/{id}/step/{stepResultId}` with `defects`. An unsynced case's bug carries no run link: the sync makes it (the `test-result-sync` skill).
