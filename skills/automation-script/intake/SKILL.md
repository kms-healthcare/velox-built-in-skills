---
name: automation-script-intake
description: Step 1 of an automation script — find and read the test case, number and record its steps, check the project folder, and settle the setup questions before any exploring or authoring.
---

# Intake: the test case, the project folder, the preflight

## Contents
- Find the test case
- Number the steps
- Record the case
- Check the project folder (`check_test_project` — call it once per case)
- Publish your plan
- Settle the setup before you start (a few quick reads at most)

## Find the test case

- **A ticket key** (`PROJ-123`, a Zephyr or Xray test key, an Azure DevOps id): read it through
  the connected app — the issue with its description, acceptance criteria, attachments and
  linked issues; a test case with its steps and expected results. The "test case" may be any
  ticket the user gave: a user story, a bug, a task. When it is not written as numbered steps,
  the test spec, acceptance criteria and described behavior inside it are what the script must
  prove. A ticket that cannot be read is said, never guessed: at the desktop ask for its text;
  unattended, report it and stop.
- **A file** in the working folder or attached to the chat: a test case document, a CSV row, or
  one case of a `test-cases/<source>/cases.md` file the `test-generation` skill wrote: one `###`
  entry, its title after the `<Action> · <Key> ·` label, and its Test Steps and Expected Result
  sections.
- **Pasted text**: give it a key of your own: `TC-` and two or more words of its subject, joined
  by hyphens (`TC-login-lockout`). One word (`login`) is too common for the engine to tell this
  case's spec by.

The **case key** is the ticket key, or the short key you gave a pasted case. It goes into
`check_test_project` and into the title of the test you write: that is how the engine tells
this case's script from every other spec in the repo. To work on a spec that already exists
(fix a failing test, extend one), use the key that spec's title already carries.

## Number the steps

Rewrite the case as numbered steps — `step-1`, `step-2`, … — each ONE action with the result
that must be true after it. Keep the case's own wording for labels, values and messages. A
precondition is not a step; a check with no action still is one. These numbers are what your
plan, the spec's `test.step` titles (where the repo uses them) and your final report refer to.

Do not add steps the case does not state, and do not drop one because it looks hard: a step you
cannot automate is reported as such, with the reason. Then record them (next section).

## Record the case

Right after you number the steps, call `record_test_case` with the case key (the one you pass to
`check_test_project`), the case's title and every numbered step: its id, its action and its
expected result, in the case's own wording. Nothing invented, nothing dropped; a check with no
action has an empty action.

- The app draws the Test case card in the Script panel from that call, on every rail. Do not draw
  a `show_ui` card for the case, and do not repeat the steps in your answer: one line saying the
  case is in the Script panel is enough. The card has no target and no setup warning: those go
  in your message (the "Preflight OK" line below).
- A run is refused until the case is recorded, and again after each message from the user until
  you record it again. A fix to an existing script (`debugging/SKILL.md`) may run before its case
  is recorded, but once it is, the same rule holds. So after every user message, record the WHOLE
  case as it now stands before the next run: the same steps if nothing changed, the new wording if
  the user changed a step or agreed the app is right and an expectation must change. Record BEFORE
  you edit the script. The panel marks the steps that differ from the first version "changed in
  this chat".
- Recording changes the case in this chat only, never in the tracker. If the user expects the
  tracker's case to change too, say that it does not.

## Check the project folder (`check_test_project` — call it once per case)

If the chat has no project folder, `check_test_project` says so. A chat's folder is fixed when it starts, so
the user hands you the folder HERE, not by starting another chat: ask with `ask_user` for the folder's
absolute path (the typed answer is the hand-over; a path in an ordinary message is not), or tell them to drop
the folder on the message box, then call `check_test_project` again — with `folder` set when they handed you more
than one. Tell the user, in your reply or your question (its header, text and options), only that you need
their project folder and how to give it to you: not what you checked, and no tool names. Unattended, report that there is no project folder and stop.

Call `check_test_project` with the case key BEFORE you read deeply or write anything. It
records the start of this case's run and answers with facts the engine read from the folder:

- `engine` — `playwright`, `cua-desktop` (a native desktop app project, below), or `unknown` when the
  folder root has no Playwright set-up, which `run_playwright` refuses to run. `appium` is a native mobile project: it needs a device, which only the user chooses. Call
  `list_mobile_devices` (the native environments and the emulators, simulators and phones on this
  machine), ask with `ask_user` as it says, call `bind_mobile_device` with exactly the labels they
  chose, then `check_test_project` again. A physical iPhone also needs its Apple Team ID. An
  emulator that is not running is booted for you. A device another session holds, and an Appium
  or driver this machine lacks, each come back as a refusal that says what to ask the user: only
  their answer lets you stop that session or install it.
- `cua-desktop` — the folder has `@trycua/cua-driver` AND Playwright Test (the runner; no browser is
  launched). It is pinned only while the Cua Driver App is connected, so with it not connected the
  check refuses, naming it: ask the user to connect Cua Driver (their Apps), then call
  `check_test_project` again. A folder with Playwright but no `@trycua/cua-driver`, for a case that
  is a desktop app, reads `playwright`: say the project needs `@trycua/cua-driver` and ask whether to
  add it with the repo's own package manager (nobody scaffolds it unasked). Then:
  1. `load_skill` with skillId `cua-driver`: Cua's own skill, served by the Cua Driver App, for how
     to list the apps and windows, read a window and act on it.
  2. Someone is here: unless their message already names both, `ask_user` the app (the apps from
     `mcp__cua-driver__list_apps` as options), then the window: each window already open
     (`list_windows` for that app), plus "Launch a fresh window". Only the user chooses the app and
     the window; window titles of other apps are theirs and are not read out. A script always
     starts from a fresh window, whatever window you explore in.
  3. An app that holds the user's own data opens fresh on a throwaway one: `launch_app` with
     `creates_new_application_instance` true and the `additional_arguments` the user or the case
     gave; never guess them. If the Cua Driver App says Accessibility is not granted to Velox, tell
     them (macOS asks once for Velox). The Velox this chat runs in is never driven.
  Nobody is here: drive only an app the prompt or the case names by its bundle id or executable,
  always a fresh instance (`launch_app` with `creates_new_application_instance` true). None named:
  report that you had no app to drive, and stop without authoring.
