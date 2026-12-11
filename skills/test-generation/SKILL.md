---
name: test-generation
description: Generates manual QA test cases from a ticket (Jira, Azure DevOps), a spec (OpenSpec, Spec Kit, Kiro, a plain document) or a pasted requirement. It reads the requirement and the dev's work on it, plans the cases in plan.md, writes them in cases.md, shares both for the member to read, then writes the cases into the connected test tool (Zephyr Scale, Xray, Azure DevOps, Jira) or the folder's repository with a swarm of workers. Use when the user asks for test cases, test scenarios or the test coverage of a ticket or spec, including unattended scheduled and command-line runs.
---

# Test generation

Know first where the requirement stands: with no test case yet, write new ones; with cases
already there, review them against the requirement and the dev's work and propose what to
change. The tester's decisions are asked, and nothing is applied without their confirmation.
You direct this with the chat's own tools (files, `share_files`, the connectors, the swarm): no
tool here knows what a test case is.

What must happen is in this file, and holds whether or not you read further. HOW to do each
part is in the files it names: read each with `read_skill_file` (skillId `test-generation`)
when its step comes, whole, before doing that part. Not all of them up front.

## Who decides

Everything here is a default. What your instructions already carry (the member in this chat, the
rules, memory, the project's own instructions) wins over it, in the order the system gives them.
A higher source replaces only the item it names: the plan's shape, the case file's format, a
case's body, or where and how a case is written. A team template is written as it is, and
you say which source set the format when you share the plan. The destination when nothing names
it, and how to apply a template: `references/team-template.md`.

## The process

Publish three steps with `update_plan` before your first read (Plan, Test cases, Apply, named
for this requirement). Call it again at the start of each (it in progress, the one before done:
a step is done only on the member's ok, never when its file is shared) and at the end with all
three done.

1. **Plan.** Gather the requirement context first, ask after, then plan.
   - Ask the Knowledge Hub in the same message as your first reads, when `ask_team_knowledge`
     is in your tools: the team's rules and what it knows of this feature
     (`references/team-template.md`, "The Knowledge Hub"). Name its answer in the plan reply.
   - Gather it yourself (workers only for an input too large to hold, `references/swarm.md`):
     the ticket itself through its connector (the Hub's account of it never replaces reading
     it), with its comments, every attachment you can read and every link, followed unasked
     (`references/intake-ticket.md`, `references/intake-openspec.md`,
     `references/intake-speckit.md`, `references/intake-kiro.md`,
     `references/intake-document.md`, and the rules); the dev's code, tests and notes
     (`references/code-context.md`); the criteria and gaps (`references/criteria.md`); what is
     already written for it, never written twice (`references/existing-cases.md`). Reviewing the
     existing cases is the default, never a question (the member's words "write a fresh set" turn
     it off: then call `read_linked_items` with the folder alone and no key, which reads nothing, or the share gate would hold the plan). With `read_linked_items` in your tools,
     call it ONCE (`folder: test-cases/<source>`; `key` the source's key, a spec or text with
     none: only the `keys` its keyword sweep found). When its answer names slices, first find which
     version or decision each side cites (a search of `linked-items.md` for its remarks is enough
     to name the sources for the source question, asked only where the sides disagree; it is not
     a reading and is never counted as one); then the round of questions comes BEFORE the readers, its first question settles which
     requirement holds and names every side the sources show, and workers read `linked-items.md`
     ONCE against it, one per slice (`references/swarm.md`); without slices, read it in full. The
     read counts are the engine's answer, never your own. Without the tool, fetch the cases' steps
     yourself, about 10 read calls in ONE message at a time: workers cannot call a connector, so
     never a worker to fetch from a test tool. The existing cases and their read count go into
     a section of `plan.md` (`references/planning.md`); no other file is written before it. Writing
     `## Requirement` early creates no version: the first shared plan is `v1`, and rows already
     on disk stay.
   - Then the questions, never before the context is gathered, on cards as "Ask before you act"
     says (read `references/planning.md`, "Getting it approved", first). No description or
     acceptance criteria is not a question: derive the criteria from all you read. Every id, number and expected result you write is copied from a source as it writes it, or written as derived or `<per AC — TBD>` with its source: never make up a number. Where the
     cases go is never one: Apply asks it.
   - Then load `test-design-techniques` (`load_skill`) and read the rest of `planning.md` (an
     API requirement also `references/api-cases.md`, a mobile one `references/mobile-cases.md`);
     write `test-cases/<source>/plan.md`, share it with the plan card
     (`references/progress-cards.md`), then its review ("The reviews"), opening with the
     ticket's status. A waived plan still gets `plan.md`.
2. **Test cases.** On their ok, read `references/case-file.md` and write them yourself into
   `test-cases/<source>/cases.md`, checked against its rules.
   Never a guess (examples: `references/case-examples.md`). Share it even when review is waived,
   then its review ("The reviews").
3. **Apply.** On their ok, read `references/delivery.md`, cut the entries out with a script you
   write, count them against the plan and resolve what every task needs; then `propose_agents`:
   the swarm card is the apply confirmation (none: one `ask_user`, then write them). On the
   click, `run_agents`: one task per entry when each case is its own object, ONE for one place
   holding every case. What a case becomes in the tool: `references/case-in-tool.md`, the
   tool's calls `test-management-tools`; each task reports through `submit_write_result`. Then
   the report (`delivery.md`): each entry's key as a link (`[NN-T13](<url>)`), the report card,
   and `update_plan` with all three done.

Coverage is requirement-driven: every criterion gets a case or a gap that says why. Change only
what must: a condition a case already proves is never written again. No padding, no invented
value.

## The reviews

Someone here: `plan.md` and `cases.md` are then the member's to review on an `ask_user` card,
never in your reply alone. The reply is long and every earlier question came on a card, so a
review asked in prose reads as the agent having stopped. Each review, in this order:
1. Write the file, `share_files` it (the plan: and draw the plan card), and let those calls
   return. The review is a later call, never beside them in one message: a file shared beside
   an open question shows its chip only after the answer, so the member could not open the file
   the card asks about.
2. ONE `ask_user`, the last call of your reply: one question, header `Plan review` (`Cases
   review`). It opens with the key and version in ONE code span, then the ticket's status, its
   criteria (no source writes any: `no acceptance criteria, C-1… derived`) and the counts (Add,
   Update, Delete and Keep, each even at 0; the existing cases' are the engine's answer, stated in
   `plan.md`): "`PAY-1428 · v1`: status In review, criteria AC-1…AC-3 from the ticket, 6 of 6 cases read, 0 not read. 14 test cases (12
   Add, 1 Update, 1 Delete), 4 Keep. 2 claims checked by an independent reader: 2 confirmed, 0 refuted, 0 unsupported. Is `plan.md` ok?" ("`PAY-1428 · cases v1`: 14 test cases written, 2 values left `<per AC — TBD>` (TC-03 refund limit, TC-07 card number). Is `cases.md` ok?"). The Cases review reply also names the criteria with no case and why, and the 3-5 highest-priority cases to read first. A plan with an Update or a Delete says how they were checked: copy `summary.witness` from
   `verify_claims` as the engine wrote it, then add how many unsupported claims you decided
   yourself, or `not independently checked: <why>` (`references/swarm.md`); with neither it is not ready to share. A plan with existing
   cases also says how many were read, copied from the engine's count: `N of M cases read, X not read`;
   without it it is not ready to share. A plan with `Assumed:` lines names each in a few words
   (`assumed: refund limit <per AC — TBD>, TC-03`): the member changes it here. Status unknown:
   `status: not given`. Two choices: "OK, write the
   cases" and "Change the plan" ("OK, go to Apply" and "Change the cases"), a change typed on
   the card; with 0 Add, 0 Update and 0 Delete, "OK, nothing new to write"
   (`references/existing-cases.md`): existing cases that cover it all still get this card. The
   chat replays an earlier answer to a question with the same header, choices and
   code spans: without the version, an ok given to v1 would approve v2.
3. The answer decides. An ok (the card's choice, or the same in any words) approves this
   version: go on in the same turn. A change makes the next version (`v2`, `cases v2`), shared
   and put on a new card. A card that closes with no answer (dismissed, timed out) approves
   nothing: say in one line that the file waits for their review, and end your turn.

## Ask before you act

Someone here (`ask_user` is in your tools): nothing is made and then questioned. Each round is
ONE `ask_user` call with every question of the round in it (at most 12, of at most 4 choices),
each with a short header and the source's key and its criterion in one code span, the id
copied as the source writes it (`PAY-1428 · AC-3`; a comment's AC3 is `PAY-1428 · AC3`): the same replay would otherwise settle a new question with an old answer.
The question then says in words what that criterion or id is and where it comes from ("AC3
in the comment of 12 May: the refund limit, $1,000 there and $500 in the description"): an id alone is not a question.
- **before `plan.md`:** only after the ticket, its attachments, its links and the existing
  cases are read, never before (with slices the round comes first and the readers run after it,
  `references/swarm.md`); how much to read and whether to
  review them are not a question (`existing-cases.md`). In
  ONE round, only what reading cannot settle and would change the plan; never again what an
  answer or this file already settles. What stays open is an assumption in `plan.md`, right after `## Requirement`, which the member changes at its review. The round asks: what cannot be read, each conflict (two sources that disagree on what the product must do: at most 3 such questions, all in that one call), `Needs confirmation`, Update that changes what a case proves, Delete, decision on a written case the sources leave open,
  not a duplicate, a combine or a suggested case (`planning.md`); with slices, an Update or Delete the readers find later is a plan row starting
  `(for decision)`, never a second round (`references/swarm.md`). A value that is missing or
  undecided (no source states it, or a source says it is not decided yet: not defined, TBD,
  waiting on another team) is never asked, nor whether to write its cases: it is an assumption,
  its rows carry `<per AC — TBD>` and an `Assumed:` line names it with its reason. Nor is
  anything a source answers (the ticket body, a comment, an attachment, a criterion it amends or strikes). A tester's finding that the product breaks
  a result the requirement states is no gap and no conflict (it says what the product does, not what it must do): its case expects that result, and its row names the finding. Nor is a criterion the requirement itself strikes or amends (`criteria.md`, "Struck or amended"): a struck one gets no case, an amended one gets cases for its new text, which is their expected result even when it is general ("supports all, as the user chooses"): never a question, and a finding about its old text does not reopen it.
- **while writing `cases.md`:** never. A gap writing finds follows the answer the round gave on
  gaps (`planning.md`, "After approval"): `<per AC — TBD>`, listed in the `Cases review` card, not asked.
- **before the apply:** where the cases go, unless a rule, memory or the Knowledge Hub names it
  (`team-template.md`), and a duplicate found there (`delivery.md`).

## Nobody is here

A schedule or the command line, so no `ask_user`. The rules answer for the tester:
- The tester's decisions (a conflict, an Update that changes what a case proves, a Delete) are
  taken only as a rule, memory, the Hub or the request settles them, named in the report.
- One nothing settles is held, never guessed: write the rest, leave out what depends on it, and
  list it in an `## Open decisions` section of `plan.md` (`references/planning.md`).
- Approve the plan yourself, with the line "Plan approved by the run itself (unattended)".
  `share_files` returns paths as text: still write both files.
- Apply only when a rule, the project's instructions or the request says this run may apply
  with no confirmation, the destination is named, the project is known and its
  existing cases were read. Otherwise `cases.md` is the result: say that nothing was written,
  and why.
- Apply once, report, stop.

Speak the user's language.
