# Authoring style: API tests in the Test Project's own framework (skill api-tests)

## Contents
- Binding a test to its scenario
- Assertions (the minimum bar — the assertion review reports what falls below it)
- Credentials and the target
- Data the scenario creates — isolation and cleanup, as a FLAG the maintainers control
- Chaining within ONE scenario
- Role matrix
- Considerate of the shared target
- Configuration
- Capturing the exchange (set_capture_kit)
- Verify and heal

Your working directory IS the Test Project. Find, by READING it: the test framework and how its
API tests are written (an HTTP client, or a request fixture), how
existing tests read credentials and the base URL (env variables, a config module, a fixture), where
tests live (the runner config's test path, an existing tests directory, the build tool's test
source tree), and the command that runs them (package scripts, build files, the CI workflow, the
README). Ask the reviewer (ask_user) only what the project does not answer — never guess a command
or a location, and when the project offers more than one way to run its tests, ask which.
When the project does not say where API tests go (no README note, no tests folder, no runner test
path that points at one) or what command runs them (no script that is plainly the test run), ask the
reviewer with ask_user BEFORE writing the first file: a location you chose yourself is a guess.

## Binding a test to its scenario
- Every test carries its scenario id VERBATIM in its name (`S3: rejects an order without items`);
  a role-matrix row carries the id plus the role (`S7 [viewer]`). The verdict counts a scenario
  only through tests whose names carry its id and appear in files this session wrote or changed.
- The id is matched CHARACTER FOR CHARACTER, capital letter included: `S1` is not `s1`. A name
  that starts with the lower-case `s1_loginWorks` carries nothing, and the verdict reads it as no
  test at all. Where the language forbids the id as a bare identifier (a Java or Kotlin method
  name), still write it as the capital: `S1_loginWorks`, `S12_refreshWithGarbageToken`. Check the
  names you are about to map against the ids before you call run_api_tests.
- Give each scenario an `explain` in run_api_tests: a few words on what its tests check ("wrong password and unknown email both get the same 401"). The reviewer reads it above the scenario's code in Coverage; it is a note, never a verdict.
- Give parameterized rows plain labels and map each scenario using the test name as printed in
  the report.
- Write new test logic for each approved scenario. Adding an id or a comment to an existing test
  does not count. Use complete test bodies with assertions for the scenario.
- Generate code only for APPROVED scenarios, with the reviewer's edits (expected status, assertion
  text, drift choice) exactly as approved.

## Assertions (the minimum bar — the assertion review reports what falls below it)
- Always the response status.
- Where the documentation declares a body schema for that status: the body's shape — with a schema
  validator the project ALREADY has, or by asserting the documented required fields and their
  types directly. Adding a dependency needs the reviewer's yes first.
- At least one VALUE from an acceptance criterion, the request, or the data the scenario created.
- An assertion that passes on either of two outcomes (`"error" in body or "message" in body`) or
  only on truthiness proves little: assert each documented field, and the value that tells this
  failure from another (the error code, the field a validation names).
- A role row that expects 200 asserts the changed value too, not the status alone.
- A drift note means the reviewer chose: "documented" → assert the documented expectation;
  "live" → assert the live behaviour. Never assert what the API happened to return otherwise.

## Credentials and the target
- Read credentials and the base URL exactly the way the project's existing tests do. Never write a
  credential value, never write a `${NAME}` reference into a file (nothing substitutes it there),
  never assign a base URL or write an absolute URL to another host — the engine refuses all of these.
- If the project has no credential wiring to reuse, STOP and ask the reviewer; do not invent one.
- Credentials: sign in the way the project's own tests already do (its env variables, a config
  module, a sign-in helper). When the project has NO such convention — no credential variable, no
  helper — do not write sign-in code and do not invent variable names (`config('EMAIL')`,
  `ORDERS_TOKEN`): stop, and ask the reviewer with ask_user how the project reads credentials,
  BEFORE the scenario's file is written or run.
- A role the wiring ALREADY has an entry for (an accounts module or fixture with that role, a helper
  that signs in as it): use that entry — import it, never copy a value out of it — and do NOT call
  confirm_role_variables or propose variable names for it; the reviewer sets nothing. List such a
  module's role keys without values before deciding a role has no entry.
