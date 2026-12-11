---
name: automation-script-exploring
description: Step 3 of an automation script — read real selectors and state in the built-in browser, only where the repo does not already cover a screen, plus sign-in, steps that need human hands, page dialogs and when to ask.
---

# Exploring the app in the built-in browser

## Contents
- Reading the page
- Signing in
- On a native device
- Steps that need human hands
- Page dialogs (alert / confirm / prompt / leave-page)
- When to ask (the last rung, never the first)

The repo is your first observation space and the browser is the second. A screen an existing
page object covers needs NO browser work: its selectors are already proven by specs that pass.
Open the browser only for elements no page object covers, and for state you must see to write
a true assertion.

## Reading the page

- `browser_open` takes a FULL URL (`https://…`), or `${BASE_URL}` once an environment is in
  use (below). Use the target settled in intake.
- `browser_snapshot` lists the REAL elements with their roles, names and current values. Write
  selectors from what it shows, never from what a page of this kind usually has.
- Act by what the snapshot showed (`browser_click`, `browser_type`, `browser_scroll`). The
  result of a click or a type already says what the page did; read it before you snapshot
  again. "The page did not change" is information: change approach, do not repeat.
- Calls that touch the page run in the order you list them; reads and searches run alongside.
  Never put a call whose arguments need another call's result in the same response.

## Signing in

You never handle a real credential, and `browser_type` refuses a literal in a password field.
Never ask for a password, a code or a token in a question or in the chat. A team Vault login that
fits the page comes first (`vault_logins`, `use_login`, when you have them), then an environment's
account; the secure card is for a sign-in neither covers, and `request_credential` is refused while
one does.

**An environment** — when `use_environment` is in your tools and the app under test is one of the
workspace's environments, sign in with its accounts:

1. Call `use_environment` with no name. When the user's message names an environment set up here,
   or the test case does (the ticket their message names, once you have read it, or a file it
   names), it says which: call `use_environment` with that label, without asking. Otherwise it
   lists the environments set up here: ask the user which one with `ask_user` (the labels as the
   options, plus "I will sign in myself"), then call `use_environment` with exactly the label they
   chose. Only the user chooses it: a label that none of their messages, their test case or their
   answer names is refused. Say which environment you put in use and where the choice came from.
2. When the result lists several accounts, call `use_account` with the role the test case calls
   for. If the case does not say, ask the user (the role labels as the options). The sign-in
   references are refused until an account is chosen.
3. Open the sign-in page (`${BASE_URL}` is the environment's root) and type the references with
   `browser_type`: the text is literally `${EMAIL}`, then `${PASSWORD}`. The real values are
   filled in for you and never shown to you; a filled secret field reads back masked, which is
   expected. Do not click the sign-in button until both fields report ok.
4. If a one-time-code prompt appears, call `get_mfa_code` THEN and type the `${MFA_CODE}`
   reference it returns. A code fetched early has expired by the time it is typed.

The environment's address should be the target settled in intake. If it is another host, say so
before you sign in.

**The secure card** — when no environment fits (none is set up, or the sign-in page is another
site than the environment's), or the account in use has no second factor stored for a
one-time-code prompt (`get_mfa_code` says so): open the sign-in page and call
`request_credential` with the fields it shows (username and password together, or code alone)
and one sentence on why. A sign-in saved on this machine for that site is filled without asking;
otherwise the user types it into a secure card and the app fills the page. You never see it. Then press the page's own sign-in button and `browser_snapshot`. A password or a
code on a later screen: go there and call it again for that field.

**The user's own hands** — a sign-in the card cannot take (single sign-on, a passkey, a CAPTCHA),
or the user chose to sign in themselves: open the sign-in page, then ask the user ONCE, with
`ask_user`, to sign in themselves in the browser panel ("Signed in" / "Skip the signed-in
screens"). After their answer, `browser_snapshot` to see where they left the page.

**Unattended** (a schedule, the command line): nobody can be asked, and nobody can type into a
card. `use_environment` puts in use only an environment the prompt names, or the test case the
prompt names names; the environment's default account is in use, and `use_account` is for a role
the prompt or the case names. Open the sign-in page from the environment's own site
(`${BASE_URL}`): there the references are typed only in a tab opened at that site. For a sign-in
no environment covers, if `request_credential` is in your tools, call it once: a sign-in saved on
this machine from that very host is filled. When nothing names exactly one environment, there is none to
offer, nothing is saved, or the sign-in is refused, do not sign in: read what is reachable signed
out, take the rest from the repo's page objects, and say in the report that you did not sign in,
why, and which selectors you did not see live. A sign-in you cannot do never ends the run.

Every sign-in here is for LOOKING only. It never becomes spec code: verdict runs start from a
clean context and the repo's own auth signs them in.

## On a native device

On a native project the device is the page: read it with `device_snapshot` (refs, not selectors you
guess), act with `device_tap`, `device_type` and `device_scroll`, and look with `device_screenshot`;
`device_launch_app` restarts the app under test. The user sees the same screen in the chat's Device
tab. There is no browser and no sign-in panel: a login screen is driven like any other step, with the
account the chat's environment gives. If a device call says the device is gone (unplugged, the
emulator closed, WebDriverAgent could not start), do not retry the same call: run
`list_mobile_devices`, ask the user as it says, and `bind_mobile_device` again.

## In a desktop app or a browser on this computer

The built-in browser is the default for a web page. Reach past it only when the user's case or
words need it: a native desktop app, or the user's OWN browser (their window, a page the built-in
browser cannot reach, an extension). Explore with the Cua Driver App's own tools, which reach you as
`mcp__cua-driver__<tool>` (`list_apps`, `list_windows`, `launch_app`, `get_window_state`, `click`,
`type_text`, `press_key`, `invoke_menu`, … — search for them when they are deferred), and load Cua's
own skill first (`load_skill`, skillId `cua-driver`): how to read a window, act on it and verify
from fresh state. Velox adds ONE tool of its own, `desktop_locators`, which turns a window into the
lines a script uses, whatever engine the project folder uses. What it means for the script:

- Every locator in the script is a line `desktop_locators` returned in this chat: pass it the `pid`
  and `window_id` `list_windows` gave, and read the window again there after anything changes it.
  Cua's element tokens belong to one snapshot and its pixel coordinates are for exploring only:
  neither is ever a script locator. A step whose element is "not authorable" is reported as not
  automated, never pinned to a position.
- The script starts from a fresh window. Explore in an instance you launched (`launch_app` with
  `creates_new_application_instance` true, on a throwaway profile when the app holds the user's
  data): Velox quits what you launched through Cua Driver before `run_playwright` runs a desktop
  spec, so a running instance cannot take the spec's own launch. An app the user had open is never
  quit.
- Its waits rest on what you measured: read the window again until the element shows, and note how
  long that took. Its assertions rest on a row's value in `desktop_locators`, the text the window
  displays or the field holds.
- Sign in with what is configured: the chat's environment and accounts (`use_environment`,
  `use_account`) typed as `${EMAIL}` / `${PASSWORD}` references through Cua's `type_text` (Velox
  puts the value in and shows only the reference), `get_mfa_code`, the team's Vault. Never ask for
  a password in the chat.
