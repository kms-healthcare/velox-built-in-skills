---
name: automation-script-authoring
description: Steps 2 and 4 of an automation script — read the project folder's rules and conventions, pick the authoring style, and write the spec in the repo's own idiom.
---

# Reading the repo and writing the spec

## The style

The project folder decides the style, not you. `check_test_project` named the engine:

- **`playwright`** — read `authoring/playwright.md` now. It is the Automation Script
  workflow's own Playwright style (repo-native `@playwright/test`: repo first, reuse before
  create, widget and locator traps, assertion rules, the verdict). Its opening note maps the
  workflow's words onto a chat's.
- **`appium`** — read `authoring/appium.md` now. It is the workflow's own Appium style (the repo's
  own runner on the device the user chose); its opening note maps the workflow's words onto a
  chat's. Explore with the `device_*` tools, verify with `run_appium`.
- **`cua-desktop`** — read `authoring/cua-desktop.md` now: the helper the spec imports, its shape
  and its rules. Explore with Cua Driver's own tools and take every script line from
  `desktop_locators`, verify with
  `run_playwright`. The repo's conventions (page objects, tags, titles) still apply.
- **`unknown`** — look for the Playwright config yourself. A project that keeps it in a
  subfolder is still a Playwright project, but `run_playwright` runs from this chat's project
  folder: tell the user to open the chat on the folder that holds the config. A project with no
  Playwright set-up cannot earn a verdict: `run_playwright` refuses it.

## The repo's rules are requirements, not background

Before you write any spec, read the rules once and write down every OBLIGATION they put on you
beyond the spec itself, as items of your plan:

- AGENTS.md / CLAUDE.md at the project root, the rules files your context lists, and every
  project skill under "Skills available" that fits this case (`load_skill` it — reading the
  repo includes loading them).
- What they may ask for: a plan or resource file, a missing-id report, a tag, a log line, a
  naming rule, a skill to read first.
- A document you were told to follow can itself point at more (another file, a skill, an output
  to produce). Every such pointer is binding: open the file in full, load the skill, do what it
  demands, and keep following until none is left unread.

Where the rules ask for something this skill does not mention, do it. Where they disagree with
this skill's order of steps or its advice to be fast, the rules win.

## Read narrowly

Search first, then read only what the search pointed at, with a line range; never a whole file
of more than about 200 lines. You need one page object's shape, not the codebase. Put every
independent read and search in the same response: they run alongside each other.

## Credentials in the spec

- The spec never signs in by hand unless the repo's own specs do. A Playwright repo normally
  authenticates runs through a setup project and stored state: the spec starts signed in.
- Learn the WIRING only (which fixture, which setup project, which variable names). Never open,
  decrypt or print the files behind it.
- Never write a password, a token or a one-time code into a spec. With an environment in use in
  this chat, `run_playwright` refuses a spec that holds one of its secret values; without one
  nothing checks that for you, so the rule is yours to keep.
- Never write a `${NAME}` placeholder in a quoted string: nothing replaces it when the repo's
  runner executes the file, so those characters are typed as they are. `run_playwright` refuses
  `${EMAIL}`, `${PASSWORD}`, `${BASE_URL}` and `${MFA_CODE}` there.
- A repo with NO credential wiring for an account the case needs: stop and tell the user the
  project needs a credential path. Do not invent one.

## Scratch files

Keep anything you write only to inspect the app (page dumps, notes) under `.scratch/` from the
start. Everything else in the working tree becomes the change the user reviews.
