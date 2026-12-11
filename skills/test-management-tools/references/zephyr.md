# Zephyr Scale

- **Case:** `zephyr_create_test_case` (projectKey, name, objective, precondition, priorityName,
  labels, folderId) then `zephyr_create_test_case_steps` (`inline` steps with description /
  testData / expectedResult) with mode OVERWRITE — for a new case too. The steps you send are the
  whole script: OVERWRITE replaces whatever the case holds, APPEND adds after it (a new case can
  already hold an empty step, which then shows as a blank step 1; an existing case gets its steps
  doubled). An UPDATE sets the case's fields with `zephyr_update_test_case`, then OVERWRITEs its
  steps. Read the steps back and check their count. Key `NN-T123`.
- **Field formats:** `objective` and `precondition` are HTML (`<br>`, `<p>`, `<b>`), never
  markdown. A label may not contain a space: hyphenate a multi-word value (`Data-Driven`). The
  steps' tool asks to confirm the mode with the user; an approved write picks it by the rule
  above instead.
- **Priority:** the project's list (`zephyr_get_priorities`) — High/Medium/Low map onto the
  nearest names (High ← High/Critical/Major, Low ← Low/Minor, Medium ← Medium/Normal).
- **Folders:** `zephyr_get_folders` with `projectKey`, `folderType: "TEST_CASE"`. A folder has
  a numeric `id`, a `name` and a `parentId`; its path is the names along the `parentId` chain.
  - The tool returns 10 per page by default. Ask for `maxResults: 1000`, and repeat with `startAt`
    until the answer has no `next`: a project can have hundreds of folders.
  - A write is told the id of exactly the path the user saw. Check that the id's own `name` is
    the path's last segment: a wrong id puts every case in another folder.
  - `zephyr_create_folder` exists: create a folder only when a rule or the member asks.
- **Cases already linked to a ticket:** `zephyr_get_issue_link_test_cases` (`issueKey`) returns
  their keys. `zephyr_get_test_case` and `zephyr_get_test_case_steps` read each one.
- **Traceability:** `zephyr_create_test_case_issue_link` takes the Jira issue's NUMERIC id, not
  its key. The caller resolves it (the Atlassian get-issue tool returns the numeric `id`) and
  passes it; nothing resolves it for the caller.
- **Runs:** test cycles (`NN-R…`) and test executions (`NN-E…`), statuses from
  `zephyr_get_statuses`.
- **A case's page** (Zephyr Scale Cloud), on the Jira site of the ticket (the host of its URL).
  Its shape depends on how the site runs Zephyr, and each is "not found" on the other kind:
  - Connect, the default:
    `https://<site>/projects/<projectKey>?selectedItem=com.atlassian.plugins.atlassian-connect-plugin:com.kanoah.test-manager__main-project-page#!/v2/testCase/<case key>`;
  - Forge: `https://<site>/jira/software/projects/<projectKey>/apps/<appId>/<envId>#/v2/testCase/<case key>`.
  A rule of the team or the member that gives the pattern wins. When the member says a link does
  not open, ask for the pattern of a case page they have open, and offer to `remember` it.