- On a Playwright project a browser on this computer is only where you explore (Cua's own
  browser tools): the script stays a Playwright spec, written from the page's own locators, and
  `run_playwright` is its verdict as on the web.
- What the user did by hand (a system dialog) is evidence, not runtime state: the script performs
  it, avoids it, or reports the step as not automated. A file picker, a save or print dialog or a
  permission prompt is the user's step. In a run nobody watches, do not sign in: explore what is
  reachable and let the verdict be the evidence.

## Steps that need human hands

Some walls are not yours to climb, and retrying at them only burns the budget:

- single sign-on, a passkey or a CAPTCHA (a one-time code the account in use has no second
  factor stored for goes through `request_credential`);
- an operating-system dialog the page cannot see: a file picker, a print or save dialog, an
  embedded PDF viewer.

At the desktop, say which numbered step you cannot drive and why, and ask the user to do just
that step in the panel (`ask_user`, once, with a skip option). When they answer,
`browser_snapshot` first: the page is where they left it. What they did by hand is evidence
for authoring, not runtime state — the spec or its fixtures must still perform it themselves,
or the step is reported as needing manual setup. Never fake it with an assertion that skips.
Unattended, report the step as not automated, with the wall named.

## Page dialogs (alert / confirm / prompt / leave-page)

The built-in browser hears them. An alert is acknowledged for you and the action that caused
it says so. A confirm STOPS the page until answered: the click that opened it reports the dialog
and its text — call `browser_dialog` with "accept" or "dismiss", then `browser_snapshot`;
until then every other browser tool is refused, naming the dialog. A leave-page guard that stops
a navigation is reported with where the page wanted to go; accepting leaves past it. A
`prompt()` stops the page like a confirm: answer with accept and the text (omit the text to
take the box's default) or dismiss. A prompt inside an iframe cannot be held open: arm the
answer there, with accept and text, BEFORE the action.

In the saved spec these are handled the way `authoring/playwright.md` says (3f): the handler
is registered before the action that raises the dialog.

## When to ask (the last rung, never the first)

Ask only when you are genuinely stuck — a widget resists every approach you know, or the test
case leaves a real choice only a person can settle. Before asking you must have re-read the
page with `browser_snapshot`, tried at least one DIFFERENT approach (another selector; typing
with `submit: true` instead of driving a popup; the keyboard instead of the mouse), and checked
how the repo's existing specs and page objects drive this exact widget. Say in the question
what you already tried. ONE concrete question, 2-4 real options; treat the answer as binding. If
nobody answers, go on with your best judgment and flag the open question in the report.

Unattended there is nobody to ask: decide, and report the decision.
