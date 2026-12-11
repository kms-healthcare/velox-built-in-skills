---
name: test-management-tools
description: Describes how the test tools Velox connects to model test cases, folders, suites, runs and links — Zephyr Scale, Xray, Azure DevOps Test Plans, Jira-only and TestRail. Covers what a write puts into each, what a "folder" means in each, how to read the cases a tool already holds for a ticket, and how a team imports the Test Generation workflow's CSV. Use when writing or reading test cases or results in a connected test tool, or when a skill (test-generation, test execution) says to.
---

# Test management tools

Velox reaches each tool through the app the member connected (Apps). Read with the app's own
tools freely. Write with the connector's tools, as the skill that asks for the write directs
(the chat's `test-generation` skill: write workers under one approval).

Which tools exist for a member depends on what they connected. Offer only those. Never assume
Zephyr or Xray. With no test tool connected, a chat's result is its `cases.md`; the CSV belongs to
the workflow.

| Tool (`tms`) | Connector | A case is | Project | Linked to the ticket by |
| --- | --- | --- | --- | --- |
| Zephyr Scale (`zephyr`) | `zephyr` | a test case `NN-T123` with steps | the Jira project key (`NN`) | Zephyr's issue link to the Jira issue |
| Xray (`xray`) | `xray` | a Jira issue of type Test, its steps in Xray | the Jira project key | a Jira "Tests" link to the story |
| Azure DevOps (`ado`) | `azure-devops` | a Test Case work item | the ADO project NAME | a "Tests" / "Tested By" link to the work item |
| Jira only (`jira`) | `atlassian` | a Jira issue of type Test, or a field of an issue | the Jira project key | an issue link to the story |
| TestRail | — | a case in a section | — | — (Velox does not write TestRail: the workflow's CSV is the way; a chat's result is `cases.md`) |

A ticket key gives the project, never the tool: `NN-123` could be Zephyr, Xray or Jira.

## Writing

How a case is created, updated and linked in each tool (the calls, their payloads, the field
formats, what the tool refuses) is in the tool's reference below. What a calling skill's own
case puts into those fields, and when it writes, is that skill's to say.

## What a "folder" means in each tool

| Tool | Where a case is filed | Named by | A case outside it |
| --- | --- | --- | --- |
| Zephyr Scale | a TEST_CASE folder, in a tree | its numeric `id`; the path is built from `parentId` | sits at the project root |
| Xray | the Test Repository, in a tree | its path (`/Payments/Refunds`) | sits at the repository root |
| Azure DevOps | a test plan's suite (static, requirement-based, query-based) | plan id and suite id | does NOT show in Test Plans |
| Jira only | — (no folder) | — | — |
| TestRail | a section of a suite | its section id | — |
| the CSV | — (the importer decides) | — | — |

So a workflow offers a folder only where the tool has one. A folder must exist before a case is
filed in it, unless the workflow's own save, or a rule or the member in a chat, says to create one.

## Reading the cases a tool already holds

Use these to find the cases already written for a ticket, before writing new ones. When
`read_linked_items` is in your tools, it reads every case a ticket (a cycle, a set) links, in
full, in ONE call; the per-key calls below stay for when it is not offered, and for the keyword
sweep:

| Tool | Cases linked to the ticket | A keyword sweep of the project |
| --- | --- | --- |
| Zephyr Scale | `zephyr_get_issue_link_test_cases` (`issueKey`) gives the keys; then `zephyr_get_test_case` and `zephyr_get_test_case_steps` per key | `zephyr_get_test_cases` (`projectKey`, optionally `folderId`, `limit: 1000`, paged by `startAtId`), matching titles |
| Xray | the story's issue links of type "Tests", from Jira's get-issue tool; steps from Xray | Jira search: `project = NN AND issuetype = Test AND summary ~ "<word>"` |
| Azure DevOps | the work item's "Tested By" relations | a work item query for Test Cases whose title contains the word |
| Jira only | the story's issue links to Test issues | Jira search, as for Xray |

A keyword match is a candidate, not a certainty: read it before deciding it covers anything.

## Per-tool detail

Read with `read_skill_file` (skillId `test-management-tools`):
- `references/zephyr.md`
- `references/xray.md`
- `references/azure-devops.md`
- `references/jira.md`
- `references/testrail.md`
- `references/csv-import.md`

## Results and runs (test execution)

- Zephyr Scale: a test cycle holds test executions (`NN-E…`); each execution has a status and
  per-step results.
- Xray: a Test Execution issue holds test runs; statuses PASSED / FAILED / TODO / EXECUTING.
- Azure DevOps: a test run with results per test point of a suite.

Record a result only for a case that was actually executed, with the evidence the workflow asks.
