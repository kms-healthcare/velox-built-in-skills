---
name: test-design-techniques
description: The test design technique library Velox's QA workflows share. It covers specification-based techniques (equivalence partitioning, boundary values, decision tables, cause-effect, state transitions, classification trees, pairwise, use cases), experience-based ones (error guessing, checklists, exploratory charters, attacks), the cross-cutting sweeps (HTSM/SFDIPOT, POISED for APIs, I SLICED UP FUN for mobile), risk-based prioritization, strategy models and the edge-value bank, with how to choose per requirement. Use when designing test cases or a test strategy, or when a workflow skill (test-generation, test execution) says to.
---

# Test design techniques — choose per criterion, name what you chose

A technique is chosen for what a criterion LOOKS like, not by habit. For each normalized
criterion, read its shape, pick the technique(s) from the table, and record the choice (the
test case file's `techniques` and each case's `technique`). Use the technique's id (left column)
as written.

| The criterion has… | Technique (id) | Reference |
| --- | --- | --- |
| an input with valid and invalid classes (types, formats, categories) | `equivalence-partitioning` | `references/specification-based.md` |
| a number, length, date, count or limit | `boundary-value-analysis` | `references/specification-based.md` |
| several conditions that combine into different outcomes (business rules, eligibility) | `decision-table` | `references/specification-based.md` |
| a status or lifecycle (draft → submitted → approved, a session timing out) | `state-transition` | `references/specification-based.md` |
| many independent parameters (browsers × roles × settings) | `pairwise` | `references/specification-based.md` |
| a hierarchy of input aspects to combine deliberately | `classification-tree` | `references/specification-based.md` |
| a user goal with a main flow and alternatives | `use-case` | `references/specification-based.md` |
| Given/When/Then scenarios already written | `scenario-based` (keep each scenario a case) | `references/models.md` |
| conditions with causes that combine into effects, too many for a flat table | `cause-effect` | `references/specification-based.md` |
| vague or risky areas the spec under-describes | `error-guessing`, `checklist-based` | `references/experience-based.md` |
| high variability, best explored in a time-box (personas, combinations, timing) | `exploratory` (a charter) | `references/experience-based.md` |
| a known failure mode to provoke on purpose (bad input, interrupted flows, resource limits) | `attack-based` | `references/experience-based.md` |
| anything — the cross-cutting sweep after the above | `sfdipot` (HTSM), `poised` (an API, instead of SFDIPOT), `i-sliced-up-fun` (mobile, in addition) | `references/heuristics.md` |

These ids are the whole list: name a technique only by one of them, in the case file's
`techniques` and each case's `technique`.

**Then prioritize** (not a technique; it never decides whether a criterion is covered): order the
cases by risk, likelihood × impact, and set each case's priority from it —
`references/risk-based.md`.

Rules that hold whichever you choose:
- A technique decides WHICH cases exist; the requirement decides what is expected. A value the
  requirement does not state stays a placeholder and a gap, whatever the technique suggests.
- Prefer one table-driven case over many same-pattern ones (equivalence classes, boundary
  triplets, decision-table rules listed in Test Data).
- Name the oracle — how a tester KNOWS the result is right (the requirement's own words, a
  consistency heuristic from `references/heuristics.md`).

## References (read with read_skill_file, skillId `test-design-techniques`)

- `references/specification-based.md` — EP, BVA, decision tables, cause–effect, state
  transitions, classification trees, pairwise/combinatorial, use cases.
- `references/experience-based.md` — error guessing, checklists, exploratory charters, attacks.
- `references/heuristics.md` — HTSM product factors (SFDIPOT) and quality criteria, POISED for
  APIs, I SLICED UP FUN for mobile, FEW HICCUPPS oracles, CRUD, accessibility, security probes,
  and the edge-value bank.
- `references/risk-based.md` — prioritization, not a technique: likelihood × impact, product risk lists, a case's priority.
- `references/models.md` — strategy models to frame a test approach: Agile Testing Quadrants,
  the test pyramid, Google's ACC, BDD / specification by example, session-based testing.

Sources are named in each file, cited — not licensed or reproduced. The descriptions are Velox's own
summaries of published, widely taught methods (ISO/IEC/IEEE 29119-4 names the specification- and experience-based
techniques; ISTQB's Foundation syllabus teaches them); no standard's text is reproduced.
