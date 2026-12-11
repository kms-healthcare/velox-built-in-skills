# Azure DevOps

The connector is `azure-devops`. A case is a **Test Case** work item; its key is the work item id
(`45678`). The project is the project NAME, remembered from the first read of the id.

| Kind | How it is told | What is read | Where it stops |
| --- | --- | --- | --- |
| Test case | Work item type `Test Case` | Itself | — |
| Test plan | A bare id whose type is `Test Plan` (or whose type was not read) | `list_ado_plan_cases` with the plan id (and `project` when you know it). If that tool is not offered: `testplan` `list_suites` for the plan, nested suites included, then `list_cases` for every suite | 10 pages per list, 200 cases |
| Test suite by URL | A pasted `…/_testPlans/define?planId=12&suiteId=34` (also `_testManagement`, `<org>.visualstudio.com`, an on-premises server) | `list_ado_suite_cases` with the URL. If that tool is not offered: `list_cases` for that plan and suite | 10 pages, 200 cases. `list_cases` is not recursive: cases that sit only on a child suite are not in a parent suite's list |
| Test suite by id | A bare id whose type is `Test Suite` | `list_ado_suite_cases` with the suite id (and project / plan when you know them). If that tool is not offered: `list_plans` (inactive plans too), then `list_suites` per plan until the suite is found, then `list_cases` | As above. A suite whose plan is not found says so and asks for its URL |
| Story, PBI, Requirement, Bug | A bare id whose type is none of the above (read it first so the type is known) | `list_ado_tested_by_cases` with the work item id (and `project` when you know it). If that tool is not offered: `wit_work_item` get with `expand: Relations`, and keep only `Microsoft.VSTS.Common.TestedBy-Forward` links (the cases it is `Tested By`). Parent, related items and files are not cases. A failed read is not 0 cases | 200 cases |

Pass a suite as its URL when the member has one: the URL gives the project and plan, a bare suite id
has to hunt for them.

## By hand

Read the id with `wit_work_item` (action get) so its type and project are known. A plan: call
`list_ado_plan_cases` with the plan id (and `project` when you know it) when it is offered; if it
is not, `testplan` `list_suites` (every suite in `children` too), then `list_cases` per suite,
following `continuationToken` until none, at most 10 pages. A suite: call `list_ado_suite_cases`
with the URL or the suite id when it is offered; if it is not, `list_cases` with project, planId
and suiteId. A User Story, Product Backlog Item, Requirement or Bug: call
`list_ado_tested_by_cases` when it is offered; if it is not, `wit_work_item` get with
`expand: Relations` and keep only `Tested By` (`Microsoft.VSTS.Common.TestedBy-Forward`) ids.
List ids, dedupe, and say a suite's child suites were not walked unless you walked them. Stop at
200 cases and say how many were left out. A failed listing is a message, never "0 test cases".

## Not read

- A work item query or WIQL, and a query-based suite given as a query: only a suite's own Test Plans
  URL or id is read.
- Cases that sit only on child suites of a suite given by URL.
