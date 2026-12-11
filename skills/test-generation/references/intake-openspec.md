# Intake: an OpenSpec folder

The `Source:` line of `cases.md` (`case-file.md`): `Source: spec <the spec.md or the change folder>`.

## Where it is

- **A change** (proposed behaviour): `openspec/changes/<change>/specs/<capability>/spec.md`.
  Its sections are `## ADDED Requirements`, `## MODIFIED Requirements`,
  `## REMOVED Requirements` and `## RENAMED Requirements`.
  - Cover ADDED and MODIFIED. A MODIFIED requirement restates the whole requirement: cover it
    as it now reads. Its existing cases are judged by `existing-cases.md` (an Update only when
    their steps, values or labels no longer match).
  - A REMOVED requirement is a note in the report and no new case. The existing cases it
    makes obsolete get a `Delete` row in the plan (see `existing-cases.md`).
  - A RENAMED requirement adds no criterion; an existing case under the old name is judged the
    same way.
  - Read `proposal.md` and `design.md` beside it for labels and values. When they disagree with
    the spec, the spec wins: say so in the plan reply. Never `tasks.md`: it is work, not a
    requirement.
  - A change with no spec files: the criteria are the behavioural rules in `proposal.md` and
    `design.md`; say in the plan reply that this is where they came from.
  - A `.html` mockup in the change folder is the source of UI labels. Copy them verbatim.
- **A finalized capability** (current behaviour): `openspec/specs/<capability>/spec.md`, all
  of it current. An archived change folder is history, never the requirement.
- **A bare name** the member gives: a change of that name before a capability of that name.
- **Several capabilities** in one run: start each id with its capability (`refunds: Refund
  window / …`), so two requirements with one name stay two.

## Every scenario is a criterion

Each `### Requirement: <name>` holds one or more `#### Scenario: <name>` with `WHEN` / `THEN`
(and sometimes `GIVEN` / `AND`) bullets.

- Make EVERY scenario a criterion. Its id is `<Requirement name> / <Scenario name>`, exactly as
  the headings write it, e.g. `Refund window / Refund after 30 days is refused`. This keeps the
  join back to the spec readable.
- The criterion's text is the scenario's WHEN and THEN, in one sentence.
- A scenario you cannot test yet (it depends on a value no file states) is a gap with that
  reason. It is never silently dropped.
- A requirement with no scenario is still a criterion: id `<Requirement name>`, from its prose.

- Never sample a large spec and never merge two scenarios into one case: each scenario keeps
  its own case or gap. A large spec is a large suite.

The unit to count (`criteria.md`, "Count the source") is each `#### Scenario:` plus each
requirement with no scenario, under ADDED and MODIFIED (or the whole finalized spec). Count
them before you share the plan.
