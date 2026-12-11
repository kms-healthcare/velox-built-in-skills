---
name: automation-script-debugging
description: The way in when automated tests are already failing — a CI or Allure report, an error trace, logs, a named spec, or a test case to look up and debug. Reads the failures, classifies each as a script issue or a functional bug in the app, heals the script issues and proves them with the engine verdict.
---

# Fixing failing automation: classify, heal, prove

## Contents
- 1. Collect the failures
- 2. Understand each failure: the test code, then the app
- 3. Classify — from evidence, never from the error's wording
- Keep to the script's side
- 4. Act on each
- 5. Report — every failure, one line each, then detail

The user gives you CONTEXT, not a test case: a Playwright or Allure report, an error trace, a
pasted log, a spec's path, or "debug the test for PROJ-123". Anything they give is input; there
is no steps list to number. Your job per failure: say what kind it is, with evidence, and for a
script issue fix the script and let the engine prove it.

## 1. Collect the failures

- **A report file or folder** (in the project, or attached): call `read_test_report` with its
  path. It answers the totals and one entry per failure — spec, title, error, where it failed,
  a `caseKey` found in the title, and the attachments the run kept. Do not read the raw report.
  Give it Playwright HTML or JSON, JUnit XML, Allure results, or an Allure HTML report
  (single file or folder). For an unfamiliar text report, give the exact report file; the tool
  can extract a complete result with the utility model. If it refuses, use the refusal detail to
  ask for the complete artifact. For `format: extracted`, use the test title as the verdict key
  when the failure has no `caseKey`. Use `check_test_project` to settle the spec before re-running.
  An attachment with `embeddedIn` lives inside that report. Read a standalone attachment
  that is text or a page snapshot (`error-context.md`) with `read`; a trace `.zip` is not readable.
- **A link to a CI run** (a GitHub Actions run): fetch what it kept into the project's `ci/`
  folder with the user's own `gh` (`gh run download <id> -R <owner/repo> -n <artifact> -D ci`; list
  them with `gh run view <id> -R <owner/repo>`), then read the JUnit or JSON report in it with
  `read_test_report` and the page snapshots (`error-context.md`) under `ci/test-results` with
  `read`. The job log (`gh run view --log-failed`) is the fallback, and a summary of it is not
  the work: you still classify each failure with its test code and the running app in front of you.
- **Pasted trace or log**: the failing test's title and the error are in it. Find the spec in
  the repo (`grep` the title).
- **A test case to look up** (the user names a Zephyr / Xray / Jira case): read it through the
  connected app, as in `intake/SKILL.md`, and find its spec by the key. The case's steps and
  expected results tell you what the script was meant to prove. Record them with
  `record_test_case` too, so the Script panel shows the case. Once the case is recorded, a run
  after each message from the user is refused until you record it again (the same steps if
  nothing changed).
- **Several failures**: list them in one line each, then work ONE at a time, through its verdict,
  as "One test case per script" says. Failures sharing one cause (a renamed button used by five
  specs) are one fix in the shared page object, not five edits.

For each failure, call `check_test_project` with its `caseKey` (the one the report gave, else the
key its spec's title carries, else a `TC-` key of your own) and `purpose` "heal". The user pointed
you at this spec, so it is the one to edit, and the check does not ask about it.

**Call the check BEFORE you edit anything, and never in the same response as an edit.** The check
records the files as they are at that moment; a spec you edited first (or at the same time — the
calls of one response start together) is recorded as it already was, and `run_playwright` then
refuses it as "pre-exists this session" however real your edit. If that refusal comes after you
edited, the order was wrong: make one more real change to the spec and run again.

## 2. Understand each failure: the test code, then the app

You work like the QA who owns the suite: you have the tests and the application RUNNING,
not the application's source. Never go looking for the app's source to decide.

- **Explore the test code** (use `read`, `grep` and `glob`, not `cat` in a shell): the failing spec
  found by its key, the page objects and helpers it calls, every OTHER spec that uses the same
  locator or helper (that is how you find one cause behind many failures), and the repo's own
  rules (`AGENTS.md`, `CLAUDE.md`, a README for the suite).
- **Explore the app — always, before the first verdict, even when the report seems to explain
  it.** The report is last night; the app is now, and it may have changed again or be down. A
  "button not found" you did not look for on the page is a guess. Open it at the step that failed (`exploring/SKILL.md`: `browser_open`,
  `browser_snapshot`). The address is the test config's `baseURL`, else the one the user gave. If
  it needs a sign-in, use the environment and account the way a chat does (`use_environment`,
  `use_account`; ask which environment when the user did not say); never copy credentials out of
  the repo's files. Do the failing steps yourself and read what the page shows now. For a value
  the test asserts (a total, a count, a message), read the value the page really gives. When the
  app cannot be reached, that is the finding: the failure is **Cannot tell** and you say why.
  - **Explore it the way the workflow does, not by a glance.** Read the repo's rules for accounts
    BEFORE you type a credential: when they forbid the account the environment would sign in with
    (a master or shared account), do not type it; ask the user with `ask_user` to sign in in the
    browser panel, then `browser_snapshot`. The tenant's own sign-in page (an organization picker,
    then a login) is not the page that failed: get past it. Then walk the spec's steps up to the one
    that failed, `browser_snapshot` after each, and read the real elements and values there.
    The tool refuses a `script` or `app` verdict until you have read a page past the sign-in screen.
  - **Never end on a summary.** A wall you could not pass (no usable account, single sign-on, a
    code you cannot get) is recorded as `unknown` with what stopped you, per failure, and the
    report still has the table. Do not run the project's lint or typecheck instead of the app.

