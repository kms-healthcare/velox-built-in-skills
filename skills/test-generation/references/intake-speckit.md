# Intake: a Spec Kit folder

The `Source:` line of `cases.md` (`case-file.md`): `Source: spec specs/<NNN-slug>/spec.md`.

## What to read

- `specs/<NNN-slug>/spec.md`:
  - `### User Story N - <title> (Priority: PN)` with numbered acceptance scenarios
    (`1. **Given** …, **When** …, **Then** …`);
  - the functional requirements, `- **FR-###**: …`. These are the PRIMARY criteria;
  - `### Edge Cases`, which feed the negative and boundary cases.
- `plan.md`, `data-model.md`, `contracts/` and `quickstart.md` for exact field names, values
  and endpoints. On a conflict, `spec.md` wins: say so in the plan reply.
- Never `tasks.md`: it is implementation work, not a requirement.

## Criteria

- Each `FR-###` is a criterion with that id. Each numbered acceptance scenario is a criterion
  too, with the id `US<N>-<scenario number>`: its Given/When/Then carries values an FR often
  does not.
- Each `SC-###` success criterion is a criterion too. One measured over a population or a load
  ("95% of users", "under 200 ms at peak") is a gap with that reason.
- An Edge Case is a question, not a requirement: its expected outcome comes from an FR or a
  story; with none, it is one of the questions asked before `plan.md` (`planning.md`), not a
  unit and not a gap.
- `[NEEDS CLARIFICATION: …]` is a gap with that question as its reason. Never fill it in.
- A story's priority (P1, P2, P3) informs case priority: a P1 story's core path is High.

The units to count (`criteria.md`, "Count the source") are every FR, every SC and every
numbered scenario line. Count them before you share the plan.
