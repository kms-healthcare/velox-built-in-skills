---
name: retrieve-test-cases
description: How to list every test case a tracker key holds — a case, a story or ticket, an Azure DevOps plan or suite, an Xray Test Set, Plan or Execution, a Zephyr Scale cycle or plan — by calling the connected app's own tools the way the Manual Test Execution session does. Use when another skill or the member needs the cases behind a key, before running, reading, covering or reporting on them. Not for running cases, not for writing cases, and not for reading a case's steps.
---

# Retrieve the test cases an id holds

A member hands you what they have: one case, a user story, a plan, a suite, a cycle, a set. You
list the cases by calling the connected app's own tools, and the small listing tools the
reference names, following the reference for that tracker. There is no `retrieve_test_cases`
wrapper around the session's expander: do not look for that tool, and do not ask the Manual
Test Execution session's expander to run. The session still lists keys in code for its own
form (`expandTestKey`); this skill is how the chat does the same work.

For a single case, a Jira issue's links, or a Zephyr issue-link lookup, call the app's own
tool. For a walk the existing tools make long or error-prone (paging to a vendor total,
recursing Azure DevOps child suites, listing a Zephyr cycle or plan), call the small tool the
reference names when it is offered; if it is not offered, follow the By hand steps on the
app's own tools.

## The list you produce

After the calls, you hold:

| You have | Meaning |
| --- | --- |
| the cases | Every test case key, once, in the order the ids were given, then each container's own order. Never a container key or a story key. |
| the count | How many case keys you hold. |
| left out | How many more the tracker holds than you listed (a cap or a page you did not reach). 0 means nothing was left out. |
| a breakdown | One row per id: the app and kind it turned out to be, the cases it added, how many it left out, and a note when the kind was not the one the member said. For a Zephyr plan, say which cycle each case came from. |
| a message | An id that could not be listed, or cases left out. None when all is well. |

## Process

1. `read_skill_file` the reference for the tracker (`references/ado.md`, `references/jira.md`,
   `references/xray.md`, `references/zephyr.md` — skillId `retrieve-test-cases`). A Jira-shaped
   key with no pin may belong to more than one (see below).
2. Call the tools that reference names — the small listing tool first when it is offered, else
   the app's own tools with the arguments it names, paging to the vendor's total as it says.
   Dedup keys across ids, first seen first. A cap or a page you stop at is counted and said
   (200 cases per cycle or other expansion; a flattened plan can therefore list more than 200
   in all). Do not invent a key.
3. An id the tools could not list (they erred, timed out, answered nothing, or answered something
   that is not a list) is a message, never "0 test cases" and never "that container is empty". An
   empty container you did list is empty; a failed listing is not.
4. Kinds the reference names under **Not read** are not walked, even when a connected tool could
   accept them. Say they are not read and ask for a key the session does read.

## What the answer means

- **Every case.** A caller that runs cases (Manual Test Execution) runs every listed case key.
  Other callers use the keys; they do not start a run.
- **Left out.** When any were left out, say how many ("200 listed from this cycle, 50 left out")
  and ask how to go on before anything starts on the partial list.
- **Not a failed listing as empty.** See process.
- **Do not guess** kinds that are Not read (JQL, WIQL, Xray Server/DC, a Zephyr `-E` or folder,
  Squad).

## Which integration

| The id looks like | Read |
| --- | --- |
| A work item id or a Test Plans URL | `references/ado.md` |
| A Jira-shaped key `ACME-200` and no pin | Try in this order, first that lists cases wins: Zephyr issue links, Xray containers and coverage, Jira's own links (`references/zephyr.md`, `references/xray.md`, `references/jira.md`) |
| An Xray Test Set, Plan or Execution, or Xray is pinned | `references/xray.md` |
| `ACME-T12`, `ACME-R15`, `ACME-P3`, or Zephyr is pinned | `references/zephyr.md` |

## When the apps' tools are not offered

If the tracker is not connected, not offered to this chat, or its reads need the member's yes,
say that and list nothing for those ids. Do not invent cases. `read_linked_items` reads bodies
into a file; it is not this listing.

## Callers

- **Manual Test Execution** (`manual-test-execution`, its plan step): loads this skill, lists
  every case behind the member's keys, draws the plan card from those keys and runs EVERY one.
- Other workflows (Test Generation, Business Analysis) may load it for the keys. They never
  start a manual run.
