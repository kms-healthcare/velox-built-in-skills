# Zephyr Scale recipe

A Zephyr Scale case is a test case in a Jira project, and its bug is a Jira bug: follow the Jira
recipe (`references/jira.md`) for the required fields, the create, the attachment and the story
link, then:

- The links, in this order, each read back as the tracker shows it:
  1. the test case — `zephyr_create_test_case_issue_link {testCaseKey, issueId}`;
  2. the case's test execution — `zephyr_create_test_execution_issue_link {testExecutionIdOrKey,
     issueId}` — ONLY when this chat synced the case and its "SYNC RESULT · ZEPHYR SCALE" card
     recorded the execution. Never link another execution, and never one a Review desk wrote: the
     chat does not see it. An unsynced case's bug carries no execution link, and the case is not
     synced first;
  3. the user story — the one Story in `zephyr_get_test_case_links {testCaseKey}`, with
     `createIssueLink`, Relates. None or several: ask, with the candidates as options, BEFORE filing.
- `issueId` on both Zephyr links is the bug's NUMERIC Jira id — the `id` `createJiraIssue` answered,
  as a number — never the key and never a string.
- Name the test case and, when it is linked, the execution among the links the bug gets, so the
  read-back names each.
- Read the bug's links back (`getJiraIssue`, `issuelinks`, and each Zephyr link read for the case and
  the execution) and describe each as the read-back shows it. Nothing is ever deleted or removed.
