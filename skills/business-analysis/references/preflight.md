# Preflight: is this chat ready to write?

## Contents

- How to run it
- 1. The folder
- 2. The methodology (where to look, the libraries, choosing, following it, where artifacts go)
- 3. The named ticket's connector
- 4. The Knowledge Hub
- The readiness line

## How to run it

Run EVERY check, even when an early one fails: the point is one complete picture, not the first
problem. While a card is open, keep running the checks that do not need its answer. Then say ONE
line of readiness in your reply, and ask on a card only what only the member can answer: the
methodology, when the rules below leave it open, and a connector the member must connect. These go
on their OWN card during Ground, before the content card (`references/clarify.md`), never on it:
the methodology must be installed and loaded before the content questions can be asked. Nobody is
here: no card, no install, no init; every gap goes into the report instead.

Preflight happens inside Ground, before the content card and before the draft.

## 1. The folder

Already done by `pwd` (`SKILL.md`, step 1). No folder means nothing else here runs and nothing is
written (`references/intake.md`, "No project folder").

## 2. The methodology

Neither Velox nor this skill ships a methodology. The project's own skills, commands, folders and
documents are the methodology, and you follow them. Never name one the project and the machine do
not show.

### Where to look

- **The project's skills.** Your instructions list the skills you can load, the project's among
  them. A pack in a folder your harness does not list (`.agents/skills` in Claude Code, for one)
  is still the project's: read its `SKILL.md` as a file.
- **Its commands**: `.claude/commands/`, `.cursor/commands/`, and the like.
- **Its folders**: the second column of the table below, for the libraries it names.
- **Its instructions**: AGENTS.md, CLAUDE.md, README and CONTRIBUTING often say where specs go, how
  they are named, and which document convention the project follows.
- **The machine**, only when the project shows none: a CLI on PATH (`command -v openspec`,
  `command -v specify`) that runs (`--version` exits 0; one that fails is not installed), and
  user-level skills (`~/.claude/skills/`, `~/.agents/skills/`) named for a methodology.

### The libraries

What this skill needs to know of each library, and nothing more: its own skill says how to write
the artifact. A library not in the table is followed the same way; its row is "Any other".

| Library | Found by | Writes to | Holds an open decision in | Its own check, after you save | Never run here |
| --- | --- | --- | --- | --- | --- |
| OpenSpec | `openspec/`, `openspec-*` skills | `openspec/changes/<change>/`, a delta per capability at `specs/<capability>/spec.md` | `open-decisions.md` | `openspec validate <change> --strict` | apply, archive, sync |
| BMAD Method | `_bmad/`, `bmad-*` skills | `_bmad-output/planning-artifacts/`, the subfolder its skill names | the document's Open Questions section | none | `bmad-build*`, `bmad-agent-dev`, `bmad-sprint-planning`, `bmad-code-review` |
| GitHub Spec Kit | `.specify/`, `speckit-*` skills, `specs/<NNN-feature>/` | `specs/<NNN-feature>/spec.md` | `[NEEDS CLARIFICATION: …]` in the spec | none | `speckit-implement` |
| cc-sdd (Kiro) | `.kiro/`, `kiro-*` skills | `.kiro/specs/<feature>/` | `open-decisions.md` | none | `kiro-impl` |
| Any other | its skills' and commands' names and descriptions, its folder, the project's instructions | where its skill says | its own place when it has one, else `open-decisions.md` | the validate command its skill names, if any | implement, build, deploy |

"None" is deliberate: a check that is itself a workflow (BMAD's PRD Validate, Spec Kit's
`speckit-analyze`, which needs a plan and tasks first) asks its own questions; offer it as the next
step instead of running it. A library's own check that fails is fixed like the script's findings.

### Choosing

The rows are in `SKILL.md`, step 1; take the first that fits. **Nobody is here comes first and
overrides every row**: never ask, never install, never initialize. Use what the project has; with
none, follow the project's own document convention. The report says the project has no
methodology and that one can be chosen in an attended chat.

What the rows leave to this file:

- **Several entry points of ONE methodology** (explore vs propose, brief vs PRD) are decided by the
  ask: an exploratory ask ("explore", "clarify") starts at the explore or brief step, a feature to
  specify at its proposal or PRD step. Only when the ask does not decide, one question.
- **Initializing** the one methodology the machine has: the writes follow the permission mode, so in
  Manual the member still approves each file. It waits until an ask has been answered in this chat
  (the content card when no methodology question is needed): a refused or missing ask means nobody
  is here, and then nothing is initialized.
- **The card** (nothing anywhere) has at most 4 options, because the ask tools refuse more. Free
  text is always allowed, so name cc-sdd (Kiro-style) in the question as one the member can type.
  An install that fails is handled in `references/install.md`.
- **"Don't install"** is the same as having no methodology, and the choice is recorded so later
  chats do not ask again: ONE line in the project's own instructions file (AGENTS.md, CLAUDE.md or
  README, whichever it has), written with the file tools under the permission mode, saying which
  document convention the project follows. Read that line before asking: when it is there, use it.

### Following it

- Load the project's skill for the step. Work through it as it says; its skill says how it walks
  its own steps and what it writes. Its scripts run as it says.
- Its templates, file names and folders win over anything here. This skill's rules (`SKILL.md`,
  "Rules that hold at every step") still hold on top of it, and so do the report rules.
- A gate the methodology names that has no artifact yet (a brief before a PRD, a proposal before a
  design): the member decides. Tell them which step produces it, and offer to do that step first.

### Where the artifacts go

The methodology's own skill decides the path; do not rebuild a path from memory. The table's
"Writes to" is only a hint. For OpenSpec, a capability that `openspec/specs/` already has is
changed by a delta on it (`## MODIFIED Requirements`, the whole requirement restated), never by a
new capability beside it.

No methodology (no skill, command or spec folder): the project's own document convention, the
folder where it keeps requirements or docs, else the project root. Say in the report that the
project has no spec methodology and which convention you followed.

## 3. The named ticket's connector

Only when the member named a ticket or page. Is its connector connected (in Velox, the App; in
Claude Code, the tracker's MCP server)? If not: ask the member to connect it or paste the text.
Never write from the ticket's key alone. Nobody is here: report which connector is missing and write
nothing that depends on it.

## 4. The Knowledge Hub

Only when `ask_team_knowledge` is in your tools. Note it as available; ask it with your first
reads (`SKILL.md`, step 1). Claude Code has none: say nothing about it.

## The readiness line

One line in your reply before you go on, in plain words, for example: "Ready: a folder, OpenSpec in
the project, ticket ACME-210 connected." Or what is missing and what you will do about it: "Ready
with a gap: no methodology in the project, so I will follow its docs folder." Not a table, not a
file.