## 3. Classify — from evidence, never from the error's wording

- **Script issue** — the application still does what the test case says, the script no longer
  matches it: a locator that no longer resolves, a renamed label or route, a changed flow (a
  step added or removed), a wait on the wrong thing, a fixture or login that moved, test data
  that expired, a race the script loses.
- **Functional bug in the app** — the script is right and the application is wrong: the
  assertion states what the test case expects and the page shows something else, an error
  page or a failing request where the case expects a result.
- **Cannot tell** — environment down, no network, a credential refusal, a flaky dependency. Say
  so; it is neither.

Decide with what you saw in the test code and in the app. The question is always the same: does
the page, as it is now, still let a user do what the test case says?

- A control that exists under another name or place: script issue, and the fix is the new locator
  you SAW in the snapshot.
- The control exists and works but the result differs from the test case's expected result:
  functional bug. Do NOT edit the assertion.
- The element or page is gone and the case's own words say it should exist: functional bug.
- A failure that passed on a retry (the report's `flaky`) is a script issue until proven
  otherwise: find what the script does not wait for.
- The check fails on data the test does not own (rows another person or an earlier run left in a
  shared environment): the script's claim is wrong for that environment, but deleting the
  assertion is the one fix you may not make. Narrow it to what the test owns (this test's own
  record, its own address), or, when that changes what the case proves, ask the user which
  they want. Say in the report that the cause is the environment's data.

**Record each verdict with `report_failure_verdict`**, once per failure of the report, the ones
you will not fix included: `script`, `app` or `unknown`, the cause in a sentence, and for `app` or
`unknown` the evidence you SAW in the running app (what the page showed against what the test
expects, the DOM text or element, the value). The engine attaches the failure's error and trace
lines from the report itself, so do not copy them. The tool refuses an `app` or `unknown` without
your observation, and tells you which failures of the report still have no verdict. Do it before you edit the script for that failure.

## Keep to the script's side

You fix the TEST CODE: specs, page objects, fixtures and the test config. Never edit the
application under test, even when it sits in the same folder and a change there would turn the
run green. And fix what failed: do not strengthen, rewrite or add assertions of passing steps, and
do not tidy neighbouring tests. A weak assertion you noticed is a line in your report, not an edit.
After your LAST edit, run with `run_playwright` every spec you fixed, the ones whose page object
or helper you changed included (the engine runs any spec the report named, edited or not); a spec you
fixed and did not re-run is "not verified", never "fixed". Do not run a spec you classed as an app
bug: its failure is already the verdict.

## 4. Act on each

- **Script issue → heal.** Follow steps 2–6 of the process in `SKILL.md`, narrowly: read the
  repo's rules and the style (`authoring/SKILL.md`, `authoring/playwright.md`), take the new
  selector from a page object or a snapshot you read, edit the spec or its page object, then
  `run_playwright` for the verdict and heal per `verifying/SKILL.md`. The engine runs a spec you
  edited. Reproducing the failure by running the spec untouched is the user's choice: ask once
  with the spec's path in backticks and the option "Reuse and verify as it is" — usually the
  report is the reproduction, and you do not need it.
- **Functional bug → leave the script alone.** Never weaken, loosen or delete the assertion to
  get a green: a green over a real bug is the worst result here. Changing an expectation is the
  user's call; once they decide the app is right, record the case with the new expectation
  (`record_test_case`) first, then change the script. Report the evidence: the assertion and its expected value from
  the case, the error excerpt, what the page showed (a snapshot line), and the step.
- **Cannot tell → say what would settle it** (which environment, which account) and stop on
  that failure.

## 5. Report — every failure, one line each, then detail

Speak the user's language. First a table of all failures: spec · test · **Script issue** /
**Functional bug** / **Cannot tell** · and for a script issue the engine verdict of the re-run
(passed, failed, not run, and why). Then, per failure:

- Script issue: what changed in the app, the lines you changed (file and what), the re-run's
  verdict. A fix that did not reach a pass is reported as red, with what you tried.
- Functional bug: the evidence above, and nothing edited.
- A shared cause fixed once is said once, with every test it covered re-run.

The table is ALWAYS there, whatever the outcome (one failure, all green, nothing edited, an app
bug only): columns **Spec** · **Test** · **Classification** · **Re-run**, one row per failure of
the run. With `show_ui` among your tools, draw it as a card (a table); without it, a plain
Markdown table. Never finish the turn without it.
The re-run is the engine's: never say "should pass" for what `run_playwright` did not run.
