---
name: automation-script-verifying
description: Step 5 of an automation script — run the spec with run_playwright for the engine verdict, read what it reports, heal real causes and know when to stop.
---

# The engine verdict, and healing

## Contents
- Running it
- Reading the result
- Healing
- A desktop spec (engine `cua-desktop`)
- When to stop

## Running it

Call `run_playwright` with the spec's repo-relative path (`testFile`). It runs the repo's own
Playwright on that file inside the project folder and reports what the run did.

- `project` — in a repo with several Playwright projects, pass the one this spec belongs to
  (read the names from the Playwright config). Without it EVERY project runs, including setup
  and auth projects whose failures have nothing to do with your spec.
- `env` — when the repo's config loads a file per environment (`qa` → `.env.qa`), the name to
  load. Left out, no `ENV` is set and the repo's own default applies.
- `timeoutSeconds` — a run is killed after 240 seconds (up to 1800 on request). Raise it only
  when the flow itself takes longer — a long journey, a slow environment — never to wait out a
  selector that does not resolve.

Do not start Playwright from the shell (`npx playwright test`, or a package script such as
`pnpm test` that runs it). While this skill is loaded the shell refuses it: it was never the
verdict, and it skips every check below.

## Reading the result

- `pass: true` — the spec's tests ran and nothing in the run failed. That is the verdict.
- `refused: true` — the engine did not run the spec, and `summary` says why. A refusal is a
  rule, not a test failure. Fix what it names; do not rephrase the call:
  - the check has not run for this folder → `check_test_project`;
  - the file is still what it was before this case started → author it, or at the desktop ask
    the user about reusing THAT file, with its path in the question: the answer lifts that one
    file only (see intake);
  - an XPath locator or a fixed wait (`waitForTimeout`) → replace it; neither is ever accepted;
  - `${EMAIL}`, `${PASSWORD}`, `${BASE_URL}` or `${MFA_CODE}` in a quoted string → read the
    value the way the repo's other specs do. (A password you typed into a spec is caught only
    while an environment is in use in this chat; without one there are no values to compare
    with.)
  - dependencies cannot launch Playwright → that is the user's to fix;
  - a run limit or a pause after repeated identical failures → stop running (see below).
- `pass: false` with `failures` — each failure carries a `diagnosis`: what kind of failure it
  is, the likely cause, where the fix lives, and the reflex to refuse. Read it before you
  change anything.
- "No test from the file actually ran" — a skipped or filtered-out test is not a verdict.
- Notes marked "advisory" (assertion quality, selector hygiene) do not fail the run. Treat
  them as failures anyway: a weak assertion is a green that proves nothing.
- A pass that needed a retry is run once more with retries off. If that fails, the verdict is
  a fail: the failures of the second run are the ones to heal.

## Healing

Heal the CAUSE the failure names: the selector, the page object, the missing step, or the
fixture that should have produced the state.

- A control that never renders does not appear with more time. An action that times out on a
  screen showing an empty state usually means the signed-in role cannot reach the feature: a
  wrong fixture, not a slow page.
- A route that hangs is not a slow route: a longer timeout does not clear it; a reload-and-retry
  around its first meaningful element does (`authoring/playwright.md`, 3d).
- A locator matching several elements is fixed by scoping it to what distinguishes the one you
  mean, never with `.first()`.
- Re-read the page (`browser_snapshot`) or the page object before the next run. A locator you
  did not SEE in a snapshot or a repo search is a placeholder, and a placeholder is never the
  fix.
- Never: raise a timeout as the only change, wrap an `expect` in `try`/`catch` or an `if`, mark
  the test `skip` or `fixme` without the user's word, leave a `test.only`, loosen a strict
  comparison, or delete the assertion that fails. When the page differs from an expectation
  and the user decides the app is right, that changes the case: record it again
  (`record_test_case`) first, then change the script.

## A desktop spec (engine `cua-desktop`)

`run_playwright` runs it unchanged: no browser is launched, the verdict and the failures read as
above. The spec opens its own fresh window, so the window you explored in is not what is run.

- **Heal from a new reading.** A failure that names an element (nothing named it, "not an exact
  name", "2 elements match") means the app or your earlier reading moved. Read the window again
  with `desktop_locators` BEFORE you edit (`list_windows` first for its current `window_id` — also
  when the window you explored in is gone; launch a fresh instance with Cua's `launch_app` if none
  is open), take the locator line it now gives,
  and change the script to that. A renamed button is healed from the new reading, never from a
  guess; never swap in a position, never loosen an exact name to part of it.
- **A late element** is healed by measuring it (read the window until the element shows, and note
  how long), then a `waitFor` on the element itself with a little margin. Never a fixed pause.
- **Run it twice.** Once green, call `run_playwright` on the unchanged spec a second time: an app
  keeps local data, and a spec that passes once and fails on the second run is not delivered. Heal
  its cleanup, not its assertion.

## When to stop

Heal at most twice for one failure. The same approach failing twice means change the approach
class (another locator strategy, the keyboard, the way an existing spec drives that widget), not
a third try. The engine enforces it: runs are limited per message, and a spec that keeps failing
the same way pauses its runs. When that happens:

- **At the desktop:** tell the user what fails, what you tried and what you would try next, and
  ask (`ask_user`) whether to continue. Their answer re-opens the runs.
- **Unattended:** stop. The red verdict, with its failures and what you tried, is the result.

An app that cannot be reached (a connection error) is not something a re-run fixes: report it.
