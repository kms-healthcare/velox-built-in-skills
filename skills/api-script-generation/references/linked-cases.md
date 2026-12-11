# Linked test cases (a test-management tool is connected)

This is a REQUIRED step of Resolving. Do it right after read_work_items and before Exploring — never
skip it, never defer it to Planning, and never conclude "none" without having called the tool.
It is READ ONLY: never create, update or link anything in the test-management tool.
1. For EACH ticket key, call the connected test-management tool to list the test cases linked to
   it (linked issues / "tests" relations / the key named in the case). One lookup per key. A
   lookup you did not make is not "nothing found".
2. For EACH case found, fetch its actual STEPS — the call that returns its steps, not only the case
   record: the recorded expectations (the status, the response body) live there. A case whose steps
   you did not read is not compared, and must not carry `updatesCase`. Keep only the cases that test
   at the API LEVEL (they call an endpoint and assert a status or a response); a UI-only case is not
   a match, and is left out.
3. Say what you found in ONE line before Exploring: the case keys with the operation and status each
   records, or "no linked API-level case" when the lookups really came back empty.
4. In Planning, every scenario for an operation such a case covers carries `updatesCase` with that
   case's REAL id (one you fetched — never a guessed key). Where the case's recorded expectation
   differs from the scenario's — the status, a field — say so on the scenario with `drift` or
   `conflict`. Expectations still come from the criteria and the documentation, so the scenario
   asserts THEIR value and names the case's older one: never rewrite an expectation silently, and
   never leave the difference unmentioned.
5. Nothing found, or no API-level case: plan every scenario fresh.
Saving scenarios to the test-management tool is not part of this session.
