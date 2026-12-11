# velox-built-in-skills

The skills built into the Velox desktop app, published as plain
folders so a team can read them and start its own skill from one of them. Each is a folder with a
`SKILL.md` (and the files it names) under `skills/<skill>/`.

The app already has these: their ids are reserved, so adding this repo never replaces a built-in
skill. In the app (Settings → Skills → Add ▾ → **Add skills from a repo**) they show as "Built into
Velox" with no tick box. To make your own version, copy a folder, give it another name, and add it
as a skill of your own.

| Skill | What it does |
|---|---|
| `test-generation` | Writes manual QA test cases from a ticket, a spec or a pasted requirement: plans them, writes them, shares both for the member to read, then writes the cases into the connected test tool or the folder's repository. |
| `automation-script` | Authors a replayable automation test script (a Playwright spec, or a native desktop app's script through Cua Driver) for one test case, runs it for the verdict and heals it; also triages failing automated tests. |
| `api-script-generation` | Writes API tests from a ticket and its API documentation into the team's Test Project, in the project's own framework; the member reviews the scenarios first and the engine's run gives the verdict. |
| `manual-test-execution` | Runs manual test cases in the app with a person watching: one plan card, the member's yes, parallel cases in the Test run tab, then the report, bugs and result sync. |
| `business-analysis` | Writes or changes a spec, PRD, change proposal, user stories or acceptance criteria in the project's own methodology, asking only what the member alone can decide, and checks the result with its script. |
| `bug-report` | Writes a reproducible bug report: title, environment, steps, expected vs actual, evidence, severity and priority. |
| `retrieve-test-cases` | Lists every test case a tracker key holds (a case, a story, an Azure DevOps plan or suite, an Xray Test Set, Plan or Execution, a Zephyr Scale cycle or plan) by calling the connected app's own tools. |
| `test-bug-filing` | Files a bug for a failed test case in Jira, Azure DevOps, or Jira backed by Xray or Zephyr Scale, with the failing step's screenshot, through the permission ask. |
| `test-design-techniques` | The test design technique library the QA workflows share, with how to choose a technique per requirement. |
| `test-management-tools` | How Zephyr Scale, Xray, Azure DevOps Test Plans, Jira-only and TestRail model test cases, folders, suites, runs and links, and what a write puts into each. |
| `test-result-sync` | Syncs a finished manual run's results to the tool each case came from (Jira comments, Azure DevOps runs, Xray or Zephyr Scale executions) after one preview card and one ask per tool. |

## Keeping this repo up to date

`skills/` is generated from a checkout of the Velox app and never edited by hand. `baseline.json`
lists each skill (the folder it comes from in the app and a hash of what was exported) and the app
commit they came from.

- After an app release changes a built-in skill, run
  `node scripts/baseline.mjs sync --app <a checkout of the Velox app>` and commit the result. The
  checkout must have no uncommitted change in those skills. `sync` writes only `skills/` and
  `baseline.json`.
- `node scripts/baseline.mjs check` runs in CI on every pull request. It fails when `skills/` is not
  exactly what `baseline.json` says (a folder missing or extra, a changed or extra file, a symlink, a
  `SKILL.md` whose `name` is not its folder name or that is over the size the app accepts). With
  `--app <dir>` it also lists the built-in skills the app has since changed.
- `node --test scripts/baseline.test.mjs` tests the script. Node 24, no dependencies.

## Repository layout

```
velox-built-in-skills/
├── skills/<skill>/SKILL.md (+ references/, scripts/)   # generated exports, never edited by hand
├── baseline.json                                       # each skill's app folder and tree hash, the app commit
└── scripts/baseline.mjs                                # sync and check (tests: baseline.test.mjs)
```
