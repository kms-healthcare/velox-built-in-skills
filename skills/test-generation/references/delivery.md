# Apply: writing the cases to their destination

## Contents
- The review before the apply
- The destination
- Cutting the cases out of the file
- The swarm: decide the shape first
- A worker's task
- What a worker answers
- To the folder's repository
- Nobody is here
- The report

## The review before the apply

`cases.md` is written, checked (`swarm.md`) and shared (`share_files`), and the member said it is ok on
the card that asked for its review (SKILL.md, "The reviews"). Cut the entries out of it and resolve what every task needs (below), so the card shows
what will be written. Ask first ("Ask before you act", SKILL.md): where they go, only when no
rule, memory or Knowledge Hub answer names it (tool, project, folder, `team-template.md`), in ONE
`ask_user` of its own; then read what it holds (`existing-cases.md`), and a duplicate found there
is one more question, still before the card. The card is only the yes. Before it, read the source's `updated` again; when it moved, say so on the card's question line and in the report. Then:
- **A swarm** (`propose_agents` in your tools): `propose_agents` with `writes`: the swarm card
  is the apply confirmation (it names the destination and the count). On its click, read the
  destination once more (`existing-cases.md`), drop an Add that is now there and say so, then
  `run_agents`.
- **No swarm, someone here:** ONE `ask_user`, "Yes" / "Change" (typed), its question carrying the
  cases' key and version in backticks: "Apply the 14 test cases of `PAY-1428 · cases v1` to
  <destination>?" (a replayed answer cannot apply another version). Then write them yourself
  through the connector's tools, one by one, or once for a shared place (path B), each failed
  write checked in the tool before it is repeated.
- **Nobody here:** below.

A change the member types instead of an ok ("drop TC-04"): edit the file, share it and ask for
the review again. What is written is the file as the member last read it, cut out by
the script, never retold from memory.

## The destination

The default is a new case in the member's test tool, linked to the source ticket; a higher
source in "Who decides" (SKILL.md) can set another (a field of the story, another tool or
format). Name it with the plan when something names it, else at Apply, and write it in every
task. A ticket key gives the project, NEVER
the tool: `NN-123` could be Zephyr, Xray or Jira (`team-template.md`).

How to write in it, unless your instructions say otherwise: what each section becomes, the link,
an update, a retirement and the folder are `case-in-tool.md`; the tool's calls, payloads, field
formats and limits are the shared skill `test-management-tools` (`load_skill`).

Resolve before the swarm, once, what every worker would otherwise look up: the link target, the
folder, the project's own priority names, and whether a case with each title already
exists (`existing-cases.md`). Write the exact values into every task: a worker that searches
pays for each listing on every later call. A rule on a field (Component = Checkout) goes into
the task as well.

## Cutting the cases out of the file

Never retype a case: a retyped case drifted from the one the member read. Write a small script
(node or python) that splits `cases.md` at its `### ` headings under `## Cases` (or what the
format in force sets), prints each entry whole (action, key, title, body) and the count of each
action. The Add, Update and Delete entries equal the plan's rows one for one, and every Update and
Delete key is one the plan names; find a mismatch before you apply, or say it in the report.
Each task carries the script's output for its entry, as it came out.

## The swarm: decide the shape first

- **Path A, one worker per case,** when each case is its own object (a test case in Zephyr, Xray
  or Azure DevOps, a Jira Test issue). `propose_agents` with the goal, one task per entry
  ("Add TC-01 …", "Update NN-T13"), and `writes: { apps, what }`: `apps` names every app the
  writes touch (Xray Cloud needs `atlassian` too, for the title and the link), `what` says what
  the card promises ("one test case per worker"). A card with no `writes` lets no worker write;
  one click covers ONE `run_agents` call. Then `run_agents`, each task with the same `apps`. A
  worker may edit what it writes; it may not delete an object or remove or replace a link.
- **Path B, one write,** when ONE place holds every case (a field of the story a rule names, a
  single page, a file in a repository): ONE task, never one worker per case. The task reads the
  place first, applies the entries (an Add added, an Update replacing its case by key or title, a
  Delete taken out unless a rule says to retitle it, the rest kept), writes it once without the
  `<Action> · <Key> ·` labels, reads it back and reports.

## A worker's task

