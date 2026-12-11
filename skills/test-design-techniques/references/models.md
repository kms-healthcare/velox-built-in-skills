# Test strategy models — framing the approach

Use a model to explain WHY the set looks the way it does (in the report), or when the user asks
for a test strategy rather than cases.

## Agile Testing Quadrants
Brian Marick's quadrants (developed by Lisa Crispin and Janet Gregory, *Agile Testing*):
- Q1 technology-facing, supporting the team — unit and component tests (automated);
- Q2 business-facing, supporting the team — functional tests, examples, story tests;
- Q3 business-facing, critiquing the product — exploratory, usability, UAT;
- Q4 technology-facing, critiquing the product — performance, security, load, "-ilities".
Manual test cases from a requirement are mostly Q2 (and Q3 charters); say which quadrants the set
leaves to others.

## The test pyramid
Many fast low-level tests, fewer service/API tests, few end-to-end UI tests (Mike Cohn,
*Succeeding with Agile*). When a case would be cheaper as an API or unit check, say so in
Remarks rather than dropping it.

## ACC — Attributes, Components, Capabilities
Google's model (Whittaker, Arbon, Carollo, *How Google Tests Software*): the product's
attributes (adjectives a user would use: "secure", "fast"), its components (nouns), and the
capabilities where they meet (verbs: "a user can refund a payment"). Each capability is a test
target; rate its risk. Useful to organize a large set by capability.

## BDD / specification by example (`scenario-based`)
Gojko Adzic's specification by example and Cucumber's Gherkin: concrete examples as
Given / When / Then. When a source already has scenarios, each scenario is one case: Given → the
Precondition, When → the Test Steps, Then → the Expected Result (still 1:1, and still the
9-section body — the scenario text goes in Mapping).

## Session-based test management
Jonathan and James Bach's SBTM: time-boxed exploratory sessions with a charter, notes, bugs and
issues, and a debrief. A Velox case set may carry charters (see `experience-based.md`) for what
cannot be scripted.

## Sources
Lisa Crispin & Janet Gregory, *Agile Testing* (2009); Mike Cohn, *Succeeding with Agile* (2009);
James Whittaker, Jason Arbon, Jeff Carollo, *How Google Tests Software* (2012); Gojko Adzic,
*Specification by Example* (2011); Jonathan Bach, "Session-Based Test Management" (2000).
