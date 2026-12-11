# Plan: agree on the cases before writing them

## Contents
- The file: plan.md
- Getting it approved (the questions, the reply, the version, nobody here)
- After approval (writing and reviewing cases.md)

A wrong direction found after forty cases are written costs the whole set. A plan costs one
message. So plan first, then write.

Before choosing rows, read what decides how many there are: `case-file.md` ("How many cases",
"Suggested cases"), and `api-cases.md` or `mobile-cases.md` when the requirement is one.

## The file: plan.md

Write `test-cases/<source>/plan.md` (the same `<source>` folder as `cases.md`, `case-file.md`).
This is the DEFAULT shape; a rule, the project or the team's template that sets another one
replaces it (`team-template.md`).

```markdown
# Plan · PAY-1428 · v2

## Requirement

The refund window is 30 days; a refund after day 30 is refused (spec v2).

| Key | Action | Title | Description |
| --- | --- | --- | --- |
| TC-01 | Add | [Positive] - Partial refund within the 30-day window succeeds | AC-1 · equivalence-partitioning: a refund of part of the payment on day 12 |
| TC-02 | Add | [Boundary] - Refund on day 31 is refused | AC-2 · boundary-value-analysis: the day after the window |
| TC-03 | Add | [Positive] - Refund over the limit goes to approval | AC-3 · decision-table: limit is `<per AC — TBD>` (gap) |
| TC-04 | Add | [Negative] - Refund on a cancelled payment is refused | C-1 (derived: no source numbers it) · decision-table: the ticket text says cancelled payments cannot be refunded |
| NN-T13 | Update | [Positive] - Full refund within the refund window succeeds | AC-1: the window is now 30 days, not 14; the title still holds |
| NN-T14 | Delete | [Positive] - Refund to store credit succeeds | store credit was removed: refunds go to the original payment method only; retire it |

## Existing cases

6 of 6 cases read, 0 not read.

- NN-T12: a part refund on day 12 · Keep · AC-1
- NN-T13: a full refund, window 14 days · Update: step 2 expects the old window
- NN-T14: refund to store credit · Delete: store credit was removed
- NN-T15: not read · not read
```

The file holds the plan of each case and the existing cases' decisions, nothing else.
- `## Requirement` is the first section, and the assumptions go right after it, so a cited line never shifts. It holds the chosen source's own words (an excerpt, the pull request's text; a
  spec or a pasted text is itself the requirement), its first line ending with where and when it was read, as the tool returned it (`(<source>, updated <time>, read <time>)`), written once the round settles which one
  holds and before the readers run; a row and the witness cite it as `plan.md:<line>`.
