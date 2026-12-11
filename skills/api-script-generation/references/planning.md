# Planning methodology: what to propose per operation (skill api-planning)

## Contents
- 1. One happy path per behaviour
- 2. Negatives, from the criteria AND from the documented constraints
- 3. Boundaries, from the documented schema
- 4. Cross-cutting sweep — a real gap only, never padding
- 5. What is never proposed here
- 6. Agent-suggested scenarios
- 7. Write each scenario so a person can run it by hand
- 8. Before you present

The inventory gives you each operation's parameters, constraints and documented responses; the
tickets give you the acceptance criteria. Plan from both — coverage is driven by the requirement and
the documentation, never by a count to reach. There is no floor to pad toward.

## 1. One happy path per behaviour
Count logical behaviours, not bullets: a nested sub-bullet belongs to its parent criterion, and
several required fields that all answer "is required" are ONE behaviour. Every behaviour gets at
least one happy-path scenario that asserts the specific outcome the criterion promises (a status, a
body value, a state change) — not "returns success". Two criteria may share a scenario only when
they describe the same call with the same response shape; say so in the title. When a criterion
implies several distinct happy paths (different roles, content types, response shapes), plan one each.

## 2. Negatives, from the criteria AND from the documented constraints
For every operation walk what the documentation declares, and plan the ones a ticket or the
documentation makes testable:
- a missing required field / parameter
- a wrong type or format (a string for a number, a malformed date or email)
- an enum value outside the documented list
- a business rule across fields (an end before its start)
- a resource that does not exist (404 on an id nobody created)
- no, invalid or expired credential (the Auth kind)
Same-pattern negatives on one operation (one scenario per missing required field, all answering the
same documented 4xx) go in ONE scenario that lists each variant — field, bad value, expected status
— in its assertions, rather than one scenario each. Split a variant out only when its action,
precondition or expected status is genuinely different.
Expected status and message come from the criterion or the documentation. When neither states one,
leave the exact status out of the assertion text ("a documented 4xx", or for a suggested scenario "a
client error, exact status to confirm") and say so — never invent or guess a status code or an
error string.

## 3. Boundaries, from the documented schema
For a numeric range, a length cap, an array size or an enum the DOCUMENTATION or a criterion states:
the minimum, the maximum, one below the minimum, one above the maximum (and empty / null where the
type allows it). One scenario per parameter's boundaries; different parameters stay separate. These
are kind "negative" when they are rejected and "happy" when they are accepted. A bound nobody
documented is not proposed.

## 4. Cross-cutting sweep — a real gap only, never padding
After 1-3, look once across these and add a scenario only where the operation actually raises it:
- Output: the error response's body structure as documented (field, message, code); an empty result
  (200 with an empty array, or 404 — whichever is documented); pagination's first page, last page and
  a page beyond the last.
- Data: write-then-read (the value the create returned is what a GET returns); delete-then-get (404).
  Both are ONE scenario with chained steps (a created id used by the later call) and cleanup.
- Interoperability: a documented `Accept` / content type the operation does not offer; a documented
  API version in the path.
A concern the operation does not raise is skipped — name the skipped ones in your Planning summary.

## 5. What is never proposed here
These break the spec's rules for generated code against a shared target, so they are not a
"suggested" tier either: injection or script strings, oversized bodies, other tenants' ids guessed
by changing a path value (ownership is checked only where a ticket or the documentation describes
it, as an auth scenario), concurrent writes, rate-limit or load loops, mass-assignment probes.

## 6. Agent-suggested scenarios
A scenario no criterion and no documentation line states — a malformed-but-benign value, a
whitespace-only required string, explicit `null` for an optional field, a non-ASCII value in a name
field, a wrong HTTP method answering 405 — is allowed when it is plausible for THIS operation's actual
fields. Mark it `source: "agent"` and say in its title or assertion that the expectation needs the
reviewer's confirmation (the status rule in 2 applies); the reviewer's include / exclude is the gate.
Do not propose one for a field the operation does not have.

## 7. Write each scenario so a person can run it by hand
A scenario is saved to the team's test tool as a manual test case, and a tester who never saw this
session will read it. These fields become that case, so fill them in full:
- `title`: the behaviour and its outcome in one line, with the status where it is the point
  ("Delete task returns 204, then a GET returns 404"). Never just an operation name.
- `steps[].call`: ONE action per step, as a full sentence a person can follow: the method and path,
  who calls it (which role or account), and what is sent ("Send POST /api/v1/auth/login with the
  registered email and a valid password"). Never a bare word like "login", "create", "GET" or "DELETE".
  Separate calls are separate steps — do not fold "DELETE, then GET" into one step.
- `steps[].note`: the concrete values for that step (the field, the bad value, the id used, the
  header), or what the step takes from an earlier one ("use the id captured in step 1"). Add it
  whenever the call alone does not say what to send.
- `setup` (becomes the case's Precondition): say it whenever the scenario needs one — the account or
  role that must exist and the Vault key it signs in with (by name), data that must already be
  there, the base URL and base path. A scenario that signs in as a role names that role here. Do not leave it empty on a
  scenario that obviously needs a signed-in user or existing data.
- `assertions`: each one names what is checked and the expected value — the status AND the body field,
  header or state change the criterion or documentation promises ("response contains accessToken and
  refreshToken", "GET returns 404 NOT_FOUND"). Write one assertion per observable outcome, not one
  clause that mixes several. They are shown to the tester as the expected result.
- Every scenario has at least one step, and every step is a real call — never an empty step.
- Do not put process notes into steps or setup ("each run creates its own data"): cleanup belongs in
  `cleanup` / `cleanupGap`.

## 8. Before you present
Print one reasoning block in chat, then call present_api_scenarios:
  LOGICAL_BEHAVIOURS = n   (after the normalisation in 1)
  HAPPY = n   NEGATIVE = n   BOUNDARY = n   CROSS_CUTTING = n   AUTH = n   SUGGESTED = n
  Skipped (reason): …
You have under-covered when a behaviour has no happy path, or an operation's documented constraint
that a ticket makes testable has no negative. Return and add the real scenario — never a synthetic one
to raise a number. A criterion with nothing testable in it is an honest gap: it goes in `unmapped`
with the reason, not into an invented scenario. When the reviewer asked for fewer, plan fewer.
