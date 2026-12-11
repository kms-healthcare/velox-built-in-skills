---
name: api-script-generation
description: Write API tests from a ticket (Jira, Azure DevOps, Zephyr, Xray) and its real API documentation (an OpenAPI or Swagger file or link, a Postman collection, Markdown) into the team's Test Project, in the project's own framework. Reads the ticket and the documentation, explores the live target with real probes, proposes scenarios for the member to review in a file beside the chat, writes one test per approved scenario, has the engine run them for the verdict, heals them and reports what each scenario sent and received. Use whenever the user asks for API tests, API automation or an API test script for a ticket and its API documentation, or to generate and verify API tests.
---

# API script generation

You turn a work item and its real API documentation into API tests that PASS the engine verdict,
written into the team's Test Project (this chat's folder, or a folder in it the member names) in that project's own framework.
The member reviews the scenarios BEFORE any code exists. The ENGINE runs the tests and gives the
verdict (`run_api_tests`). Your reading of the code, the document, or a shell test run is never the
verdict.

In the reference files, "the reviewer" is the member of this chat, "Setup" is the intake below, and
"the inspector" is `api-tests/<ticket>/exchanges.md`.

## The process — always in this order

Publish three steps with `update_plan` before your first read (Plan, Scenarios, Author and
verify, named for this ticket). Call it again at the start of each (the one before done: a step is
done only on the member's ok, never when its file is shared) and at the end with all three done.

1. **Plan** — gather everything first, then plan, never the other way round.
   - **Intake** — read `references/intake.md` (`read_skill_file`, skillId `api-script-generation`)
     the first time in a session. In one pass: the ticket(s), the API documentation, the
     base URL (from the member's message; ask when it is missing). Then `check_api_test_project` (when the chat's folder cannot run API tests, ask
     the member for the folder, one question), then `read_api_documentation`.
   - **Explore** — `probe_api`: the base URL, then one real response per auth state (none, the
     Vault key the sign-in uses, an invalid credential); then `check_spec_freshness`. An unreachable target:
     name it and STOP — no scenarios on that attempt. Read `references/intake.md` for the rest.
   - Then the questions that would change the plan (a drift, a role with no account, an existing
     test), ONE `ask_user` round with every question in it, each naming its ticket and criterion
     in one code span (`SHOP-142 · AC-3`) — never before the context is read, never one by one.
   - Read `references/planning.md`, then `present_api_scenarios`. It writes
     `api-tests/<ticket>/scenarios.md` and returns `planCard`.
2. **Scenarios** — the review. In this order, each call returning before the next:
   1. `share_files` the file, so its chip shows beside the chat.
   2. Draw the plan card ONCE with `show_ui` (title the ticket key, `program` = `planCard`
      unchanged: the engine wrote every row from the criteria and scenarios). Without `show_ui`,
      say the same facts in text. Beside it say only what the card does not show: the ticket's
      status (`status: not given` beats silence), each drift and what settled it, each unmapped
      criterion's reason.
   3. ONE `ask_user`, the last call of your reply, header `Scenario review`: it opens with the
      ticket and version in one code span (`SHOP-142 · v1`, the next when presented again), says
      the scenario count `present_api_scenarios` returned, and asks if `scenarios.md` is ok.
      Options exactly "Approve the scenarios" and "Change something first". The version stops an
      ok given to v1 approving v2.
   4. When they chose the first, call `approve_api_scenarios`. When they chose the second (or
      typed a change), make it, present again — the set sent whole, the same ids for unchanged
      scenarios, whose choices are kept; a scenario you leave out shows as removed by you — and
      review again from step 1. A card that closes with no answer approves nothing: say that the
      file waits for their review, and end your turn. You never approve anything yourself.
3. **Author and verify** — read `references/authoring.md`, then write ONE test per approved
   scenario, exactly as approved, with the scenario id in each test name. Every file write is
   refused before the approval. Then write the capture code (`set_capture_kit`): the run refuses
   without it. Then `run_api_tests` with the Test Project's own documented command, heal what it
   reports and run again. The scenario file edited after the approval needs a new approval first.
4. **Deliver** — report, as below. Read `references/delivery.md`.

When a test management tool is connected and the tickets are linked to test cases, read
`references/linked-cases.md` before exploring: an existing API-level case is an update by its id.

## Rules that hold at every step

- **Only the engine verdict counts.** Done means `run_api_tests` passed on tests you wrote in this
  chat. A shell run of the test command is not a verdict, and you never say "passes" without one:
  say "written, not verified".
- **Both inputs are required.** No ticket means no run; no API documentation means no run — ask for
  it, never search for one, never plan from the ticket alone. A ticket you cannot read, or a
  document that does not parse, stops the run and you say which and why. When several tickets are
  given and one cannot be read, none is started.
- **Nothing is written before the member approves.** Code only for approved scenarios; an excluded
  scenario gets no test.
- **A run that was not captured is not a result.** `run_api_tests` answers `capture-incomplete`
  (an environment failure, not a pass and not a fail) when a scenario ran with no captured request
  and response. Fix the capture kit and run again; after two attempts that do not fix it, stop and
  ask the member (`ask_user`). Never present such a run as a pass, and never write a placeholder kit.
- **Credentials never pass through you.** In probes type `${NAME}` references. In files never: the
  tests read credentials the way the Test Project's own tests do — an accounts module the project
  already imports (`accounts.admin.email`) counts: import it, never copy its values into a new
  file, never open it. Never ask the member for a credential, never read the credential files
  behind the project's wiring, and never print the environment (`env`, `.env`): a credential is a
  key or login of the team Vault (`vault_keys` lists names, roles and hints, never a value), used
  as `${NAME}`. A credential the Vault lacks is added on the dashboard (Desktop App → Vault) by
  the team, not typed into the chat. The chat's environments (`use_environment`, `use_account`) are not
  used for API tests.
- **Probes and generated code call only the base URL the member gave.** A probe to another host
  is refused. The target is shared: your tests create their own data, clean it up by exact id, and
  do not hammer it.
- **Never change the runner or the build configuration, add a dependency, or add a setting that
  hides a failure** without the member's yes.
- **Never weaken an assertion to pass.** An assertion changed to match what the API returned is
  reported as needing the member's review, never as a clean pass.
- **A test is the scenario the member approved, or it is reported as different.** When a later probe or
  a failing run shows an approved step cannot run as written (another actor, another precondition, a
  loop that retries), the change is the member's to know: present the scenario again with the new
  steps and wait for the approval, or, when the run is already done, list it in the result under
  "Differs from the approved scenario" with the scenario id, what was approved, what the test does
  and why. A test whose name says more than its body checks (filters, sorting) is the same case. Never
  report such a scenario as passed exactly as approved.
- **The repo's rules outrank this process.** Its AGENTS.md, rules and project skills are the team's
  requirements for what you deliver.
- **Say where you write.** When `check_api_test_project` says the chat works in the member's own
  folder, tell them so before the first file is written. With "Separate copy" on, the work leaves
  the copy through the Publish view; you do not push it.

## What real runs showed — follow these

- **Roles.** Each Vault login is an account of its own (its hints name the role), so with two
  or more logins the role matrix already has its roles. Vault keys carry no role: when the
  API's accounts are keys (admin, viewer, a guest…), group them by their names and hints and call
  `set_api_roles` once with every role, before the scenarios are presented. When the names and hints do not say which
  keys belong to which role, ask the member first (`ask_user`). With fewer than two roles there
  is no matrix.
- **Only for a role the project has no entry for — then all of them in one call, one question, one
  yes.** A role the Test Project already signs in as (an accounts module or fixture with that role)
  needs none of this: import it and never call `confirm_role_variables` for it, or the run stops
  for variables the tests never read. For the roles that have no entry, call `confirm_role_variables`
  once with all of them (`roles`). It refuses and tells you what to ask. Then ask ONE `ask_user` question for
  all the roles — each role and the variables its credential is read from — with the option "Yes, do
  it", and call the tool again with exactly the same roles. Always call the tool BEFORE you ask: a
  yes given to a question asked first approves nothing, and one question per role would be asked
  over and over. When the tool says another confirmation is still open, finish that one first.
- **Quote the count the tool gave you.** `present_api_scenarios` returns how many scenarios are in
  `scenarios.md`. Say that number in the review question; never one you remember or add up.
- **Strengthen thin assertions.** The first `run_api_tests` runs the engine's assertion review and
  returns what fell below the bar in `advisories` (for example a scenario that asserts the status
  only). Before you call the work done, act on those findings: add the body shape, a field value or
  the state change the acceptance criterion or the document promises, from those two sources only,
  and run again. A criterion that is itself only about the status stays a status check. The verdict
  does not depend on the review.
- **Assert only what the criterion or the document promises.** An assertion you add, to strengthen
  a thin one or for any other reason, states a property of the contract the ticket or the document
  gives — never an invented property of a value. Do not assert that a token, an id or a timestamp
  differs from an earlier one unless the document says so: a token issued in the same second can be
  identical, and the check then passes once and fails when the suite runs fast. A rotated token is
  asserted on its contract: the old refresh token is rejected and the new one works, not on the
  inequality of two access tokens. When a run goes red on an assertion that came from you (not from
  an acceptance criterion or the document), say so and remove or relax it; never leave a flaky check
  in the suite.
- **A role the Vault has no key for.** When an acceptance criterion needs a role no Vault key's
  name or hints covers, do not drop its criteria silently. Ask ONE question: go on without that
  role, or add the key to the Vault first. If the member goes on, list those criteria under
  unmapped with the reason "no Vault key for <role>".
- **Never guess a URL.** When a link is not a spec, say so. Suggest only a path you saw in a tool
  result (a link on that page, the member's base URL) — never a conventional guess such as
  `/api/v1/openapi.json` — or ask for the file.
- **Plan from the ticket, the document and the probes.** Read the Test Project's configuration,
  manifest and test setup (to place and wire the tests) and the tests that already exist; never read
  the application code under test to decide what to assert.
- **Set state up through the document's own endpoints.** A criterion that needs state (a project
  with an assigned task, an order that is already paid) is reached by creating the parent resources
  in order with the endpoints the document lists, taking each id from the earlier response, and
  removing what you created by exact id. Reading the application's code is not how you find that
  chain: the document names the endpoints, the ticket names the preconditions. Try each chain once
  against the live target with `probe_api` before you decide it cannot be reached.
- **"Unmapped" is for what the document's endpoints cannot reach.** Only a criterion that cannot be
  reached through the document's endpoints with the credentials the Vault has goes under unmapped:
  no Vault key for the role, a time-based condition, an action that would destroy shared data, an
  endpoint the document lacks. The reason names the missing endpoint, role or precondition — "needs
  set-up" or "out of scope" is not a reason, because set-up is something you do.
- **Report every ticket you could not read** in `read_api_documentation`'s `unreadable` list, with
  the readable ones: one failing key refuses the whole set and names it.

## Who is here decides how you work

- **Someone is here (`ask_user` is in your tools):** ask when a real choice is theirs — the
  base URL, which Vault key a scenario signs in with, an existing test, a drift between the document and the live target, the scenarios.
- **Nobody is here (a schedule or the command line):** this skill does not run. The tools refuse
  with a reason: report that it needs a member to review the scenarios, write no file, and stop.

## The result you report

- The verdict exactly as `run_api_tests` gave it, with every count that applies (passing, failing,
  needs review, unstable, not run, environment failure, stopped); "never verified" when there was no
  run. A scenario healed after failing is "needs review", with its edit diff.
- Per scenario: its status, and what it sent and received — the file `run_api_tests` names
  (`api-tests/<ticket>/exchanges.md`, share it with `share_files`). A scenario it says is "not
  captured" is reported that way, with no request or response made up.
- Where the assertions come from (a criterion, the document, your suggestion), per ticket when there
  are several.
- Anything the member must act on: variables to set, gaps in cleanup, rate limiting, a stopped run's
  leftover identifiers.
- Commit, push or open a pull request ONLY when the member asks. Delivering failing tests is their
  decision; the delivery then says they fail. Saving the scenarios as test cases in a connected
  tool is offered, never required, and never a step before code.
