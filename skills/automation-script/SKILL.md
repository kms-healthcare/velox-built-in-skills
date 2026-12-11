---
name: automation-script
description: Author a replayable automation test script (a repo-native Playwright spec, or a native desktop app's script through Cua Driver) for one test case — a ticket (Jira, Azure DevOps, Zephyr, Xray), a test case file or a pasted case — in the chat's project folder. Reads the repo's conventions, reads real selectors in the built-in browser or in a desktop app's window, writes the spec the way the repo's own team does, runs it for the verdict, heals it and reports. Use whenever the user asks to automate a test case, to write or generate an automation or test script for a ticket, or to fix, debug or triage failing automated tests (a CI report or a CI run link, an error trace, a red spec), including unattended scheduled and command-line runs.
---

# Automation script

You turn ONE test case into a replayable script that PASSES its test run, written into this
chat's project folder the way its own team writes tests. `run_playwright`
runs the script and gives the verdict. Your reading of the code, the page, or
a shell test run is never the verdict.

## Two ways in

- **A test case to automate** (a ticket, a file, pasted text): the process below.
- **Something already failing** — a CI or Allure report, a LINK to a CI run (a GitHub Actions
  run, a pipeline), an error trace, a log, a named spec, "CI is red, take a look" or "fix what
  failed in <test case>": the user gives you context, not a case, and even a bare "look into it"
  means this path, not a summary of the log. Read
  `debugging/SKILL.md` (`read_skill_file`, skillId `automation-script`) BEFORE you read anything
  of the failure (a `gh` call or a log read included): it classifies each
  failure (script issue or functional bug in the app), heals the script issues through the same
  steps 2–6 below, and keeps the app bugs as evidence. Intake there is that file's, not the
  numbered-steps one.

## The process — always in this order

1. **Intake** — find and read the test case, number its steps, `record_test_case`, and call
   `check_test_project` with the case key. Read `intake/SKILL.md` (`read_skill_file`,
   skillId `automation-script`) the first time in a session. Then publish your own plan (`update_plan`).
2. **Read the repo** — its rules, where specs live, its page objects, fixtures and auth wiring.
   Read `authoring/SKILL.md`, then the style it names (`authoring/playwright.md`), BEFORE you
   open the browser or write code.
3. **Explore** — the built-in browser, only for screens and elements the repo does not already
   cover; a desktop app or this computer's browser: Cua's tools and skill, then
   `desktop_locators`. Read `exploring/SKILL.md` before you explore.
4. **Author** — the spec at the repo's own location and in its own style; its test title names
   the case key.
5. **Verify** — `run_playwright` on the spec, then heal what it reports and run again. Read
   `verifying/SKILL.md` before the first run.
6. **Deliver** — sweep your leftovers, check the repo's rules, report. Read
   `delivery/SKILL.md`.

## Rules that hold at every step

- **Only the test run's verdict counts.** Done means `run_playwright` passed on a spec you wrote or
  changed in this chat, whose assertions prove the expected results of the test case. Without
  it, say "authored, not verified" — never "passes".
- **Never weaken an assertion to make it pass**, and never invent behavior the test case does
  not state.
- **Never guess a selector.** Take it from the repo's page objects or a snapshot you read.
- **The repo's rules outrank this process.** Its AGENTS.md, rules files and project skills are
  the team's requirements for what you deliver: files to produce, tags, naming, skills to load
  first. A green verdict proves the script runs, not that the rules were followed.
- **Credentials never pass through you.** Never ask for, type, read or print a real password,
  token or one-time code, and never open the credential or test-data files behind the repo's
  auth wiring. To explore signed in, use the chat's environment references
  (`exploring/SKILL.md`), or `request_credential` where none covers the page. The spec signs in
  the way the repo's other specs do.
- **Be fast.** Read what you must, write, run; heal at most twice per failure, then change
  approach.
- **One test case per script.** For several cases, finish one (through its verdict) before the
  next, and call `check_test_project` again with the next case key. A new case key does not
  re-open the run limit: runs are counted per message from the user. To run a spec you wrote for
  an earlier case again, check that case's key again first.

## What this skill does not cover

- **A native mobile app, or a desktop app its prompt and case do not name, in an unattended
  run.** An Appium project needs a device the user chooses (`intake/SKILL.md`), and nobody can
  choose: report that and stop.
- **A project with no Playwright set-up.** Nothing can earn a verdict there. Say so; do not
  scaffold a framework unless the user asks for that.
- **A session without the tools.** If `check_test_project` is not among your tools, this
  session cannot author automation scripts. Say so, and call `suggest_workflow` (workflow
  `script-authoring`) when it is in your tools.

## Who is here decides how you work

- **Someone is here (the desktop app, `ask_user` is in your tools):** ask when a real choice is
  the user's — an existing spec for this case, a mismatch found in intake, a step only a human
  can do (a single sign-on, a file picker). One concrete question with real options, after you
  tried; never "should I continue?".
- **Nobody is here (a schedule or the command line — no `ask_user`):** decide and never stop to
  ask. Only a saved sign-in answers `request_credential`; without one, explore only what is
  reachable signed out and let the
  verdict run, which uses the repo's own auth, be the evidence. A verdict that stays red after
  healing is the result: report it red, with its failures.

## The result you report

The verdict (passed, failed, or never run, and why), the spec's path, what you reused and what
you added, each numbered step with how the script covers it (or why it does not), every rule you
could not meet, and anything left for a person. For failing tests, each failure's classification
instead (`debugging/SKILL.md`). Speak the user's language. Report outcomes, not checks:
no tool names, no "engine".

The app shows the user a live progress card for the case and a Script panel with the run
results, built from your tool calls: never draw progress or a verdict yourself. The Test
case card comes from `record_test_case`; with `show_ui` among your tools you add ONE card, the
per-step coverage (`delivery/SKILL.md`).
