# Workers: a part of an input too large to hold

You read the inputs and write the cases yourself, and check them against the rules you keep
(`case-file.md`) before you share them: the member's review is the second look, as in the
workflow this skill replaces. Workers (`propose_agents`, then `run_agents`) take only what one pass
of yours cannot do: the parts of an input too large to read whole. Parallel work alone is no
reason: measured, workers reading two inputs took 28 to 95 seconds against 5 alone, and
drafts split across workers left 35 values open where one writer left 6. The exceptions are the
readers for the existing cases and the witness for Updates and Deletes, both below.

Workers see nothing of this chat, read only the chat's folder and what their prompt carries,
cannot call a connector (Jira, Confluence, a test tool, a code host) and cannot ask the member
anything. So you fetch, they read; every prompt carries all it needs, and every question comes
back to you. The cases a test tool holds are FETCHED by `read_linked_items`, or by you in
parallel batches (`existing-cases.md`), never by a worker; once they are in `linked-items.md`,
workers READ them (below). You name the goal and decide how the work splits. Without `propose_agents`, do it yourself, the same way.

## An input too large to read whole

Hand its parts out, one task per part (a range of pages, a sheet, a section), each naming the
saved path and its part, and asking what it says about behaviour, values, limits, roles, errors
and states, what it leaves open, each with where it was found (`intake-ticket.md`).

## Readers for the existing cases

You decide on the existing cases, so every one of them is read: by `grep`, a title or a count it
is not. When `read_linked_items` answers with slices, that is the reading, split so that nothing
is skipped. The round of questions (`planning.md`) comes BEFORE the readers, and its first question
settles which requirement holds when the sources disagree on it (the QA comment follows one spec
version, the linked cases say they were updated for another); then write `plan.md` with a
`## Requirement` section holding the chosen source's own words (a spec or a pasted text is itself
the requirement: its own text), and run the readers ONCE against it (writing the section creates no version: the first shared
plan is `v1`, and rows already on disk stay). What they find that the answer settles is a plan
row; any other finding is an assumption right after `## Requirement` for the plan review, never
a second round. `propose_agents` ONCE for the whole review (the readers and the witness below, always both,
for the plan's rows are not known yet: the member sees one card), then ONE `run_agents` phase, one task
per slice: the file's path, the slice's lines, and the requirement to compare with
(`plan.md`'s Requirement section, by line). The engine adds to each of these workers what it
returns: for EVERY case one finding citing its `## KEY — title` line, with a verdict (holds,
contradicts <part>, obsolete, or checks while no requirement is chosen) and exact quotes. Never
write that part yourself, and never ask a worker for a summary instead.

- Coverage is the engine's, not yours: `run_agents` answers how many cases have a finding (by key,
  across your calls), which are missing and the verdicts.
  Re-run only the slices holding a missing key (`resumeFrom`). Never count yourself.
- A case the engine counts as `contradicts` is an Update row naming that step, an `obsolete` one a
  Delete row once the witness confirms it, and one that `holds` is kept: the member's answer on
  which requirement holds already decided them, so they are never a list "for your decision". An Update or a Delete the readers find that the
  answer does not settle is still a plan row whose Description starts `(for decision)`, for the member at the plan review,
  never a second round.
- Read before the member settled the requirement, the findings only say what each case checks.
  Once it is settled, run the slices again with tasks naming `plan.md`'s Requirement section, and decide from that
  second phase's verdicts, never from the first's.
- `plan.md`'s `## Existing cases` section takes each case's line and its decision from these findings.
- The plan states the engine's count, `N of M cases read, X not read` (M the tool's total, N the engine's count), in its
  existing-cases section and on its card. `share_files` refuses
  `plan.md` (any file of that folder but `linked-items.md`) while the engine counts cases not
  read, and names them: a title list, a `grep` or a script reads none. It also refuses one that
  counts cases whose only verdict, `checks`, came before the member's answer.
- No workers (the mode is Never, the chat is unattended, or the member declined the card): read
  `linked-items.md` yourself with the read tool, in full and in pages; the engine counts what
  that tool returned, so the same line stands.

## A witness for Updates and Deletes

An Update or a Delete changes a case that has a key, links and run history, and the planner that
wrote the row is the worst judge of it. So before `plan.md` is shared, a witness checks each row. The same swarm the readers use (`propose_agents` ONCE for the review, read-only; the member
approves the card, unless the mode is Auto; with no readers, its goal is to check the plan's Update
and Delete rows against the case texts and the requirement), then `verify_claims` with ONE claim per row, `tier: "balanced"`, each a single sentence naming both
places by their path from the workspace root, which is where the verifier opens them: "`test-cases/<source>/linked-items.md:212` (NN-T14 step 2: '<quote>') contradicts `test-cases/<source>/plan.md:40` ('<quote>')",
and for a Delete, that no step of the case still holds.

- `confirmed` stays. A `refuted` Delete becomes an Update, or a Keep when the case holds; a refuted
  Update becomes a Keep. `unsupported`: open both places yourself and decide.
- The plan reply copies `summary.witness` from the `verify_claims` result as the engine wrote it (it
  counts claims, and names the rows the engine downgraded, which no reader checked), then adds how
  many unsupported claims you decided yourself ("Z decided by me"). Never write "checked by an
  independent reader" in your own words; a changed row says what the reader found.
- No witness (the mode is Never, the chat is unattended, or the member declined the card): write NO
  Delete row. A case you would delete is an Update row naming the steps to drop, and the reply says
  the rows were not independently checked.

## Nobody here

An unattended chat starts no read-only swarm: read the start of a file too large to read whole and
name the rest as not read.
