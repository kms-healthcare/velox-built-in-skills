# Existing cases: change only what must change

## Contents
- What is already written
- Read
- The existing cases in plan.md
- Map the conditions before you add
- Decide, per existing case
- A request for more, or again
- Retiring a case
- When nothing new is left to write
- Before you write again

Running a requirement again must not double its cases, and nothing but you prevents it: the
tool accepts a second copy without a word. So when something already names the destination (a
rule, memory, the Hub, the request) and its test tool is connected, read before planning the
cases it holds for this requirement, whatever the source: a ticket, a spec, a document or pasted
text. When nothing names it yet, planning still does not ask where the cases go (Apply does,
`team-template.md`), but whether the requirement has cases is known before the plan: read the
same way every connected tool that can hold a test case, and the `test-cases/<source>/` files an
earlier run left in the working folder. Apply reads them again where the member sends the cases
(below). How to read them in each tool is in the shared skill
`test-management-tools` ("Reading the cases a tool already holds"). For a repository
destination: the case files already in that folder on its default branch, and an open pull
request of an earlier run for this source.

Reviewing the cases that exist is the DEFAULT, and never a question: not "review them or write
a fresh set?", not "gap cases only, review only or a full new set?", not "how much to read?", not "continue reading?".
What is asked is where two sources contradict each other. Only the member's own words
("write a fresh set", "ignore the old ones") change it, and then the plan says so. The review is a
search for the cases to Update or Delete: a plan that finds none says what each case was checked
against (`plan.md`'s Requirement and the steps read), because "all kept" is a finding like any other.

## What is already written

Every case that already tests this requirement, wherever it is:
- the destination's cases (below);
- an earlier run's `test-cases/<source>/plan.md` and `cases.md`, the last version: an entry no
  tool holds yet is still written, under its own `TC-` label;
- in this chat, `cases.md` as it stands.

A later request for the same requirement ("more", "again", one more criterion) makes the next
version of those files, never a second set. A case in a file and in the tool (its source label
or its title there) is one case.

## Read

1. **The cases this skill wrote before.** Search the destination project for the source label
   (`src-<source>`, `case-in-tool.md`): it finds a case of an earlier run that was saved but never
   linked, and a spec's or a text's cases, which have no link at all.
2. **The linked cases.** With `read_linked_items` in your tools (a ticket, a cycle or a set; the
   sweep (3) first, so its candidates ride along), ONE call: `key` the source's key (a spec or a
   pasted text has none: `keys` alone, and no call when the sweep found nothing), `folder:
   test-cases/<source>`, `app` the test tool's connector id when the destination is known,
   `keys` the sweep's candidates (at most 50). The tool reads every linked case in full, in
   code: there are no batches to run and nothing to ask about how much to read. It answers in
   one line of counts (read in full, failed, not reached, left out) and writes
   `test-cases/<source>/linked-items.md`, one section per case (`## KEY — title`, then its
   whole text). When the answer names slices, the cases are read by workers, one per slice, after
   the planning round (`swarm.md`, "Readers for the existing cases"; unattended: no workers: yourself, `swarm.md`), and you decide from the engine's verdicts, their findings and the
   cases they point to; otherwise read that file IN FULL, every page (it comes in pages, `offset`
   and `limit`). A case's steps and results are the part you decide from, and a list of titles,
   a `grep` or a count is not a read.
   Zero linked cases is an answer, not an error ("no existing case found").

   Without the tool, or after a refusal (it names the way out: the member set the app's reads to
   ask first, the app is not offered to this chat), for a ticket list the cases linked to it,
   then fetch each one's key, title, steps, expected results and status yourself, through the
   test tool's connector. Workers cannot call a connector, they only read files you saved, so never propose a worker
   swarm to read a test tool. Fetch in parallel batches: about 10 read calls in ONE message
   (measured: 10 of 10 returned in about 25 seconds), the next batch when it returns. A call
   that fails is tried once more; one that fails twice is listed as not read, with why. With
   many (more than about 20), how much to read is not a question: read the steps of every case
   a changed, conflicting or new criterion touches, named by key, never by a key range, in
   batches, and say the rest are not read. A member who asks for all of them read gets all of
   them read, in batches, or is told before you start that it will not be done, and why.