- `## Existing cases` has the engine's read count, `N of M cases read, X not read` (or `no
  existing case found`), then one line per linked case: its key, what it checks in a few words and the criterion ids it proves,
  its decision (`Keep`, `Update`, `Delete`, or `not read` for a case no call of this run read:
  never kept, updated, deleted or covered), and for an Update or a Delete the part that changes
  (`existing-cases.md`).
- One row per planned change.
  - **Key:** `TC-01`, `TC-02`, … for an Add, the same label its entry carries in `cases.md`;
    the existing case's real key for an Update or a Delete, written as a link to its page when
    the tool's reference gives the pattern. A label is never renumbered: a case dropped leaves its
    number unused, a case added takes the next one.
  - **Action:** `Add`, `Update` or `Delete` (`existing-cases.md` decides which). `cases.md` labels
    each entry with the same word and key.
  - **Title:** the case's title, as it will be written. An Update or a Delete copies the existing
    case's title from the tool.
  - **Description:** which criterion it covers, the technique, and what the case checks, in one
    line. Name the condition's kind before the technique (a field, a rule, a state, a role, a
    flow, data): for an Add, the condition no case already written proves; for an Update or a Delete,
    what changed in the requirement (`existing-cases.md`). A suggested case says so here
    (`case-file.md`, "Suggested cases"), and is counted apart: "12 Add, 4 of them suggested".
- Every criterion id a source writes (a comment's `AC3` too) shows in `plan.md`: in a row's Description,
  a Keep line, or an `Assumed:` line for a gap. Check it with a script before you share (`criteria.md`).
- For a spec source, the criteria are its own units, and their count is the one `criteria.md`
  ("Count the source") makes.

## Getting it approved

**Someone is here (`ask_user` is in your tools).**
1. Ask first, once the requirement context is gathered and before `plan.md` exists ("Ask before you act",
   SKILL.md): work out the rows the plan would have and put to the member what is confusing or
   missing and would decide them, so the plan is built on the answers. The existing cases are
   read before this round (by `read_linked_items`, else by you; `existing-cases.md`), except with
   slices: then the round comes first and the readers run after it (`swarm.md`); the round never asks how to proceed with them, whether to review them,
   nor how many to read.
   ONE `ask_user` call per round, every question of the round in it:
   - one question per conflict (each `Needs confirmation` included) that SKILL.md ("Ask
     before you act") says the round asks. A conflict is between
     named sources, each with its words, and its options ARE those sources (for code
     against the requirement, also "the code's value is the requirement"). A gap, a value
     missing or undecided, is not asked at all, not even whether to write it: its rows carry
     `<per AC — TBD>` and an `Assumed:` line names it with its reason;
   - one question per Update that changes what a case proves and per Delete (a combine's and a
     duplicate's are plan rows, `existing-cases.md`), and per decision
     on a case already written that the sources leave open (`existing-cases.md`); with slices the
     cases are not read yet, so an Update or a Delete the readers find later is a plan row whose
     Description starts `(for decision)`, not a second round (`swarm.md`).
   Whether to cover what the sources already put in scope (a criterion, a QA comment's list of
   what to test) is not a question: it gets its rows, and only what is confusing or missing in it
   is asked.
   Good: header "Refund window", the linked cases say 30 days and the spec says 14, options "30 days
   (the linked cases)" / "14 days (the spec)". Not questions: "Coverage: add only the uncovered
   conditions / no new cases, review only" and "Weak cases: propose Updates? yes / no" (each a
   scope, which the sources already put in), and, after the member chose the 14-day spec, "4
   cases: Update or Retire?" (that answer already decides them). An answer stands: newer
   evidence for the other side goes into the plan's assumptions, never a second question on the
   same choice.
   Every question carries the source's key in backticks and names its criterion in the same code
   span, the id as the source writes it, `PAY-1428 · AC-3` (a comment's AC3: `PAY-1428 · AC3`; a case: `PAY-1428 · NN-T14`); a header is a short topic. This chat replays an earlier answer to a
   question with the same header, choices and code spans, so without them an old answer would
   settle a new question. Each question also says in words what its criterion or id is and where
   it comes from: an id alone is not a question. One call holds at most 12 questions of at most
   4 choices each, and there is ONE round: ask the ones that change the plan most; what is
   left open is not asked again in another round but written in `plan.md`, right after `## Requirement`, as an
   assumption ("Assumed: …"), which the member changes at the plan review. Never ask again
   what an answer, a rule or this skill already settles, and never how much to read. A
   question that decides what you READ (a repository) was asked on its own
   before planning (`code-context.md`). Where the cases go (tool, project, folder) is never part
   of this round: Apply asks it (`team-template.md`).
