# Jira recipe

- Required fields: `getJiraProjectIssueTypesMetadata` for the Bug issue type id, then
  `getJiraIssueTypeMetaWithFields {projectIdOrKey, issueTypeId, requiredFieldsOnly: false}` —
  pass false explicitly. When the project is another issue's project, read THAT project's
  metadata.
- Ask with `ask_user` ONLY for a required field no rule fills and the tool has no default for —
  allowed values as options, at most 4 — BEFORE the draft.
- Create: `createJiraIssue` takes summary, description and priority directly; every other field
  goes in `additional_fields`. Shape each value by field type: select `{value}` or `{id}`;
  multi-select `[{value}]`; user `{accountId}` (`lookupJiraAccountId`); labels `["a"]`; priority
  and components `{name}`.
- Attachment, after the create: `addAttachmentToJiraIssue` with `{issueIdOrKey: <bug key>,
  filename: "step-03.png", content: "@file:<caseId>/step-03.png"}` — the content is exactly the reference
  from "Run finished"; the app sends the file's bytes. Read the bug's `attachment` back.
- Links: `createIssueLink` (v2 `createJiraIssueLink`), Relates to the case's Test issue, and to
  its story when exactly one is found. Read `getIssueLinkTypes` (v2 `listJiraIssueLinkTypes`)
  and match the type's outward or inward text, never the type name. Read the bug's `issuelinks`
  back and describe each link as the read-back shows it, never as you intended it.
- cloudId comes from `getAccessibleAtlassianResources`.
