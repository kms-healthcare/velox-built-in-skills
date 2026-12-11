# Intake: a Kiro (cc-sdd) folder

The `Source:` line of `cases.md` (`case-file.md`): `Source: spec .kiro/specs/<name>/requirements.md`.

## What to read

- `.kiro/specs/<name>/requirements.md`: `### Requirement N` with a user story and numbered
  EARS acceptance criteria.
- `design.md` beside it for labels, fields and values. Not `tasks.md`.

## Criteria

Each numbered EARS line is one criterion. Its id is `Requirement N.M` (requirement N, line M).
An `IF` line needs both sides of its condition, a `WHILE` line the response for the whole state
and its end, a `WHERE` line the response in that context (a gap only when the feature it names
is out of scope).

The keywords may be in any case (`When`, `when`), and `THEN` may be missing. When
`requirements.md` and `design.md` disagree, `requirements.md` wins: say so in the plan reply.

A line whose value is not stated (`within a reasonable time`) is a gap with that reason.

The unit to count (`criteria.md`, "Count the source") is each numbered EARS line. Count them
before you share the plan.
