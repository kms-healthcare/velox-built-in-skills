# Azure DevOps recipe

- Required fields: `wit_work_item {action: "get_type", project, workItemType: "Bug"}` says which
  fields are required (always required, with no default), but get_type carries no allowed values.
  For every required field it leaves unset, read
  `wit_work_item_type_allowed_values {project, workItemType: "Bug"}` (pass `fields` to narrow it):
  the values Azure DevOps accepts for each field that takes only listed values.
- Ask before the draft, as for Jira, with options that are ONLY values from that list — the at most 4
  likeliest on the card, the others named in the question — and write the one picked exactly as
  listed ("1 - Staging", not "Staging"). A field with no list there is asked as free text. Never offer a
  value of your own for a listed field, and never pick for the tester.
- Create the Bug with `wit_work_item_write`.
- Attachment, after the create: `wit_work_item_attachment_upload` with `{project, fileName:
  "step-03.png", content: "@file:<caseId>/step-03.png"}`, then `wit_work_item_attachment_link`
  with `{project, workItemId: <bug id>, attachmentUrl, fileName}` and the url the upload answered.
- Fields: the summary is `System.Title`; the description without its Test environment line is
  `Microsoft.VSTS.TCM.ReproSteps`; that line is `Microsoft.VSTS.TCM.SystemInfo`. Priority
  (`Microsoft.VSTS.Common.Priority`) Highest or High is 1, Medium 2, Low or Lowest 3. Severity
  (`Microsoft.VSTS.Common.Severity`) Critical is "1 - Critical", Major or High "2 - High",
  Medium or Minor "3 - Medium", Low or Trivial "4 - Low".
- Links: `wit_work_item_link_write {action: "link", project, updates: [{id: <bug id>, linkToId,
  type: "related"}]}` to the Test Case and to its User Story — the one User Story among the test
  case's parent and relations (`wit_work_item {action: "get", id, expand: "Relations"}`); none
  or several: ask.
- When the case's result was already synced: add the bug to that result with `associatedBugs`.
  A bug filed BEFORE the sync is linked by the sync (the `test-result-sync` skill).
