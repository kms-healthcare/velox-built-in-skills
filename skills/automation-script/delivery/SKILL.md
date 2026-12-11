---
name: automation-script-delivery
description: Step 6 of an automation script — sweep leftovers out of the working tree, check the repo's rules against what was produced, report the verdict and the coverage per step, and leave lessons only with the user's yes.
---

# Delivering the script

## Contents
- 1. Leave the tree clean (before the final run, and again before you report)
- 2. Check the rules (before the final `run_playwright`)
- 3. Report
- 4. Lessons (only after a green verdict, only with a yes)
- 5. Git

The spec already lives in the project folder, so there is no separate save step. What is left is
making the change set true and saying what happened.

## 1. Leave the tree clean (before the final run, and again before you report)

Everything in the working tree becomes the change the user reviews and commits. Run
`git status --short` and look at every path you did not deliberately author:

- scratch dumps you wrote to inspect the app, files a shell command created by accident (a
  redirect that went somewhere you did not intend, a file whose NAME looks like pieces of your
  own command), half-written specs you abandoned — delete those;
- never delete anything that was already in the repo, anything you delivered, or a file you are
  unsure about: leave it and say so in the report, naming the path and why.

A file you did not mean to create is a signal that the command which made it did something ELSE
you did not intend: re-read the file that command was supposed to change before you trust it.

## 2. Check the rules (before the final `run_playwright`)

Walk the repo's rules one by one against what you actually produced — the spec, its locators,
any plan or resource file, tags, log lines — and fix every miss before the final run.

- A locator you could not find a stable id for goes into the report the rules ask for; an
  element that cannot be asserted reliably is marked the way the rules say. Never invent a
  fragile locator to keep a step "automated".
- "Could not meet" is only for a rule you truly cannot follow (no access, no information). A
  missing file or report section you CAN write, write now.

After any edit made here, run `run_playwright` again: the verdict you report is the one on the
files as you leave them.

## 3. Report

Be concise. Say:

- the verdict: passed (tests passed, on which Playwright project and environment), failed (the
  failures, what you tried), or never run and why;
- where the spec is, which page objects and fixtures you reused and which you added;
- each numbered step and how the script covers it: **scripted**, **needs review** (the script
  ran but should not be trusted blindly — a weak assertion, a selector you expect to drift; say
  which), or **not automated** (the wall, named);
- the advisory notes the last run carried, and what you did about them;
- which of the repo's rules you checked, and any you could not meet;
- warnings from intake that still stand (a host difference, an open question nobody answered),
  and anything a person still has to do.

For a desktop spec (`cua-desktop`): a step whose element `desktop_locators` called "not authorable"
(no exact name, no distinguishing subrole, no named ancestor) is **not automated**, with that
reason: never pinned to a position to look done. A step that was never confirmed (the tool read the
change back as not confirmed) and that no assertion proves is not scripted either. Say that the
spec passed twice in a row (`verifying/SKILL.md`), or that it did not.

Do not paste the spec into the chat; name the file.

### The coverage card (only when `show_ui` is among your tools)

Draw the per-step part of the report with `show_ui`: the spec's path, what you reused and what
you added, each numbered step as **Scripted** (`success`), **Needs review** (`warning`) or **Not
automated** (`danger`) with how the script covers it or why it does not, then what is left for
a person (only when there is something), then one button.

The card appears in the Script panel beside the chat, not in the conversation. Pass `show_ui` the
`title` "Step coverage · <case key>" (in the user's language is fine).

- The card carries NO verdict: no verdict badge, no "passed". The app already shows the engine's
  verdict of every run in the Script panel. Your text still says the verdict in one line, in the
  engine's words.
- With the card drawn, your text keeps only what the card does not hold: the verdict line, the
  advisory notes and what you did about them, the rules you checked and any you could not meet,
  the warnings from intake that still stand. Do not repeat the steps: one line saying the
  coverage is in the Script panel is enough.
- The names are what the app reads: keep the statement `coverage` for the steps table, and each
  badge's tone (`success` scripted, `warning` needs review, `danger` not automated), even when the
  card's words are in the user's language. The app counts the steps by tone. The app also finds
  the card by the case key in its title: keep the key there exactly as you passed it to
  `check_test_project`, whatever language the rest of the title is in.
- The step ids are the ones you recorded with `record_test_case` (the Test case card in the same
  panel comes from that call, not from `show_ui`), as the case stands now.
- The button offers the ONE next step that fits, and only puts text in the user's composer:
  after a green verdict "Commit the spec"; otherwise the fix that is still open ("Fix what needs
  review"). Committing stays the user's ask (section 5): pressing Send on that text is the ask.
- A part with nothing to say is left out: its statement AND its name in `root`. A name `root`
  does not reach is refused.

The layout of `show_ui`'s `program` (sample data; write your own):

```openui
root = Col([spec, coverage, left, next])
spec = Card("VEL-123 · tests/auth/lockout.spec.ts", [Text("Reused: LoginPage, the signedOut fixture."), Text("Added: LoginPage.lockoutBanner.")])
coverage = Table(["Step", "Coverage", "How the script covers it"], [["step-1", Badge("Scripted", "success"), "loginPage.goto()"], ["step-2", Badge("Scripted", "success"), "Five submits, then expect the lockout banner"], ["step-3", Badge("Needs review", "warning"), "Asserts the banner text only; the lock itself is not read back"], ["step-4", Badge("Not automated", "danger"), "Needs the mailbox, another system"]])
left = Card("Left for a person", [Text("Check the unlock email by hand.")])
next = Button("Commit the spec", @ToAssistant("Commit tests/auth/lockout.spec.ts for VEL-123"))
```

## 4. Lessons (only after a green verdict, only with a yes)

A run that cost real detective work should leave that knowledge to the next one.

1. Distill 2-6 short bullets of NON-OBVIOUS, reusable knowledge about THIS repo or app: a trap
   you hit and its fix, a data quirk, which helpers and page objects to reuse. Skip generic
   Playwright lore, one-off trivia, anything the spec itself shows, and never a credential
   value. Nothing worth recording: skip silently.
2. Pick where the repo already keeps agent guidance (AGENTS.md, CLAUDE.md, the testing doc).
   Read it first and drop every bullet it already covers, even in other words.
3. **At the desktop** ask ONCE with `ask_user`: name the file, quote the surviving bullets, offer
   "Record to <file>" / "Skip". Yes: append a compact section titled with the case key and
   mention it in the report. No, skipped or unanswered: write nothing.
   **Unattended:** write nothing; list the bullets in the report instead.

## 5. Git

Commit, push or open a pull request only when the user asked for it, the way this chat's own
git rules say. The script is delivered when the verdict is in and the report is honest.
