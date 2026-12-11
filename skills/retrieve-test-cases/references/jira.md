# Jira

The connector is `atlassian`. A case is a Jira issue whose type reads as a test (`Test`, `Test
Case`); its key is the issue key. Xray and Zephyr Scale keep their cases as Jira issues too, so a
Jira-shaped key is also asked of them (see their references).

| Kind | How it is told | What is read | Where it stops |
| --- | --- | --- | --- |
| Test issue | The issue's own type matches `test` and is not a container type | Itself | — |
| Story, task, epic, bug, any non-test type | The type the issue states (`Story`, `Epic`, …) | The issue with its sub-tasks and issue links: those whose own type matches `test` | The issue's own links and sub-tasks only |
| Test Set, Test Plan, Test Execution | The type names a container | Handed to Xray | See `references/xray.md` |

A link with no issue type is skipped, and a linked Bug, Epic or duplicate is never a case: a story is
not expanded into its bug list. A team whose cases are an issue type that does not say "test" in its
name is not found. An epic is not expanded by Epic Link or `parent`; a saved filter or a JQL string
is not a kind the session lists.

For a Jira-shaped key with no tracker pinned, every connected tool is asked in this order and the
first that lists cases answers: Zephyr Scale's issue links, Xray's containers and coverage, then
Jira's own links. A story whose cases live in two tools lists only the first tool's.

## By hand

Read the issue with `summary`, `issuetype`, `subtasks` and `issuelinks` asked for BY NAME (the
default fields carry neither links nor sub-tasks). Keep the sub-tasks and linked issues whose type
contains "test". Do not list a link of any other type.

## Not read

- A saved filter, a filter URL or a JQL string: no listing walks one.
- An epic's children by Epic Link or `parent`: only the epic's own links and sub-tasks are read.