3. **A keyword sweep.** Search the destination project (its folder first) for cases whose title
   carries the requirement's key words, or whose title or body names its key: take the words from
   its title and criteria, and for a spec from each MODIFIED, RENAMED and REMOVED requirement. It catches cases someone made without
   linking them, and for a source with no key it IS the read. Name the words in the plan reply
   beside what they found. With `read_linked_items`, what the sweep finds goes in its `keys`.
4. A match from the sweep is a candidate, not a certainty: read its steps before it gets a row
   (with `read_linked_items`, the call reads it).
   The Knowledge Hub's answer on existing coverage (`team-template.md`) is a hint of where to
   look, never proof that nothing exists: its catalog lags behind the tool.
5. When none finds anything, say "no existing case found" in the plan reply. When the tool is
   not connected, say "existing cases not checked: <tool> is not connected"; with no test tool
   connected at all, "existing cases not checked: no test tool is connected".

## The existing cases in plan.md

`plan.md` carries them, in its `## Existing cases` section (`planning.md`): one line per linked
case (a sweep match whose steps you read gets one too), from what your calls returned, and no
other file holds them.

- A case is `Keep`, `Update` or `Delete` only if its steps came back in a call of this run. One
  whose steps were not read is `not read`: never kept, updated, deleted, covered or mapped to a
  condition, whatever its title says.
- The read counts are the engine's answer (the tool's "read in full", the readers' `N of M`),
  never counted again: each case the tool lists under "Not read" (and each one it did not reach)
  is `not read` with the tool's reason.
- The decision is the one this skill's table below gives, from the steps. One the member's
  answer changes is changed in the file before `plan.md` is shared. A word a case carries (its
  Remarks, a tag, a spec number) shows where to look, never what to decide: a text search may
  shortlist cases, but each one is decided by reading its steps and expected results.
- The plan, its reply and its card take their counts from the engine's answer, never from memory
  or an estimate: "N of M cases read, X not read", and how many are kept, updated and retired.
- Nobody here: the same section.

## Map the conditions before you add

Coverage is decided per test condition, not per criterion. A test condition is one value of what
a criterion depends on: a partition, a boundary, a rule, a state, a path, the unit a technique
in `test-design-techniques` gives. Before you design a new case:
1. List the conditions each criterion needs.
2. Map every case already written to the conditions its steps and expected results check. Its
   title and its words are not what it tests.
3. Only a condition no case proves can become an Add. Its row's Description names that
   condition, and an Add that looks like an existing case but proves another condition also
   says `possible overlap with NN-T12` for the reviewer: never merged into it or dropped silently.

Two cases that check the same condition for the same expected result are one test, whatever
their words or data. A variable the criterion does not name is no new condition: for "a refund
over $500 goes to approval", a full refund of $900 and a partial one of $600 are the same test
with other data. A boundary of a value the criterion states ($500.00, $500.01) is one of its
conditions, never a suggested case.

## Decide, per existing case

Make the smallest change that leaves the cases right: keep before update, update before add, and
retire only what the requirement took away or a combined case holds. Only a case whose steps you read is decided; the
rest are `not read` in `plan.md`. An existing case carries its key, its links and its
run history; a corrected copy beside it doubles the set and leaves the old case failing.

Read each decision off every source together: the requirement as it reads now and what changed
in it since the case was written (its history, a later comment, a MODIFIED or REMOVED
requirement), the dev's work (`code-context.md`), the case itself (its steps, its last runs),
the rules and the Hub. When they agree, decide, and the row names the sources that settled it.
When they disagree, or leave the decision open (whether a case proves a condition, whether a
behaviour changed or was removed, which case a change belongs to), it is a question in the
round's `ask_user`, never a guess: its choices are the decisions the sources support, the
likeliest first, each naming its source. Nobody here: it is held unless a rule settles it.