The worker sees nothing of the chat, the project's instructions or the Knowledge Hub: its task is
all it has. It carries:
- where and how in the tool's terms: the project, the folder (path and id), the link target (for
  Zephyr Scale the issue's numeric id), the fields and the team's rules on them;
- the member's own words that change how or where to write, quoted as theirs (they outrank a
  member rule, never a team prohibition);
- the tool's write lines from `test-management-tools` it needs (step mode, field formats,
  order): a worker cannot read a skill;
- that no case with this title exists (checked before the task), so it does not list the folder;
- "write nothing else"; the entry as the script printed it; and to answer through
  `submit_write_result`: `done` with keys, `failed` with the error, `needs_input` with the
  question.

An Update: "Update NN-T13 in place": read it by its key first, `needs_input` if its title is not
the plan's, its steps replaced the way the tool allows, its links kept. A Delete retires:
First read NN-T14 by its key (stop with `needs_input` if the title differs), rename it "[Obsolete]
<title>", change nothing else; a team's retire rule (a status, a folder) is applied on top of the
rename and replaces it only when it says so; never delete. No secret in a task.

## What a worker answers

| Status | You |
| --- | --- |
| `done` | record the key and what the summary says of the link and the folder |
| `failed` | record the error; read the tool before writing that case again (the write may have landed) |
| `needs_input` | ask the member (`ask_user`), `propose_agents` again, run that case again with the answer in its task. Nobody here: a rule answers it, or the case is reported not written |

A rerun needs its own `propose_agents`. Never run again a case that came back `done`. A worker
that gave no answer is unconfirmed: "check in <tool> before writing again".

## To the folder's repository

The folder's repository, on whichever code host it is connected to, is path B: `writes` naming
that code host's connector id, then ONE task, through that connector only (never a command-line
client: a team block is enforced on the connector). The task reads the file as it stands on the
open pull request's branch, else the default branch, applies the entries (earlier entries kept,
a Delete retitled `[Obsolete] …`), and commits once into the folder named with the destination
(`test-cases/<source>/` when none was). An open pull request of an earlier run for this source is
updated, never a second one: commit on its branch; only without one, a new branch from the default
one and a pull request (a merge request on GitLab) with the source in its title. No connector, or
blocked: say so, `cases.md` stays the result. The report carries the pull request's link.

## Nobody is here

- No question, no card to wait on: the rules answer for the tester ("Nobody is here", SKILL.md).
- Write to a tool or a repository only when the destination is named (your instructions, memory,
  the Knowledge Hub or the request), a rule, the project's instructions or the request says the
  run may apply with no confirmation, the project is known and its existing cases were read.
  Otherwise `cases.md` is the result, and the report names the candidates or what was missing.
- What an open decision holds is not applied (`planning.md`).
- `propose_agents` with `writes` approves itself and is audited. A `needs_input` no rule answers
  is reported with its case, not written.
- A folder only when the request or a rule names it and it exists.
- A failed or unconfirmed case is not run again. Apply once, report, stop.

## The report

Speak the user's language, and keep it short. Open with one or two sentences: what was written,
where, and whether everything landed. Then one line per entry, its action, its key as a link to
the case's page (`[NN-T13](<url>)`, never the bare URL;
the URL pattern is in the tool's reference, `test-management-tools`) and its title, or why it failed, or "unconfirmed: check in
<tool> before writing again". These lines stay in the text even beside the report card: they are
what a copy, an export or the next turn keeps. Then, briefly:
- what each case is linked to (a failed link is a case not done);
- every `Needs confirmation` line, and the PR or commit you read (`code-context.md`);
- counts by priority, suggested cases apart; the criteria covered and the gaps; the coverage by technique for the High-priority criteria;
- an SFDIPOT line the cut script counts from each case's `SFDIPOT Category`: per dimension, the criteria with at least one case, and the dimensions with none (counted, never asked of the member);
- each input not read and what coverage it leaves out ("coverage does not include the mockup");
- the techniques and the team rules applied; existing cases kept; which source set the format
  and the destination;
- nobody here: each decision a rule settled, with that rule, and the open ones
  (`plan.md`'s `## Open decisions`);
- where the files are (`test-cases/<source>/plan.md` and `cases.md`);
- what the tool's reference says to tell after a write (Azure DevOps: the suite each case joined).
