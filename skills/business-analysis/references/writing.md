# Writing: the artifact itself

## The reader

The reader is a business stakeholder, not a developer:
- Plain language that a reader with no engineering background can follow.
- A technical term you cannot avoid is explained at first use, in one short parenthetical or
  sentence.
- A concrete example beats an abstract sentence: "a clerk refunds 600 EUR" over "a refund
  exceeding the threshold".
- A template that forces technical sections (schemas, API notes, data models) gets a short
  plain-language summary at the top. The reader can stop there, and the detail follows.
- When the member says it is too technical, rewrite the current artifact, and keep that register
  for every later artifact in this chat.

## What a requirement says

- Acceptance criteria are observable outcomes: what the user sees, what is stored, what is sent.
  Never "works correctly" or "is user friendly".
- Edge cases and error paths are part of the requirement: what happens when it is refused, empty,
  late, too large or duplicated. A held decision does not remove its path: write what IS settled
  ("a refused refund pays nothing out") and hold only the open part ("who refuses it").

## Criteria Test Generation can count

Test Generation reads a spec in any library, or in none, and covers ALL of it only when it can
count the criteria; otherwise it samples them, without saying so. It counts:
- a criterion under its own heading, below a requirement heading: `### Requirement: <name>` then
  `#### Scenario: <name>`, exactly four `#` (OpenSpec); `### Requirement 1: <name>` then
  `#### Acceptance Criteria` with numbered lines (cc-sdd);
- a criterion numbered or tagged with an ID, under a heading that names requirements, stories,
  acceptance criteria or scenarios: `- **FR-001**: …` (Spec Kit), `1. WHEN … THEN …`.

Prose criteria ("when X, Y happens") are not counted. Keep the library's template and write its
criteria in the countable form it allows; with no library, number them under such a heading. Never
rename the template's own headings to make them count (a BMAD `#### FR-1: …` stays that): give
each criterion an ID or a number under it instead (`- **AC-001**: …`). The check script says
whether they count (`SKILL.md`, step 5). When they still do not, keep the template, and say in the
report that Test Generation will read the spec only in part.

## Where a value comes from

Values the requirement needs (limits, roles, wording) come from a source, or are named as
assumptions: "Assumption: the refund form shows the invoice number first (not stated in
ACME-210)." Never invent stakeholders, metrics, constraints, screens or labels.

A role, an approver, a threshold, a limit or a deadline nobody stated is not an assumption to
label: it is a decision, and it is asked (`references/clarify.md`) or held, never filled in.

## Stories

When the methodology writes stories: "As a <role>, I want <goal>, so that <reason>", each with
its acceptance criteria. Use the roles the sources name.

## What stays out of the file

Process notes: "wording pending", "to confirm", "next revision", "removed for this pass". They go
in the chat reply. An open point the artifact must carry is held where the methodology holds it
(below), never as a marker the member did not ask for. The methodology's own open-question marker
(`[NEEDS CLARIFICATION: …]`) is that place, not a process note.

## Open decisions

A decision nothing settles (nobody is here, or the member answered "don't know") is held in ONE
place:
- The methodology's own mechanism when it has one (`references/preflight.md`, the table): Spec Kit's `[NEEDS CLARIFICATION: …]` marker
  in the spec, a BMAD document's Open Questions section. Write it there, in that form.
- `open-decisions.md` beside the artifact only when the methodology has none (OpenSpec, Kiro and
  cc-sdd, which ask in the chat and keep no open-questions section, no methodology), one section
  per decision:

```
## Who approves a refund over the limit

- Needed for: Requirement "Refund approval"
- What the sources say: ACME-210 says "finance", the policy page names no role
- Left out until decided: the approver role in scenarios 2 and 3
```

Never both: a decision held in the methodology's own place is not repeated in `open-decisions.md`.
The report names where the decisions are held.