| The existing case… | Decision | In the plan | In `cases.md` |
| --- | --- | --- | --- |
| proves its condition as the requirement now states it, its steps read in this run, whatever source holds it (the tool, an attachment, a link) | **keep**: it covers the criterion it proves | no row: the plan names it as that criterion's coverage, with its id, its source and the step that proves it, and so does your reply with the plan | nothing. If it is the only proof of a criterion, list that criterion as a gap: "covered by NN-T12 (its source, step 3), kept unchanged" |
| proves a condition whose value or behaviour changed, or its steps are outdated or incomplete, or the dev's code or tests show its steps drifted (`code-context.md`) | **update**, never a corrected Add beside it | a row: Key = its real key, Action = `Update` | an `### Update · NN-T12 · …` entry: the case as it must read now, its Remarks starting `Updates NN-T12: …` |
| proves behaviour the requirement no longer has (a REMOVED requirement, a dropped rule) | **delete** | a row: Key = its real key, Action = `Delete` | an `### Delete · NN-T14 · <its title>` entry with one `Reason:` line |
| proves the same condition as another existing case, or is another variation of its scenario (`case-file.md`) | **combine** them, within the step cap: a proposal, the member's call | an `Update` row for the one kept (its key and title), its Description `combines NN-T15, NN-T16: 9 steps`, and a `Delete` row per other, `combined into NN-T12`: rows the member approves or rejects at the plan review, never a question before the plan. Past the cap, or only alike: both kept, an `Assumed:` line naming the pair. Nobody here: none combined, the groups named in the report, nothing held | once approved, the `Update` entry, holding every step and expected result of the cases it combines and their criteria in Covers, and their `Delete` entries |
| tests something else that merely shares words | **unrelated** | nothing | nothing |
| is already retired (its title starts `[Obsolete]`) | **skip** | nothing | nothing. It is neither coverage nor retired again |

A case only a file holds (a `TC-` label) is decided the same way in the next version, under its
own label: kept as it is, edited where the requirement changed, or dropped when the requirement
took it away. It stays an Add until a tool holds it, and dropping one the member approved is
their call.

- An Update that only follows the requirement or the dev's change (a renamed step, an added
  path) is applied and listed in the plan. One that changes what a case proves (an expected
  result, its meaning) and every Delete but a combine's or a duplicate's is a question for the member, all of them in one round
  (`planning.md`). A duplicate (a case that repeats another, or that a newer case supersedes) is a `Delete`
  row, `duplicate of NN-T12`: the member approves or rejects it at the plan review, never a
  question before the plan; with slices the readers run after that round, so an Update or a Delete they
  find that the round's answer does not settle is a plan row whose Description starts `(for decision)`, for the member at
  the plan review, never a second round. Nobody here: held unless a rule settles it. When the round's own answer
  decides which requirement holds (a spec version, a rule that changed), the Updates and Deletes
  that answer implies are settled by it: they are rows in `plan.md`, which the member approves
  at the plan review, never parked as an assumption or a "conflict to settle" with the case
  kept, and never a corrected Add beside the case it contradicts.
