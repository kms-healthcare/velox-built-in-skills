# Specification-based (black-box) techniques

Named as in ISO/IEC/IEEE 29119-4 and the ISTQB Foundation syllabus; described here in Velox's own
words. Each technique: when, how, what a case looks like, a pitfall.

## Equivalence partitioning (`equivalence-partitioning`)
- **When:** an input or output whose values fall into classes the system treats alike (valid
  email vs malformed, member vs guest, the three shipping zones).
- **How:** list the classes the requirement implies — valid ones AND invalid ones (wrong type,
  wrong format, missing, out of set). One representative per class. Valid classes may share a
  case; each INVALID class gets its own case or its own row of a table-driven case (two invalid
  values in one try hide which one was rejected).
- **Pitfall:** inventing classes the requirement does not distinguish; a class with no stated
  behavior is a gap, not a guess.

## Boundary value analysis (`boundary-value-analysis`)
- **When:** an ordered range — a length, amount, count, date, time window, page size.
- **How:** for each boundary the requirement states, test ON it and just OUTSIDE it (two-value
  BVA); add just INSIDE when the boundary's direction is unclear (three-value BVA). For a range
  [min, max]: min−1, min, max, max+1 (and min+1, max−1). Dates: the last valid day and the first
  invalid one; time zones and month ends when the rule is about days.
- **Pitfall:** a boundary the requirement never states ("max 255?") — use
  `<heuristic — needs confirmation>` and flag it, never present it as the rule.

## Decision table (`decision-table`)
- **When:** outcomes depend on combinations of conditions (discount if member AND cart ≥ 100 AND
  not on sale).
- **How:** list the conditions and the actions; build the rules (columns) — all combinations for
  ≤ 3–4 binary conditions, otherwise collapse "don't care" entries. One case per rule, or one
  table-driven case listing the rules in Test Data with one expected outcome per rule.
- **Pitfall:** impossible combinations — mark them, do not test them.

## Cause–effect graphing (`cause-effect`)
- **When:** the same as decision tables but with logical dependencies between causes (A requires
  B, A excludes C). Draw causes → effects with AND/OR/NOT, then derive the table.

## State transition testing (`state-transition`)
- **When:** an entity or screen moves through states (order: created → paid → shipped →
  delivered; refunded from paid only; a session that expires).
- **How:** list states, events, guards and the resulting states. Cover every VALID transition at
  least once (0-switch coverage); add one case per INVALID event in a state where the requirement
  says it must be refused (refund a delivered order). Long-lived flows: a sequence that visits
  each state (1-switch for the risky pairs).
- **Pitfall:** testing only the happy path through the lifecycle.

## Classification tree (`classification-tree`)
- **When:** several input aspects, each with classes, and you want deliberate combinations
  (payment method × currency × amount class).
- **How:** a tree of classifications and their classes; combine leaves by a rule (each class at
  least once — minimal; pairwise — see below; all — only when small).

## Pairwise / combinatorial (`pairwise`)
- **When:** many independent parameters, too many combinations to test all (browsers × OS ×
  role × locale).
- **How:** cover every PAIR of values at least once (an orthogonal-array or all-pairs set — 3
  params × 3 values: 9 cases instead of 27). Add the specific combinations the requirement or
  history marks risky. List the combination per case in Test Data.
- **Pitfall:** dependent parameters (a feature off for a role) — remove impossible pairs first.

## Use case / scenario testing (`use-case`)
- **When:** a user goal with a main success flow and alternative or exception flows.
- **How:** one case for the main flow end to end; one per alternative and per exception the use
  case names; preconditions are the use case's preconditions.

## Sources
ISO/IEC/IEEE 29119-4:2021 *Test techniques* (technique names and coverage ideas); ISTQB Certified
Tester Foundation Level syllabus v4.0 (black-box techniques); Lee Copeland, *A Practitioner's
Guide to Software Test Design* (2004); Grochtmann & Grimm, the classification-tree method (1993).
