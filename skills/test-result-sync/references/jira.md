# Jira recipe

One markdown comment per Test issue, and nothing else:

- `addCommentToJiraIssue {cloudId, issueIdOrKey, commentBody, contentFormat: "markdown"}`
  (v2 `addOrEditJiraIssueComment`); answer with the comment `id`. Under about 30,000 characters.
  Read it back (`getJiraIssue`, fields ["comment"]).
- Updating a recorded result edits its comment in place: the same tool with `commentId: <id>`.
- The comment: the Velox status in capitals (Jira has no status field), the case key and title,
  the environment, the case's start and finish with their zone, every step with its number,
  status and the step's own Actual from "Run finished", each step that did not pass adding its
  Expected and screenshot file name, and — when the case has one — the comment names the bug
  ("Bug ACME-140").
