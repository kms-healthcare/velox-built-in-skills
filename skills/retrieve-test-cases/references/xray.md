# Xray

The connector is `xray`, Xray Cloud (`xray_graphql`). A case is a Jira issue of type Test; its key is
the Jira key. A Test Set, Test Plan and Test Execution are Jira issues too, so their keys look like a
story's: Xray itself says which one a key is.

| Kind | How it is told | What is read | Where it stops |
| --- | --- | --- | --- |
| Test | A Test issue | Itself (a Jira read) | — |
| Test Set | `list_xray_container_cases` finds it as a set (`getTestSets` if that tool is not offered) | Its `tests`, 100 per page by `start` until Xray's `total` | 3 pages, 200 cases |
| Test Plan | `list_xray_container_cases` finds it as a plan (`getTestPlans` if that tool is not offered) | Its `tests`, paged the same way | 3 pages, 200 cases |
| Test Execution | `list_xray_container_cases` finds it as an execution (`getTestExecutions` if that tool is not offered) | The tests of its `testRuns`, paged the same way | 3 pages, 200 cases |
| Story coverage | A Jira key none of the three finds | `list_xray_story_cases` with the key. If that tool is not offered: `getTests` over `issue in linkedIssues("ACME-200")`, 100 per page by `start` until Xray's `total` | 3 pages, 200 cases |

Each kind is its own query, so a tenant without one fails that kind alone. The container that finds
the key is the proof of what the key is: an Xray Test Set with no tests is still a Test Set. Xray
gets 10 seconds of the 30 an expansion has in all, so a slow tenant cannot starve the Jira lookup
after it.

## By hand

Call `list_xray_container_cases` with the key when it is offered — it probes set, plan and
execution, pages to the vendor total, caps at 200 and says the kind it proved. If it is not
offered, or it says the key is not a container: call `xray_graphql` with `getTestSets`,
`getTestPlans` or `getTestExecutions` and `jql: key = "ACME-88"`, asking
`tests(limit:100,start:$start){total results{jira(fields:["key"])}}` (a Test Execution: `testRuns`).
Repeat with `start` advanced by the rows read until `start` reaches `total`, at most 3 pages. For a
story: call `list_xray_story_cases` when it is offered; if it is not, `getTests` with
`linkedIssues` and `start`, paging to Xray's `total` the same way. Stop at 200 cases and say
what you did not page.

## Not read

- Xray Server/Data Center: its REST tool is not asked, so no container is listed there, only an
  Xray Cloud one.
- A test's steps: this lists keys. A cut at the cap is counted as left out.