2. Apply the answers: a value the member gives becomes the requirement's. Write `plan.md`; when it
   has an Update or a Delete, a witness checks those rows first (`swarm.md`, "A witness for
   Updates and Deletes"); then `share_files` it, and draw the plan card (`progress-cards.md`). In your reply, not in the file
   (the card replaces only what it shows):
   - it opens with the requirement's state: `no existing case: writing new ones`, or
     `N of M cases read, X not read: reviewing them` (the counts are the engine's, never
     estimated), with how many are kept, updated and retired, and what
     is added (an earlier run's files and this chat's `cases.md` count; with no test tool
     connected: "existing cases not checked" for the tool),
     and the ticket's status (`intake-ticket.md`), named even when it is not known or no PR was
     read: `status: not given` beats silence;
   - the criteria, each with its id as the source writes it (`AC-1: <one sentence>`); one no
     source numbers is `C-1: <one sentence>`, marked derived (for a large spec, the count and the
     ids of the gaps), with each gap and its reason and the answer that settled it;
   - the counts by action (and how many are suggested), and the source count when there is one;
   - how many existing cases were read: `N of M cases read, X not read`, the engine's count
     (`swarm.md`);
   - when there is an Update or a Delete, how they were checked: the engine's
     `summary.witness` from `verify_claims`, copied as written, then how many unsupported claims
     you decided yourself, or `not independently checked: <why>`;
   - the existing cases you keep, what the ticket links to (read, and not read with why), the
     inputs you could not read, the conflicts you found, and any
     `Needs confirmation` line (`code-context.md`);
   - the destination when a rule, memory or the request names it, else "chosen at Apply", and
     which source set the format (`Who decides` in SKILL.md).
3. Then its review, on an `ask_user` card, exactly as SKILL.md ("The reviews") says: after
   `share_files` and the plan card have returned, the last call of your reply, the plan's key
   and version in one code span. The version is `plan.md`'s title: `v1` when none is on disk for
   this source, else the next; every edit of `plan.md` is the next version, and it starts from
   the one on disk: its rows keep their keys, and only what must change changes
   (`existing-cases.md`).
4. A change (typed on the card, or in their next message: "drop TC-04") is made in `plan.md`
   at the next version, shared and reviewed again; a question the change raises is asked
   first, as in 1. On an ok you write the cases in the same turn ("After approval").
5. The member may say in the first request "skip the plan" or "just write them". Then still
   write and share `plan.md`, and go straight on.

**Nobody is here (no `ask_user`).** Approve the plan yourself: write the line "Plan approved by
the run itself (unattended)" into your reply and go on to write the cases. The report carries
the same plan. The questions of step 1 still exist, with nobody to answer them:
- A gap is decided as `criteria.md` says.
- A conflict, an Update that changes what a case proves, a Delete and a decision the sources
  leave open are the tester's. Each is
  settled by a rule, memory, the Hub or the request, and the report names which; with none it is
  HELD: its rows stay out of `plan.md`, its cases out of `cases.md`, and nothing of it is applied.
- With a conflict nothing settles, `## Requirement` carries both versions and each case that
  depends on it is `Held (see Open decisions)` in `## Existing cases`.
- Write the held ones into an `## Open decisions` section at the end of `plan.md`, and open the
  report with their count. A run that holds none has no such section (a run that rewrites
  `plan.md` drops the one an earlier run left): a pipeline reads the section's presence
  (`grep -q '^## Open decisions' test-cases/<source>/plan.md`) as "a tester has to decide before
  this is complete".

```markdown
## Open decisions

**AC-3 · the refund limit**

- Inputs: the description says $500; a comment of 12 May says $1,000.
- Choices: $500 · $1,000 · a case with `<per AC — TBD>` · no case
- Held: TC-05, not written
```

Someone here on a later run: the entries of that section are the first questions asked.

## After approval

A new case is never written on a guess. You write the cases and check them against the rules
you keep (`case-file.md`); what writing leaves open (test data, an account, a precondition, a
value) follows the answer the round already gave on gaps and is NEVER a new question: it is written
`<per AC — TBD>` (or the value, or no case, where the member chose that at the plan), and a conflict
found while writing follows the source the round chose. Every `<per AC — TBD>` is listed in the
`Cases review` card (SKILL.md, "The reviews"): `cases.md` never holds a placeholder that card does
not list. Nobody here: decide as `criteria.md` says and report it.

Then `share_files` it and say in one or two sentences what it covers, its gaps and how many
cases are suggested. Every working file stays in `test-cases/<source>/`, never `/tmp`; a throwaway
script goes in this session's own scratch by its absolute path (print it once: `echo "$TMPDIR"`),
never `$TMPDIR` in a later command. Then its review, as SKILL.md ("The reviews") says, `cases v1`, `cases v2`, …: an ok moves on to Apply (`delivery.md`).

`cases.md` follows the plan: the same criteria, keys, titles and counts. A case added where
writing showed a split takes the next key; say it when you share the cases ("AC-1: 4 cases, not
3: the day-0 boundary was added as TC-07"), and add its row to `plan.md`. Dropping or merging an
approved row needs the member's word at that review; nobody here: keep the row, and say it in
the report.