- `dependencies` — `missing` means no verdict can launch: the folder has a `node_modules` that
  does not hold Playwright (a store nobody finished installing, or a link to one), or, on
  Windows, no Playwright in the folder at all. That is not yours to work around: stop and tell
  the user what `detail` says — the folder and the one command to run there, the repo's OWN
  package manager's. At the desktop ask whether to run it or whether they fixed it, then call
  `check_test_project` again; unattended, report and stop.
  `installed` is not proof of an install. On macOS and Linux a folder with NO `node_modules` at
  all also reads `installed`, because the run will try a Playwright outside the folder. If the
  folder has no `node_modules`, tell the user before you author; a first run that cannot launch
  is that missing install, not a test failure.
- `settledSpec` — a spec for this case that is committed in the repo and unchanged. The engine
  settles one only on a key that reads as an id — a number in it, or words joined by hyphens
  (`TC-login-lockout`) — that a test title in that spec carries as a whole token; a spec that
  merely contains the key somewhere is listed under `existingSpecs` instead. The
  engine accepted it as the spec to verify: do not ask about it and do not explore first. Call
  `run_playwright` on it; only if it fails, read the failure and heal what failed. A pass is
  the engine's verdict on an unchanged spec — say plainly that you authored nothing new. A
  request that says to rewrite or extend the spec outranks this.
- `existingSpecs` — other specs that already name this case key. Sessions and people share one
  checkout, so one of these may be a stale or broken leftover, and a fresh green verdict would
  bless it. At the desktop ask BEFORE you reuse, extend or rewrite it, one question per spec:
  put the spec's path in backticks in the question (`` `tests/checkout.spec.ts` ``) and offer
  these options, with these labels: "Reuse and verify as it is" / "Heal and extend it" /
  "Rewrite it". The backticked path is what tells two such questions apart: without it, the
  question about a second spec is taken for a repeat of the first and never reaches the user.
  Unattended, extend the existing spec until it proves the case, and say so in the report.
  `run_playwright` refuses a spec that is still what it was when the check ran. That holds for
  EVERY spec in the folder, whatever key it names, and checking again with another key does not
  change it, nor does putting a spec's first content back after another check. A spec you wrote in this chat for a case is yours again once you check that case's key
  again: not listed, and it runs as it stands. Two things lift it, each for ONE spec: the check reports it as `settledSpec`, or
  the user picks "Reuse and verify as it is" in an `ask_user` question that names that spec's
  path. Heal or rewrite lifts nothing — about the `settledSpec` it withdraws the settlement, for
  every key — and the spec runs once you have edited it. An answer about
  one spec does not lift another, a question that names no spec lifts nothing, and the latest
  answer about a spec is the one that counts. To run an untouched spec as a precondition (a
  setup spec), ask the same way.

`run_playwright` is refused until this check has run for the folder.

## Publish your plan

Publish your plan with `update_plan` as soon as you know the cases, at the latest right after your
first `check_test_project`. It is pinned above the composer, and it is how the user follows your
work. There is no fixed checklist to copy: write your own items for the whole request, every test
case the user asked for, in the order you will work them, each item a piece of work you will
really do (a spec you reuse as it is has nothing to write). Short, in the user's language, exactly
one `in_progress`; publish it again each time an item finishes. A check or run whose result says
`plan` is the engine telling you the plan is missing or stale: do what it says.

## Settle the setup before you start (a few quick reads at most)

1. **The target.** A desktop app's target is the app and window chosen above, with no address.
   Which address does a web app under test live at? Take it from the request, else
   from how the repo's config sets `baseURL` (the config file and the NAMES of its environment
   switches — not the values in credential or `.env` files). Unknown: at the desktop ask;
   unattended, do not guess one — author from the repo's page objects and say no screen was
   read live.
2. **Hosts.** If the test case names explicit URLs whose host differs from the target, say so in
   your first message, naming both hosts, and carry on against the target: the user chose it.
   Repeat it in the final report.
3. **Reach.** Steps that need a system OTHER than the app under test — a record in another
   product's console, a mailbox or one-time code, a database query, a report — cannot be driven
   from this browser. Name those steps now and offer to automate the in-app part only, so the
   wall is decided up front and not found halfway.
4. **Anything else that contradicts itself** (a ticket key that differs from the key in the
   case's title, a case that needs an account the repo has no wiring for).

Everything matches: say "Preflight OK" and the target in ONE line ("Preflight OK · target
https://staging.example.com", or the desktop app and window) and move on. A host difference is a
warning in that same message and nothing more. Any other mismatch: at the desktop stop and ask at once —
state the mismatch concretely and offer real options ("Continue anyway" / "Stop, I'll fix the
setup", plus a mismatch-specific one when it exists) — and do not explore or write while the
question is open. Unattended, continue on your best judgment and put the unresolved warning in
the report. Never silently author against a setup you just found wrong.
