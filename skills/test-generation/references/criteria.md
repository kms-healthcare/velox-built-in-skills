# Criteria: from a source to numbered acceptance criteria and gaps

Do this before planning any case. Each case's `Covers` and `Mapping` name the criteria by id, and
you name the gaps in your reply when you share the plan (`planning.md`). Every criterion needs a
case or a gap.

## Normalize

- Collapse the source's bullets and prose into the DISTINCT behaviours that must be true.
- Merge duplicates, except a spec's own units (a scenario, an FR, an EARS line): those keep
  their ids and their count, one criterion each. Split a bullet that hides two behaviours
  ("saves and emails" is two).
- Keep a source's own ids when it has them: `AC-3`, `FR-001`, `Requirement 2.3`,
  `<Requirement> / <Scenario>`. The intake file for each source says which. Number the
  criteria you derive because the source has none `C-1`, `C-2`, …, never `AC-`, so a derived
  criterion is never taken for the story's own, and mark them derived in the plan. An id
  another input uses (a QA comment's `CF-08`, an existing case's mapping) is quoted with its
  source and its words wherever it reaches the member.
- The text is one sentence a tester can check: a trigger and an observable outcome, in the
  source's own words and values.

## Gaps

A criterion with nothing testable yet is a **gap**, named `AC-3 (<the reason>)` in your reply
with the plan. With none, say so.

| The source… | Gap reason, written like |
| --- | --- |
| never states a value the outcome depends on | "the lockout duration is not specified" |
| has an open question (`[NEEDS CLARIFICATION]`, "TBD", "?") | the question itself |
| states an outcome no one can observe | "no visible result is defined for …" |
| depends on something out of scope (another team's service) | "depends on <x>, not available to test" |
| is already fully covered by an existing case you keep | "covered by NN-T12, kept unchanged" (see `existing-cases.md`) |
| is already proved by an automated test in the code | "covered by `tests/refund.spec.ts`" (see `code-context.md`) |

Someone here: a gap is not asked (SKILL.md, "Ask before you act"), whether no source states its
value or a source itself says it is not decided yet: a case with `<per AC — TBD>` and an
`Assumed:` line with its reason, which the member changes at the plan review. Nobody here: a case with `<per AC — TBD>` for the part that is testable,
no case for a criterion with nothing testable.

A gap is honest; an invented value is not. When a criterion is partly testable, write the
cases for the testable part and ALSO name the missing value in the case (a placeholder, see
`case-file.md`).

## When inputs disagree

Two inputs of the requirement that say different things about what must be true (a comment
against the description, a linked page against the ticket) are a conflict. Never pick one
silently.
- Someone here: the conflict is a question of this step, an `ask_user` before planning, and the
  answer decides. Offer the later or more specific statement first, and name both in the plan
  reply.
- Nobody here: a rule, memory, the Hub or the request that settles it decides. With none the
  conflict is held (`planning.md`): the cases that depend on the disputed value are not written,
  and both versions are named in `plan.md`'s `## Open decisions`. The version nobody confirmed is never
  written into a case as fact.

Code that disagrees with the requirement is not this kind of conflict: the requirement keeps
its result, with a `Needs confirmation` line (`code-context.md`).

## Struck or amended

A criterion the requirement itself strikes or amends (a strikethrough, "deleted" or "removed", an
in-place `=> <new text>`, or its author's comment saying so) is decided: no gap and not a question.
A finding or a test result about its old text does not reopen it. Two requirement sources that
disagree on what must be true stay a conflict (above). For example, an Acme Ledger story:

| The requirement writes | `plan.md` writes |
| --- | --- |
| `~~AC4: an invoice older than 90 days is archived~~`, and its author's comment "AC4 is removed" | `Assumed: AC4 struck, no case`. A finding attached about AC4 becomes a suggested case (`case-file.md`, "Suggested cases") |
| `AC5: ~~sends the invoice by email only~~ => sends it by email or by post` | `AC5: sends the invoice by email or by post`, the criterion and the expected result of its own case: amended is not struck |

## Nothing to test yet

Only after every input is read: when the requirement has no testable behaviour (a title, a
goal with no outcome), say so before planning. Someone here: ask for the detail. Nobody here:
write no `cases.md`, and report what is missing. Never invent a criterion.

## Count the source

A source that numbers its criteria (a spec, a document, a comment's `AC3` list) has a countable unit
(its intake file names it). Count the units with a search over the files you read, not by eye, and read a long
file to its end. Each unit is one criterion, so: units = criteria, and covered + gaps = that
number. Say the count in the plan reply and in the report ("14 scenarios: 12 covered, 2
gaps"). Then check with a small script that each unit's id appears in a row's Description or a Keep
line of `plan.md`, or among the gaps. A unit missing from both is one you dropped: add it before you
share the plan.
