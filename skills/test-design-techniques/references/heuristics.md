# Heuristics: coverage sweeps, oracles and the edge-value bank

## Contents
- SFDIPOT — HTSM product factors (`sfdipot`)
- POISED — for an API (`poised`)
- I SLICED UP FUN — for mobile (`i-sliced-up-fun`)
- CRUD and data lifecycle
- Oracles — how the tester knows (FEW HICCUPPS)
- Accessibility (when the requirement names it, or a UI change is broad)
- Security probes (in any input a user controls)
- Edge-value bank (negative and boundary Test Data)
- Sources

## SFDIPOT — HTSM product factors (`sfdipot`)
James Bach's Heuristic Test Strategy Model (Satisfice). After the
per-criterion techniques, pass each criterion through the seven factors and add only cases the
requirement genuinely implies:
- **Structure** — what it is made of (screens, components, files).
- **Function** — what it does (behaviors, calculations, rules).
- **Data** — what it processes (inputs, outputs, state, defaults, boundaries).
- **Interfaces** — how it connects (other features, APIs, import/export).
- **Platform** — what it depends on (browser, OS, device, integrations).
- **Operations** — how it is used (real workflows, sequences, roles and permissions).
- **Time** — timing and order (concurrency, expiry, sequence, timeouts, dates).

HTSM's **quality criteria** frame non-functional cases when the requirement names them:
capability, reliability, usability, charisma, security, scalability, compatibility, performance,
installability, development (supportability, testability, maintainability, portability).

## POISED — for an API (`poised`)
The cross-cutting sweep for an API, used instead of SFDIPOT. Six axes; add only real gaps, never
padding. An axis with no requirement behind it is skipped, and the skip is said.
- **Parameters** — valid combinations; invalid or missing values; required vs optional;
  type and format validation; boundaries (min, max, min−1, max+1, empty, null).
- **Output** — HTTP status codes (2xx/4xx/5xx); response-body schema completeness; content
  type; pagination edges (first, last, empty, beyond the last); an optional field absent vs null.
- **Interoperability** — integration with downstream services; protocol and standards
  compliance (JSON shape, HTTP conventions); API-version compatibility.
- **Security** — missing token → 401; expired or invalid token → 401; insufficient permission
  → 403; IDOR (change an id in the path to reach another user's or tenant's resource);
  injection in string parameters; PII or token leakage in bodies or errors.
- **Error** — the right error status for known bad inputs; the error-body structure (field,
  message, code); a malformed or unparseable body; timeout and rate-limit behaviour; no stack
  traces or schema names leaked.
- **Data** — write then read; delete then get → 404; transactional integrity across calls;
  concurrent writes (one succeeds, one 409); a large payload.

**Seed list** — classic API heuristics a requirement rarely states. Walk each against the
endpoint; one that plausibly applies is a SUGGESTED case (it needs confirmation):
- an oversized input (a very long password or body field);
- IDOR (another user's id in the path);
- injection probes in string parameters;
- an unexpected field in the body, which should be rejected;
- the wrong HTTP method → 405 (not 404 or 500);
- an unsupported request Content-Type → 415 (form data or XML sent to a JSON endpoint);
- a whitespace-only string where empty is rejected (is "   " empty, or a value?);
- non-ASCII input in identifier-like strings (accents, CJK, emoji);
- the case sensitivity of a comparison the requirement never specifies (email, code, slug).

## I SLICED UP FUN — for mobile (`i-sliced-up-fun`)
Jonathan Kohl's mobile mnemonic: Inputs, Store, Location, Interruptions, Communication, Ergonomics,
Data, Usability, Platforms, Function, User scenarios, Network — a second sweep AFTER the standard
one, walked in this order, every category decided (a case, a charter, or N/A with a reason):
- **Inputs** — keyboard and keypad, touch gestures, multi-finger, orientation while interacting.
- **Store** — app-store submission needs: permission-rationale copy, metadata, accessibility.
- **Location** — geo accuracy and errors, movement while in use, locale and language correctness.
- **Interruptions** — calls and texts, OS notifications, alarms, multitasking, low-memory kills.
- **Communication** — audio or video calls interacting with the app mid-flow.
- **Ergonomics** — small-screen readability, one-handed reach, too many steps or too much typing.
- **Data** — input types (special characters, locales), media, file size and type, scheduled refresh.
- **Usability** — confusing or slow actions, misleading instructions, mislabeled controls, setup and upgrade.
- **Platforms** — specific device and OS versions, OS updates breaking behaviour, vendor quirks.
- **Function** — a mobile-first functional tour: every screen and control reachable and per spec.
- **User scenarios** — realistic personas under real conditions (busy, distracted, multitasking).
- **Network** — wifi, cellular, dead spots, handoff, timeout and latency, offline ↔ online.

A deterministic, regression-critical category (rotation keeps state, a force-kill and relaunch,
a permission denied) suits a scripted case. A high-variability one (real user scenarios,
network combinations, interruption timing) suits an exploratory charter
(`references/experience-based.md`).

## CRUD and data lifecycle
For any entity a feature changes: Create (valid, duplicate, missing required), Read (as owner,
as another role, after change), Update (each field, concurrent update, no-op), Delete (then read
→ gone, then the things that referenced it). Name the entity in Feature.

## Oracles — how the tester knows (FEW HICCUPPS)
Michael Bolton's consistency heuristics: the result should be consistent with the product's
History, Image, Comparable products, Claims (the requirement), User expectations, the Product
itself, its Purpose, Statutes and standards — and Familiar problems should be absent. The
Expected Result cites the strongest one — the requirement's own claim when it exists.

## Accessibility (when the requirement names it, or a UI change is broad)
WCAG 2.2's principles — perceivable, operable, understandable, robust: keyboard-only use of the
new controls, focus order and visibility, labels read by a screen reader, contrast, error
messages announced. Cite the success criterion (e.g. 2.1.1 Keyboard).

## Security probes (in any input a user controls)
From OWASP's testing guide and ASVS: input treated as text not code (quotes and SQL fragments,
`<script>`, template braces `{{…}}`), access to another user's object by changing an id (IDOR),
a missing/expired session, a role without permission, sensitive data not echoed in errors or
URLs. A probe's expected result is "treated as text / refused", not "no crash".

## Edge-value bank (negative and boundary Test Data)
Draw from these families instead of improvising; a value the requirement does not state stays a
placeholder with a Remarks flag:
- **Emptiness** — empty string, whitespace only (spaces, tabs), null/unset where allowed.
- **Length** — exactly max, max+1, one very long value (thousands of characters), one character.
- **Numbers** — 0, −1, min−1, max+1, a decimal where an integer is expected, leading zeros.
- **Encoding** — accents, CJK, emoji, right-to-left text, zero-width characters, mixed scripts.
- **Format probes** — a malformed email/URL/date, an impossible date (31/02), ISO vs locale.
- **Injection probes** — `'; DROP …`, `<script>…</script>`, `{{…}}` — expected: treated as text.
- **Case and whitespace** — another casing of an identifier the requirement never calls
  case-insensitive; leading/trailing spaces around a valid value.

## Sources
James Bach, *Heuristic Test Strategy Model* v6.3 (Satisfice); Jonathan Kohl, *Tap Into Mobile
Application Testing* (2013); Michael Bolton, "FEW HICCUPPS" (DevelopSense); W3C WCAG 2.2; OWASP
Web Security Testing Guide v4.2 and ASVS 4.0.
