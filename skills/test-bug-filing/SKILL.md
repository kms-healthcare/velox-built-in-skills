---
name: test-bug-filing
description: File a bug for a failed test case from the chat — from a finished manual run's "Run finished" message, or from a test the member describes — then create, attach the failing step's screenshot and link in Jira, Azure DevOps, Xray-backed or Zephyr Scale-backed Jira through the permission ask, the fields and links by the team's bug rules. Use when the member asks to file, raise or log a bug for a test case; the manual-test-execution skill loads it after a run. Do not draw a BUG DRAFT card or ask "Create this bug in <tool>?". Not in the Manual Test Execution Review desk, which files its bugs with its own controls.
---

# Filing a bug for a test case

## Contents
- Where the bug goes
- The rules, first
- The fields
- The tool's recipe
- The write

In the Manual Test Execution Review desk, do not use this skill: the desk files its bugs with its
own controls.

Load the `bug-report` skill (`load_skill`) for the field order: title, environment,
preconditions, steps, expected, actual, evidence, reproducibility, severity and priority.
Everything comes from the "Run finished" message — the case's key, title and result, every step
with its Actual, each step that did not pass with its Expected and its screenshot as
`@file:<caseId>/step-NN.png`, the environment and the times. A later "Screenshots changed"
message (the member replaced a step's screenshot on the finished run) wins for the steps it names:
attach and name its file for that step instead of the one "Run finished" gave. With no run in this chat (the
member describes the failure), the fields come from what the member said and the case's own
ticket, and there is no screenshot to attach. Never invent a field; a missing one is "unknown" or
asked for.

When the member asks to file, raise or log a bug for a test case, file it. Do not draw a BUG DRAFT
card, and do not ask "Create this bug in <tool>?". The member's request in the chat is the
go-ahead to write. A permission ask may still appear when a tool is Needs approval.

## Where the bug goes

The bug goes where the case lives — never ask where:

- A Jira case → Jira: the project of the case's story, else the project of the case key's prefix.
- An Azure DevOps Test Case → the run's project (no run: the Test Case's project).
- An Xray case → an Xray case is a Jira issue, so its bug is a JIRA bug (the Jira recipe): the
  project of the case's story, else the project of the Test key's prefix.
  Jira (Atlassian) must be connected; if it is not, say so and write nothing.
- A Zephyr Scale case → a Zephyr Scale case is a test case in a Jira project, so its bug is a JIRA
  bug (the Jira recipe): the project of the case's story, else the project of
  the case key's prefix (`ACME-T12` → ACME). Jira (Atlassian) must be connected; if it is not, say so
  and write nothing.

## The rules, first

BEFORE filing, call `read_mte_bug_rules` with `connector`, the tool the case came from
(`atlassian` for Jira, `azure-devops`, `xray`, `zephyr`). It answers the team's and the member's bug rules
for that tool, then the defaults the Manual Test Execution Review files bugs by: the default links,
the summary and description template, and the fields. A rule wins over a default, item by item;
the defaults win over the `bug-report` skill's own wording.

- Fields: every field the rules or defaults set — Priority, Severity, RCA and the like — each
  only when the project has it (its create metadata lists it). Write each value as the tracker
  lists it in that field's allowed values; a value with no match in the list is asked for, with
  options from the list.
- When a required field is asked, say which rule set set each value ("Severity Major · default").
- Attachment: the first failed or blocked step's screenshot, the `@file:` reference "Run
  finished" gives for it (or the newer "Screenshots changed" file for that step); later
  screenshots are named, not attached.

## The fields

Read the create metadata FIRST (the recipes below) and ask for any required field nothing
fills, then file. Do not draw a BUG DRAFT card, and do not ask "Create this
bug in <tool>?". The fields are project, type, priority, the rule fields, links, the attachment,
the Summary, and the Description in the rules' template (else the `bug-report` order —
environment, steps, expected, actual, evidence, reproducibility). The attachment is the file
name (step-03.png); say it is attached only once the tool confirmed it.

## The tool's recipe

Read the recipe of the tool the bug goes to with `read_skill_file` (skillId `test-bug-filing`)
before filing: `references/jira.md` (Jira, and an Xray case's Jira bug),
`references/xray.md` (an Xray case: what it adds to the Jira recipe), `references/zephyr.md`
(a Zephyr Scale case: what it adds to the Jira recipe) or `references/ado.md` (Azure DevOps).

## The write

After any missing required fields are answered, create the bug, attach the screenshot, make each
link, and read the result back: ONE write per turn, each after the previous one answered — never
two writes in the same turn, because an Allow once answers only the last call that was held, so a
held pair asks twice. Honor the tool's permission ask (Allow once / Always allow / Deny) for the
create and for each write that needs approval. Each Jira `createIssueLink` call has its own Needs
approval ask unless the link tool is set to Always allow. If the create is refused, attempt no
attachment or link. If the attachment fails, keep the bug and say it was not attached. If a link
fails, keep the bug and name the missing links. "Created" only for what the tool confirmed:
"Created ACME-140 in Jira: Bug, linked to test VEL-126 (Relates) and story ACME-88." — then ONE
next step.

Never put a credential, a parameter value or a token in a bug.
