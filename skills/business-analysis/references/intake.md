# Intake: what the member hands you

Read all of it before the first question or draft. What you read is the ground every line of the
artifact stands on.

## A ticket (Jira, Azure DevOps, …)

- Read it through its connector (in Velox, the connected App; in Claude Code, the tracker's MCP
  server): the description, every comment, the acceptance criteria field, every attachment you can
  read, and every link, followed unasked (a linked page, a parent epic, a design). The Knowledge
  Hub's account of a ticket never replaces reading it.
- A later comment that changes the description wins over it: say so in your reply.
- A connector that is not connected, or a ticket it cannot read: say which, and ask the member to
  connect it or paste the text (`references/preflight.md`). Never write from the ticket's key
  alone.

## A page (Confluence, Notion, Google Docs, SharePoint, …)

The same: read it through its connector, with its attachments and links. A link the chat cannot
open: ask for the text.

## Pasted context or an attached file

Read it whole, as it is. An attached PDF or Office file: read it with your document tools, to the
end (an excerpt says where the rest is).

## A rough idea

A sentence or two with no source. The project is the ground: what the product already does in
this area (its specs, docs and code), and what the member said. What neither says is a question
for the card (`references/clarify.md`), or an assumption labelled as one.

## No project folder

**Velox.** A chat can start with no project folder. Then your instructions name no ASSIGNED
PROJECT FOLDER, nothing is under ATTACHED PATHS, and your working directory is this session's
sandboxed workspace: its path runs through the app's `flue/workspaces/` folder (`pwd` shows it).
That folder is not the member's project, even when it holds files (the app seeds an `AGENTS.md`
there). An artifact written there is lost to them.

- Ask on ONE `ask_user` card which project this is for: drop the project folder on the message
  box, or type its full path as the answer. Both hand the folder to this chat for reading and
  writing. A path written in an ordinary message does not.
- Once a folder is handed over (it is under ATTACHED PATHS, or it is the card's answer), it is the
  project: read and write there.

**Claude Code.** The working directory is the project. When it is empty or your home folder, ask
on ONE AskUserQuestion card for the project's path, and work there once it is given.

**Nobody is here** (a schedule, the command line): report that the run has no project folder and
stop. Write nothing, not even into the scratch workspace.

## A file the member names that is not there

Name the folder you searched (the project folder, or the handed folder). Then ask: is the name
right, and is the file in this folder, or still only on another machine or another branch that
has not been pushed? Never guess a near name and never rebuild the file from memory.