- Every Update and Delete names, in its plan row's Description, the step or expected result that
  no longer holds and what the requirement says instead ("step 2 expects Priority Low; the
  requirement now says Normal"); a combine's rows name the cases combined instead. A reason that
  would fit any other case fits none, so no two rows share one.
- That is EVIDENCE, and it is checkable: the requirement the plan follows is saved in `plan.md`'s
  `## Requirement` section (the excerpt, or the pull request's text), written with the `write` tool from what the connector already returned, never fetched again with a shell
  command or the `gh` CLI (each one is a permission card for the member), and each row quotes the
  case's own words with their place (`test-cases/<source>/linked-items.md:212`, step 2) and the
  requirement's words with theirs (`test-cases/<source>/plan.md:40`).
- A Delete is for a case in which NO step proves anything the requirement still states, or whose
  every expected result a combining Update holds. If one
  step, a precondition or a label is all that went out of date (a renamed setting in a case
  whose outcome still holds), it is an Update. A witness checks every row before the member sees
  the plan (`swarm.md`, "A witness for Updates and Deletes").
- The key of an Update or a Delete is copied from what the tool returned in this run, never
  typed from memory, renumbered or taken from a title.
- An Update keeps the existing case's title and `[Kind]` exactly as the tool returned it. When
  the change makes that title untrue, say so in the row's Description: the member decides. A
  title the member changed on the plan is the one written, and its Remarks say it was renamed.

## A request for more, or again

With cases already written, the answer comes from the map, never from a count:
- Open your reply with the map: each criterion and the cases that prove it.
- A row only for a condition the requirement states and no case proves; its Description says
  which case came closest.
- What no criterion states (what happens after an approval) is no case on a guess: when it
  bears on the request, it is a question in the round's `ask_user`, its choices the outcomes the
  sources allow and "no case", unless a source lists it to test and says its result is not
  decided yet: then it is a case with `<per AC — TBD>` and an `Assumed:` line (SKILL.md, "Ask
  before you act"). A `<per AC — TBD>` placeholder is otherwise only for a value a stated
  criterion leaves open (`criteria.md`). Nobody here: no case, the report names it, and it is never held: no case
  depends on it.
- A suggested case (`case-file.md`) is offered, never written unasked: at most four, the
  riskiest first, as plan rows that say so (`planning.md`), never a question before the plan:
  the member keeps or drops them at the plan review. Nobody here: none is written, and
  the report names them.
- "Again", or the requirement changed: what changed since the cases were written (a comment, an
  edited criterion, the dev's change) decides which cases move. The rest are kept.
- One case named ("change TC-03", "drop NN-T14"): that case alone.

## Retiring a case

A Delete retires the case: the worker renames it "[Obsolete] <title>". The tool's own delete is
never used for it, and the write is refused anyway. A rule that says how a team retires a case
(a status, a folder) is applied on top of the rename; it replaces the rename only when it says
so.

Retire only a case the requirement itself took away, or a duplicate or combined case the member
chose to retire: the row's Description names the change (a REMOVED requirement, a rule the
ticket drops) or the case it duplicates or is combined into. A sweep match is never a reason to retire.

## When nothing new is left to write

Every condition already proved by a case you keep is still a plan, never a report in prose
alone. Someone here: write `plan.md` with 0 Add (each criterion's Keep line with the cases that
prove it, their ids; any combine or retire rows, suggested cases and pairs' `Assumed:` lines),
share it, and ask its Plan review (SKILL.md, "The reviews"): the member always gets the card.
With 0 Add, 0 Update and 0 Delete its ok choice is "OK, nothing new to write", and that ok ends
the run: no `cases.md`, no Apply, the report names each kept case with its key and criterion.
Nobody here: no plan is reviewed, and the report says "Nothing new to write: the existing cases
already cover this requirement", with each kept case, its key and the criterion it covers.

## Before you write again

A run that stopped half way leaves some of its cases in the tool. Read the tool again before a
second run: what the first run wrote is now an existing case to keep, and only what is missing
is written.

Read at Apply, once the member has picked the destination, is the same read, still before the
swarm card: an Add whose title or source label is already there is dropped and said so; an
Update or a Delete it turns up is one question, and `plan.md` and `cases.md` go to the next
version before the card. Nobody here: keep those Add rows out, name them, and ask nothing.
With `read_linked_items`, the same call on the same folder reads them again and rewrites
`linked-items.md`.

And read it once more after the swarm card's click, right before the workers start (`delivery.md`): someone
may have written a case while the plan was under review. An Add whose title or source label is
now there is no longer an Add.

Nobody here: when the project is unknown, or the read of existing cases failed, nothing is
written to a tool. `cases.md` is the result, and the report says why. Never write blind.
