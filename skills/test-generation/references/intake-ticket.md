# Intake: a ticket (Jira, Azure DevOps)

The `Source:` line of `cases.md` (`case-file.md`):
- Jira: `Source: ticket NN-123`
- Azure DevOps: `Source: ticket 4211 (azure-devops)`

## Read, in this order, before planning

1. **The ticket, whole.** Use the connected app's get-issue or work-item tool. A plain read
   leaves out the comments, the links and the custom fields, where the acceptance criteria often
   live: ask for the fields you need and for the comments (the tool's own description says how,
   or the app has a comments tool of its own, as Azure DevOps does). A custom field comes back as
   an id: ask the tool for the field names too. Asking for every field at once can make the
   answer too long to read whole: ask for what you need.
   - Jira: summary, description, the acceptance-criteria field (often a custom field: look at
     the field NAMES, not only the description), status, labels, components, priority.
   - Azure DevOps: Title, Description, Acceptance Criteria, State, Area Path, Tags.
   - **The ticket's status** (State on Azure DevOps) is one fact of the requirement, read for
     use: it says where the dev's work is, in the workflow's own name for it. Name it in the
     plan reply with what it means for the work: before the dev starts, no code to expect; in
     review, what comes from code is provisional; after review, final. Never decide from the
     name alone, and never guess what a workflow's name means: read what the ticket links. Not
     given, or no PR read: say `status: not given`, never silence.
2. **Its comments.** They are requirement context: a clarification, a changed value, an AC
   agreed after the description was written. Read the comments of the ticket and of each linked
   item you read for behaviour. A comment that changes what the description says is a conflict
   (`criteria.md`).
3. **Its attachments.** Velox saves every one into `test-cases/<KEY>/inputs/` as it was attached,
   under its own name (an HTML report keeps its markup, a zip stays a zip; up to 100 MB each) when
   you read the ticket or work item, and the answer ends with their paths, what it could not save
   and why, and the linked issues. Open them with your read tool: a text or HTML file in pages
   (`offset`, `limit`), an image or a PDF as itself. An archive is unpacked with the shell into
   that same inputs folder, and the files in it read there. List them every time, before deciding
   they do not matter. A spec, a
   mock-up or a spreadsheet of rules attached to a ticket is part of the requirement, and a
   comment that summarises one is the commenter's words, not the file. Read every one you can
   read (a document, a page, a table, an image): the screens and documents the requirement
   relies on first, the rest before you plan. Each read image rides every later turn, so read
   each once.
   - Too large to read whole, in a format you can read: workers read it, one task per part (a
     range of pages, a sheet, a section), each naming the saved path and its part (`swarm.md`).
     Nobody here (an unattended chat starts no read-only swarm): read the start yourself and name
     the rest as not read.
   - Skipped only for a reason you can name: a format you cannot read (a video, a binary), a
     duplicate of one read, or the member declined the workers. "A comment covers it" is not one.
   Name in the plan reply each attachment you read and each you skipped, with its reason, and
   never describe one you did not read.
4. **What it points at.** The member does not know what a ticket links to, so finding out is
   yours, and nobody is asked: list every link first, then read each one once.
   - Where to look: the ticket's issue links, its parent (epic or story), its subtasks and
     children, its remote links, what the app's development-information or links tool gives for it
     (pull requests, branches, commits), and every URL in the description and the comments;
   - a linked issue: read it and its comments for behaviour. A linked bug tells you a risk, not
     a requirement. A parent's description is context; its siblings are read only when this
     ticket points at one;
   - a document or page linked from the description, a comment or the ticket's links
     (Confluence, SharePoint, OneDrive, Google): requirement content, read through its connected
     app. A link attached to the ticket itself (a remote link) is read with the app's remote-link
     tool;
   - the dev's work and test notes: `code-context.md`;
   - a spec in the working folder the ticket names: plan from that spec through its intake file
     (the ticket stays the `Source:`). With no pointer, do not hunt for one.
   One hop from the ticket: what a linked item links to is read only when it holds the behaviour.
   In the plan reply, list what the ticket links to: each one read, and each one not read with
   why (the app is not connected, the link is refused, a duplicate, past the hop). Never plan as
   if one did not exist.
5. **The rules for test cases.** `team-template.md` says where they come from, what to ask the
   Knowledge Hub and how to find the destination. Name in the plan reply the source that set the
   format. Known defects or regression notes for this feature area feed the risk, not the
   format.

## When the ticket cannot be read

Say it, never guess.
- At the desktop: ask the user to paste the text, or to connect the app.
- Unattended: report that it could not be read, and stop.

## What the key tells you, and what it does not

A Jira key's prefix (`NN-123` → `NN`) is the PROJECT for Zephyr, Xray and Jira. It does not
tell you WHICH test tool the team uses. The tool comes from the request, the rules or the
member: see `delivery.md`.
