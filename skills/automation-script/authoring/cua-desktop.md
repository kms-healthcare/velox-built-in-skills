---
name: automation-script-authoring-cua-desktop
description: The style for a native desktop app's script (engine cua-desktop) — the helper the script imports, the spec's shape, and the rules that keep it replayable.
---

# Style: a native desktop app (`cua-desktop`)

The spec is a Playwright Test file with no browser. It drives the app through the helper
`tests/desktop/support/app.ts`, which finds each element by what the app exposes and matches names
exactly. `run_playwright` gives the verdict, as on the web.

## The helper

- The repo already has `tests/desktop/support/app.ts`: reuse it and read it first. Do not overwrite
  it, with one exception: a spec that opens the app with `args` needs a copy whose `OpenOptions`
  has `args` (rule 2 below). If it lacks any other call you need, say so in the report.
- The repo has none: `read_skill_file` (skillId `automation-script`, file
  `authoring/cua-desktop/app.ts`) and write that source VERBATIM to `tests/desktop/support/app.ts`.
  Do not retype or "improve" it. It needs `@trycua/cua-driver` and `@playwright/test` in the
  project's dependencies.

What it offers (every call finds its element afresh, and throws unless exactly one element matches):

| Call | Does |
| --- | --- |
| `openWindow(appId)` | opens a fresh instance and binds its one window (`{ fresh: false, window }` only to bind a named open window) |
| `app.field('Amount')` | a text field, by the label of its field |
| `app.button('Save entry')`, `app.button({ subrole: 'AXCloseButton' })` | a button, by exact name or subrole |
| `app.element('AXRow', { name: 'Entries', within: 'Ledger' })` | any element, by role, exact name, optional named ancestor |
| `.fill(text)`, `.click()`, `.select(option)`, `.press(key)` | act, and confirm the field or pop-up holds what was set |
| `.read()`, `.waitFor({ value, gone, timeoutMs })` | the element's value (a placeholder reads `''`); wait on the element itself |
| `app.menu(['File', 'Export…'])`, `app.rows(cell?)` | a menu path; the rows' cell texts |
| `app.close()`, `closeDriver()` | the spec's cleanup |

## The spec

```ts
import { test, expect } from '@playwright/test'
import { closeDriver, openWindow, type AppWindow } from './support/app'

test.describe('DEMO-42 · entries', () => {
  let app: AppWindow
  test.beforeEach(async () => {
    app = await openWindow('com.acme.ledger')
  })
  test.afterEach(async () => {
    await app.close()
  })
  test.afterAll(async () => {
    await closeDriver()
  })

  test('DEMO-42 saves an entry', async () => {
    await app.field('Amount').fill('125.00')
    await app.button('Save entry').click()
    await expect.poll(() => app.rows('125.00'), { timeout: 5_000 }).toHaveLength(1)
  })
})
```

Keep the repo's own layout, naming, tags and test titles (the title names the case key); this is
the shape, not a template to paste.

## Rules

1. **Only the lines a tool handed you.** Each locator is the code line `desktop_locators` returned
   for that element in this chat. Never invent a name, never a position, an index, an element
   token of Cua's own tools or `.first()`. A step whose element had no durable locator ("not authorable") is not
   scripted: report it as not automated. Nothing ever falls back to a pixel.
2. **Start from a fresh window.** `openWindow(appId)` opens a new instance; the verdict never runs in
   a window the user has open. Close it in `afterEach`. A fresh window can still show what the app
   restored (an app can reopen on its last result or document): first put it in a known state — clear,
   reset, a new document — with a line a tool handed you, so the assertion can pass only on what the
   steps did.
   An app that holds the user's own data (accounts, profiles, a workspace) is opened on a throwaway
   one: pass the same arguments `launch_app` used (its `additional_arguments`),
   `openWindow(appId, { args })`, so the
   verdict never runs on the user's real data. The helper must know `args`: a repo copy whose
   `OpenOptions` has no `args` ignores them and opens the real data. Then replace that copy with the
   source above (it is Velox's file, not the project's code) and say so in the report.
3. **Waits from what you measured.** Wait on the element (`waitFor`), or poll the rows with
   `expect.poll`, with a timeout a little above how long that step took while you explored. A
   fixed pause (`waitForTimeout`) is refused.
4. **Assertions from `desktop_locators`.** Assert the value its row gave in the exploration, with
   the expected result of the case. A result the window only displays (a total, a status line) is a
   row with a locator like any other: read it and assert it, never report it not automated. A placeholder is not a value: an empty field reads `''`.
5. **The spec sets up and cleans up its own data.** An app keeps local data between runs. Create
   what the spec needs, make its own entries unique (a run-specific suffix), and delete them in
   the cleanup, so the second run does not see the first.
6. **Credentials are the repo's wiring.** The `${NAME}` references you typed while exploring are
   for the tools only. A code line that holds one is rewritten to read that value the way the repo's
   other specs do, and `run_playwright` refuses a reference left in a quoted string.
7. **One worker.** A desktop spec drives one screen: keep the project to one worker so two specs do
   not act in the same app at once.
8. A browser the user bound on a Playwright project is not this style: that script stays a
   Playwright spec in `authoring/playwright.md`'s style, from the page's own locators.
