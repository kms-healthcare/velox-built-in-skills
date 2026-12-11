# A case in the tool: what goes where, and the link

How one case of `cases.md` (the default format, `case-file.md`) becomes a case in the test tool,
and how it is tied to its source. The tool's own calls, ids, limits and paging are the shared
skill `test-management-tools` (its reference for the tool). A rule or a team template that sets
another mapping, field or link replaces the item it names here.

## Contents
- What goes where
- The link to the source
- Writing, updating, retiring
- The folder

## What goes where

| `cases.md` | Zephyr Scale | Xray | Azure DevOps | Jira (a Test issue) |
| --- | --- | --- | --- | --- |
| the `###` title, without its `<Action> · <Key> ·` label | `name` | `summary` | `System.Title` | `summary` |
| `Priority` | `priorityName`: the project's own name for it, resolved before the swarm | the project's priority name | the project's priority | the project's priority name |
| what the case verifies (one or two sentences, from the title, Feature and Mapping) | `objective`, first | the description, first | `System.Description`, first | the description, first |
| `**Precondition:**` | `precondition`, and nothing else | a labelled line of the description | a labelled line of the description | a labelled line of the description |
| `**Remarks:**`, `**Test Type:**`, `**SFDIPOT Category:**`, `**Mapping:**`, `**Feature:**` | labelled lines of `objective` | labelled lines of the description | labelled lines of the description | labelled lines of the description |
| `**Test Type:**` and `**SFDIPOT Category:**`, each value | `labels`, one label each | the project's Test Type / label field, when it has one | `System.Tags` | labels |
| the source label `src-<source>` | `labels` | a Jira label | `System.Tags` | labels |
| `**Test Steps:**` + `**Expected Result:**` | one step per numbered step: description ↔ expectedResult | one manual step each: action ↔ result | one `<step>` each in `Microsoft.VSTS.TCM.Steps`: action ↔ expected | labelled lines of the description |
| `**Test Data:**` | the `testData` of the step that uses it | the Data of the step that uses it | with the step that uses it | a labelled line of the description |

- Step N goes with expected result N, one step each. Never one text blob, and never the steps
  repeated in the description.
- Test Data that is anything but "None" lands on the step it drives: a table-driven case puts
  each variant row on its step, written readably (`Role: Viewer; Expected: …`), not as a raw
  table row.
- Labelled lines are written in the field's own format (`test-management-tools` says which is
  HTML, which takes Markdown and which takes Jira markup), never markdown `**bold**` in a field
  that does not render it. In an HTML field, `<`, `>` and `&` are escaped, or a placeholder such
  as `<per AC — TBD>` vanishes from the page.
- `Covers` and `Technique` stay in the file; `Mapping` carries the criterion into the tool.
- The source label marks every case this skill writes with where it came from: `src-` and the
  `<source>` of `test-cases/<source>/` with each `.` and `_` made `-` (`src-PAY-1428`,
  `src-refunds-spec`). The next run finds the case by it, linked or not (`existing-cases.md`).
  A case updated or retired keeps its labels and gains this one.
- A field the team adds (a `Label: value` line in Remarks) goes to that field when the tool has
  one by that name; otherwise it stays in Remarks.
- A team template's body is written as it is: its sections go where its own names say, and what
  has no field becomes a labelled paragraph.

## The link to the source

| Tool | How the case is tied to the ticket |
| --- | --- |
| Zephyr Scale | its issue link to the Jira issue, which takes the issue's NUMERIC id: resolve it before the swarm and put it in every task |
| Xray | a "Tests" issue link from the Test to the story: a Jira edit, so the task declares `atlassian` too |
| Azure DevOps | a "Tests / Tested By" link to the requirement work item |
| Jira (a Test issue) | an issue link to the story ("Tests" when the project has that type) |

A spec or a pasted text has no ticket: no link, and `Mapping` names the source. An update keeps
the links the case has. The worker reads the link back and says in its summary what the case is
linked to, or why it is not: a case saved but not linked is not done.

## Writing, updating, retiring

- **An `Add` entry**: you check before the swarm, from the cases you already read
  (`existing-cases.md`), that none has its title; a duplicate is no Add. The worker is told so
  and does not search the folder.
- **An `Update` entry**: the case its key names, in place, never a new one. The worker reads it
  by its key first: when its title is not the one the plan names, it writes nothing and answers
  `needs_input`. Its fields are set again, its steps are REPLACED as the tool's reference says
  (never appended after the old ones), its links are kept.
- **A `Delete` entry**: the case its key names is retired, never deleted, after the same read by
  key. It is renamed "[Obsolete] <its title>"; a rule on how the team retires a case (a status, a
  folder) is applied on top of the rename, and replaces it only when it says so.
- **The apps a task declares** are every app its write touches: the test tool's connector, and
  `atlassian` too when the title, a Jira field or the link is a Jira edit (Xray Cloud).
- **Fields a rule sets** (a component, a custom field) are set on every case the rule covers.
- After the write, the worker reads the case back and reports its key.

## The folder

Where the tool has folders, the member or a rule may name one by path or by id. Find it among the
project's folders; when nothing names one, propose the best fit at Apply, in its
`ask_user` (`delivery.md`), never in the plan's questions. Whenever you name a folder to the
member, write its full path with the id after it: `/Test/Sub-folder/PAY-1428 (id 1001)`, never
the id or the last name alone. Use a folder that exists, create none unless asked, and give the
worker the path and its id. In Azure DevOps the place is a test plan and suite: named by a rule
or the member (asked with the destination when it is open), written into every task, and the
case added to it (`test-management-tools`).
