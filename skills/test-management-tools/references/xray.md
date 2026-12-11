# Xray (Cloud and Server/DC)

- **Case:** a Jira issue of type **Test** (`testType`: Manual / Cucumber / Generic). Manual steps
  are Xray's (action, data, result), written through Xray's API (GraphQL on Cloud, REST on
  Server/DC). On Cloud a new Test is ONE `createTest` with its steps (`testType: { name: "Manual" }`,
  `steps: [{ action, data, result }]`, `jira: { fields: { summary, description, project } }`),
  values sent as `variables`; the created key is read back from `jira(fields: ["key"])`.
- **Field formats:** the step fields take Jira markup, never markdown `**bold**`. The
  description is a Jira field: the Atlassian edit tool takes Markdown for it.
- **Title, description, links are Jira's.** On Cloud, Xray's API cannot set the summary, the
  description or an issue link: those are edits through the Atlassian connector, so a write that
  touches them needs both apps (`xray` and `atlassian`). On Server/DC, the Jira REST issue edit.
- **An update replaces the step list.** Xray appends a new step at the end and cannot insert or
  reorder one, so empty the list first (`removeAllTestSteps` on Cloud; a `DELETE` of each step on
  Server/DC), then add every step in order, one call after another, and read them back to check
  their count and order. A write worker may take out the steps of the Test it updates, and
  nothing else of it.
- **Folders:** the Test Repository, by PATH (`/Payments/Refunds`). A folder must exist: read
  the repository's folders before proposing one, and pass the path exactly as the repository
  shows it.
- **Cases already linked to a story:** the story's "Tests" issue links (Jira's get-issue tool);
  each Test's steps are read from Xray.
- **A case's page:** the Test issue's Jira page, `https://<site>/browse/<issue key>`.
- **Traceability:** the Jira "Tests" link (Test → Story) — Xray shows it as the story's coverage.
- **Runs:** a Test Execution issue holds test runs; a Test Plan groups executions.
- **Preconditions** can be separate issues in Xray; by default the case's
  precondition text holds them.
