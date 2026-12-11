---
name: manual-test-execution-plan
description: Step 1 of a manual test run in the chat — read the cases (keys, containers, pasted text → RAW-n) and the environment, draw the runPlan card with show_ui, and ask once on the "Test run" ask card.
---

# The plan: one card, one ask

## Read the cases

- **Keys, stories and containers** — a test case key, a user story or Jira ticket, an Azure DevOps
  test plan or suite, a Zephyr Scale cycle or plan, an Xray test set, test plan or test execution:
  `load_skill` the shared skill `retrieve-test-cases`, then list every case behind the ids the member
  gave by calling the connected apps' own tools, and the small listing tools that skill names, as it describes (the same call chain the
  Manual Test Execution session uses). There is no separate listing tool. The plan card lists
  EVERY case that listing returns, once, never the container key or the story key: the app does not
  expand keys at start, so the card IS the approved list (decision 25), and the run runs every one of
  them. Say what it left out ("50 cases were not listed") and ask before you draw a card for the
  partial list. Say an id it could not list, and never call that container empty. Then read each
  returned key's title, steps and expected results as the connected app's own tools hold them —
  never invent a step or an expected result.
- **Pasted text**: one case per paste. A pasted case with no key is `RAW-1`, `RAW-2`, … in the
  order given; its title comes from the pasted text and its source is `paste`.
- A case with no numbered steps keeps its text in ONE row, numbered 1: the run follows the case
  text as written. Do not invent numbered steps for it.

## The environment

Use the environment this chat already uses (`use_environment`) or the one the member named — do
not ask which when one is known. When nothing names it, ask once, offering the member's
environments. The app refuses a plan whose environment is not one of the member's, or has no
Website; the refusal names them, and you ask again with what it names.

## The plan card (`show_ui`)

Pass `show_ui` the title "TEST PLAN · <NAME>" — NAME a short name for what the cases cover
(LOGIN). The program carries one line "<Env> · <n> cases · <m> steps", then a table named
`runPlan` with one row per step and EXACTLY six columns:
`caseKey, title, source, number, step, expected` (decision 25), headed for the member in that
order: "Case key", "Title", "Source", "#", "Step", "Expected". The counts are the table's own:
<n> its distinct case keys, <m> its rows; the chat draws them from the table.

- **Repeat `caseKey`, `title` and `source` on EVERY row of a case** — no blank continuation
  cells. The app reads each row on its own and refuses a row missing its key, title or source.
- **End the `Table(…)` call with `, 3`** (group 3): the chat then draws ONE collapsible header per
  case — key, title, source and its step count — with the steps under it, every case starting
  collapsed, plus expand-all and collapse-all buttons. The leading cells are still repeated in the
  program, because the app reads each row; the drawn card shows them once per case. Keep a case's
  rows together, one after the other.
- `caseKey` is the stable case identifier (a tracker key, a work item id, or `RAW-n`), already
  expanded — a child key, never a container.
- `title` is the case's title as the tool holds it (or the pasted text's own heading).
- `source` is where the case lives: the connector that served it (`atlassian` for Jira,
  `azure-devops`, `zephyr`, `xray`; the listing's breakdown names it); for Azure DevOps include the plan id and suite name and id
  when known, for example `azure-devops · plan 12 · suite Login (34)`. For a pasted case,
  its source is `paste`. Bugs and result sync go where this column says.
- Every row carries a step number — the app refuses a row without one, by name.

Keep step and expected cells terse: the whole program must stay under 40,000 characters. A plan
refused as `too-long` is shortened and drawn again as ONE card, never split.

**Never name a table `steps` or `coverage`** — the chat reads those as another skill's cards.
The table is `runPlan`, whatever language the card's words are in.

The layout (sample data; write your own):

```openui
root = Col([facts, runPlan])
facts = Text("Staging · 4 cases · 5 steps")
runPlan = Table(["Case key", "Title", "Source", "#", "Step", "Expected"], [["VEL-123", "Wrong password is refused", "atlassian", "1", "Open the sign-in page", "The sign-in form is shown"], ["VEL-123", "Wrong password is refused", "atlassian", "2", "Enter a wrong password", "\"Wrong password\" is shown"], ["VEL-124", "Sign in with a valid account", "atlassian", "1", "Sign in with a valid account", "The Dashboard opens"], ["45678", "Sign in with a one-time code", "azure-devops · plan 12 · suite Login (34)", "1", "Sign in with a one-time code", "The Dashboard opens"], ["RAW-1", "Checkout with a gift card", "paste", "1", "Apply a gift card at checkout", "The balance is reduced"]], 3)
```

## Before the run

When every case would otherwise ask the same thing during the run (which test account to use,
where one-time codes come from, input data the cases share) and you cannot learn it yourself, ask
it ONCE, after the plan card and before the "Test run" ask: one `ask_user` round whose every
question has the header "Before the run" (e.g. "Which test account should the cases use?" with
the accounts as options). Never ask for a secret value there. The app hands each answer to every
case as test data ("Before the run · <question>"), so no case asks it again. When nothing is
shared, skip this: the "Test run" ask follows the card.

## The ask — once

After the card (and the "Before the run" round, if any), ONE `ask_user`: header "Test run", question "Run these <n> cases on <env>?"
(e.g. "Run these 6 cases on Staging?"; for one case "Run this case on <env>?"), options
"Run <n> cases" ("Run 6 cases"; "Run 1 case" for one) and "Change something". Ask nothing else you can learn yourself. These words are
fixed: the app matches the header and the option exactly, and a rule that renames them stops
the start. If the card times out, the recommended "Run <n> cases" is taken and the app starts the run: call `wait_test_run` as after a click.

Then WAIT. You cannot start the run; the member's answer on this card is the go
(`run/SKILL.md`). A "yes" in the composer is not the answer — the app reads the card alone.

## Change something

Nothing starts. Draw a NEW plan card with the change and ask again — the app always takes the
newest plan card drawn before the answered question.