---
name: bug-report
description: Write a reproducible bug report — title, environment, steps, expected vs actual, evidence, severity and priority — from what the member describes or what this session observed. Use when asked to report, file, log or write up a bug or defect.
---

# Writing a bug report

A bug report is read COLD by the person who will fix it, often days later. Everything they need to
reproduce the problem must be in it; nothing in it may be a guess presented as a fact.

## The fields, in this order

1. **Title** — what is wrong, where, under which condition.
   Good: "Checkout total ignores a 10% coupon on orders over $100". Bad: "Checkout broken".
2. **Environment** — app or build version, environment (dev / staging / UAT / production),
   platform, browser or device, the account's role. Only what you know: never invent a version.
3. **Preconditions** — the data or state needed before step 1 (a cart with two items, a user with
   the Admin role).
4. **Steps to reproduce** — numbered, one action per step, with the concrete values used.
5. **Expected result** — what should happen, citing its source (the requirement, the test case id,
   the acceptance criterion) when there is one.
6. **Actual result** — what happened, with any error text quoted exactly.
7. **Evidence** — screenshots, logs, request or trace ids, the failing test case id.
8. **Reproducibility** — always, intermittent (n of m attempts), or seen once.
9. **Severity and priority** — severity is the impact (Critical: data loss, security or no
   workaround · Major: a feature unusable, a workaround exists · Minor: a feature partly wrong ·
   Trivial: cosmetic). Priority is how soon it must be fixed; leave it to the team unless asked.

## Rules

- Reproduce before you write. If you could not reproduce it, say so in the report.
- One bug per report. Two symptoms with one cause: one report that names both.
- A missing field is written "unknown", or asked for — never filled in with a plausible value.
- A suspected cause goes under **Notes**, labelled as a guess, never in the actual result.
- Write in the member's language.
- When a tracker is connected (Jira, Azure DevOps, GitHub…), offer to file the report there, show
  it first, and file it only after the member says yes.