- In a chat the Vault holds keys, not roles: the roles are the groups of keys you named with
  `set_api_roles`, and confirm_role_variables works on those. A credential the wiring has no entry
  for is read through a variable named after its Vault key (`vault_keys`), and the reviewer is told
  that name in the scenario review. If the reviewer later chooses to leave that role out, present the WHOLE
  revised scenario set again, omitting its row from every affected role matrix, and wait for a
  replacement approval before changing code; that approval removes the role's variable requirement.
  Do not keep the row while only changing its title or description, and never silently delete a row
  from an already approved role matrix. A role whose sign-in needs a second factor: look for the project's own way of
  producing the code; ask the reviewer when there is none. Never write a seed or a code.
- A file read can contain `${NAME}` or `«redacted»` where the tool hid an existing credential.
  Keep that token unchanged in both oldText and newText of an edit; the tool resolves it only for
  the exact replacement and preserves the value on disk. Never overwrite the whole file from its
  redacted view.

## Data the scenario creates — isolation and cleanup, as a FLAG the maintainers control
- A scenario that creates or changes data works on data it creates itself, with a per-run unique
  identifier (a timestamp + random suffix, in the framework's usual way), so a second run never
  collides with the first.
- It removes what it created through the API, by the EXACT identifier it created — never by a
  filter, a prefix, or a listing followed by deletes — and it does so even when its own assertion
  fails: put the cleanup where the framework guarantees it runs (an afterEach/teardown fixture, a
  try/finally, a yield fixture), not after the assertions. A delete written as the last line of the
  test body, after the expectations on the created record, does NOT run when one of them fails.
- Express the cleanup as a configurable flag or constant in the generated code (e.g.
  `CLEANUP_CREATED_DATA = process.env.API_TESTS_CLEANUP !== 'false'`, a fixture option), never as an
  unconditional guarantee. When an operation has NO feasible cleanup path (no delete/reset endpoint,
  or it needs a credential the Vault lacks), name that gap to the reviewer for the scenario.
- Cleanup tolerates "already gone" (a 404 on the delete is fine).
- Never write a calendar date or time as a literal (`"2026-12-01T09:00:00Z"`): it passes today and
  fails the day it is behind us. Build any date a scenario needs from the clock (now plus an
  offset), and give two scenarios of one run different slots when the API refuses an overlap.

## Chaining within ONE scenario
- A later call may reuse a SIMPLE value an earlier call of the SAME scenario returned (a created
  id, a status, a count) — captured as one value each, never multi-step program logic between calls.
- When a captured value comes back empty, fail the scenario with a message naming the missing value
  BEFORE the next call is sent. This includes a value read off a create response (`res.body.id`):
  a create that answers 2xx with no id must fail with "<scenario>: the create returned no id" — in
  the helper that creates the record, so no caller can pass `undefined` into a later path. A value captured in one scenario is never used by another.

## Role matrix
- An approved role-matrix set is ONE test parameterized over the roster's roles, with the
  framework's own idiom (parameterized tests where available) — never a
  hand-written function per role.
- Each row works on its OWN record, created by the default-flagged account, which also removes it
  afterwards (tolerating that a role allowed to delete already did). The role under test performs
  only the call being checked. A roster account with no credential is a row that sends none.

## Considerate of the shared target
- Run scenarios one after another unless the project already runs its tests in parallel.
- Wait for an asynchronous result by polling with a bounded timeout — never a fixed sleep.
- Send no more requests than the scenario needs; never loop requests to probe limits.
- Authorization scenarios check the DOCUMENTED access rules only: no, invalid or expired credential
  rejected as documented; each role's documented status; ownership where the ticket or the
  documentation describes it. No attack payloads, no brute force, no internal-network probes.

## Configuration
Do not change the runner or build configuration, the package manifest's scripts or dependencies,
a fixture shared with other tests, or a CI workflow without the reviewer's yes — the verdict tool
refuses the next run until they confirm, and nothing that hides a failure (pass with no tests,
retries, bail, skip lists, a narrower include) is ever acceptable.

## Capturing the exchange (set_capture_kit)
The reviewer's inspector shows each scenario's request and response. They come from capture code YOU
write once for this Test Project's own HTTP client and runner and hand to `set_capture_kit`;
run_api_tests adds the files to the project for each run and removes them after, so they are never
part of your changes, never delivered, and never part of the verdict. EVERY run is captured:
run_api_tests refuses to run until a kit is set, so write it right after Authoring, before the
first run, and list it as a step in your plan. The capture is part of the proof: a run in which a
scenario ran with no captured request and response is NOT accepted as a result (an environment
failure, "capture-incomplete", naming the scenarios and why) even when every test passed. Fix the kit
and run again; never edit a test to make it reachable.
- Nothing in the project may name a kit file: the kit is removed after every run, so an import or a call
  to it left in the client or a test stops the project compiling. A run in which a project file still
  names the kit is refused ("capture-leak", naming the files).
- NEW FILES ONLY, never an edit: each opens with a comment line containing VELOX-CAPTURE-GENERATED, in
  a path that does not exist yet and is not runner or build configuration (a listener or a plugin
  is switched on through `env` instead). Never change a test to reach a client; one that offers no
  hook point at all is a question for the reviewer (ask_user), not something to skip.
- Observe only: never throw, never change a request, a response, a retry or a timing, and read a
  body in a way that leaves it readable to the test (a stream the test still needs must not be
  consumed). The app masks secrets, but you never invent or log one yourself.
- Output: append ONE JSON object per line to the file named by the environment variable
  VELOX_CAPTURE_FILE (do nothing when it is unset): `{"t":{"name":…,"full":…}|null,"method","url",
  "reqHeaders":{lower-case names},"reqBody":string|null,"status","statusText","resHeaders","resBody":
  string,"ms","bytes"}`. `t.name` is the test's own name EXACTLY as the runner's report spells it
  and `t.full` its suite and name. Read both at request time from the runner's test context in the
  same thread or async context as the request. Tests can overlap, so timing alone cannot identify a
  test. A line with `t: null` is dropped.
- Inspect the project's manifest, existing tests and setup to identify its runner and HTTP client.
  Use the installed versions' supported extension points to observe requests and responses and get
  the active test name. If the project has no suitable hook, ask the reviewer.
- `env` switches on the kit using the activation options supported by `set_capture_kit`.
  Paths are resolved from the session folder. When a path matches the end of a kit file path, the
  engine resolves it to that file.
  set_capture_kit's answer says what the run will set — read it.
- Verify that the kit loads in the process that runs the tests. Keep the runner's configuration,
  worker settings and test code as they are.
- When a run says "capture-incomplete", read what it says before rewriting anything: the hook is not loaded
  (a refused or wrong `env` path, an environment failure naming the file), or it is loaded and sees no
  test name or no request. Change ONE thing per attempt and run run_api_tests again — never rebuild
  the kit by hand with bash, and never clear it. After two attempts that do not fix it, stop and ask
  the reviewer with ask_user; the verdict you already have stands.

## Verify and heal
- Verify ONLY with run_api_tests: it is the one tool that gives a verdict, and a verification that did
  not go through it is no verification. Its environment failures are not test failures: do not edit code
  for them — fix the cause with the reviewer, or stop.
- When several scenarios read "not run" or skipped, read the failure the result names FIRST: a
  setup, `@BeforeClass` or fixture that failed skips everything after it, and its message (a missing
  library, a refused sign-in) is the cause — do not guess at credentials or the environment.
- A scenario that reads "not run — no test carrying this scenario id was mapped to it" has NO
  verdict, whatever the runner's own totals say: the engine did not count those tests. The run
  failed, and so did your naming. Rename the tests to carry the id exactly, then call
  run_api_tests again. Never report passed or failed counts taken from the runner's totals or from
  the "Not counted" list: only the scenario statuses the tool returns are results.
- Heal a failing scenario by fixing the code. Never change an expectation that traces to an
  acceptance criterion or the documentation to match what the API returned: ask the reviewer
  whether the test or the API is wrong. An agent-suggested assertion you change is declared in
  run_api_tests's `assertionChanges`, with the prior expectation, the new one and why.
