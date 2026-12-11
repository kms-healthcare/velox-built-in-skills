# Jira only (cases as Jira issues)

- Some teams keep cases as plain Jira issues. A write creates an issue of type **Test** in
  the project (`summary`, `description` — the Atlassian create and edit tools take Markdown,
  never Jira wiki markup — priority and labels as fields) and links it to the story. A project
  without a "Test" issue type refuses the create: say so. A worker creates it with the Atlassian
  create-issue tool.
- **Which issue type is a test case** is the project's: read its issue types (the Atlassian
  project issue-types tool) and keep the ones meant for a test case ("Test", "Test Case"). One:
  use it. More than one: ask.
- **Writing one field of an issue:** find the field by its NAME among the issue's fields (the
  get-issue tool with its field names, or the edit metadata) and use its id. Read its current value, apply only the changes asked, write the whole
  value in one edit, and read it back. A rich-text field takes the format the edit metadata
  gives; keep the text's headings and lists.
- Fields a new Test issue must get (a component, a custom field) come from a rule of the team
  or the member.
  - A rule that sets a field to ONE value is applied, and named before the write is approved.
  - A rule that needs a person's choice is asked of the member before the write card goes out,
    and written into each worker's task.
  - A workflow status is moved by a transition once the issue exists, never set as a field.
- **A case's page:** `https://<site>/browse/<issue key>`, on the Jira site of the ticket.
- No folders. Cases already linked to a story are its issue links to Test issues; a keyword
  sweep is a Jira search: `project = NN AND issuetype = Test AND summary ~ "<word>"`.
- Read a story with the get-issue tool; its acceptance criteria may be a custom field — look at
  the fields' names, not only the description.
