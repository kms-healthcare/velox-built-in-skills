# Zephyr Scale

The connector is `zephyr`: Zephyr Scale (the SmartBear MCP server), not Zephyr Squad. The key's
letter after the project says what it is, and the tracker enforces it: `ACME-T12` a test case,
`ACME-R15` a test cycle, `ACME-P3` a test plan, `ACME-E12` a test execution.

| Kind | How it is told | What is read | Where it stops |
| --- | --- | --- | --- |
| Test case | `-T` | Itself | — |
| Test cycle | `-R` | `list_zephyr_cycle_cases` with the cycle key. If that tool is not offered: `zephyr_get_test_executions` for the cycle, last execution per case, 1000 per page by `startAtId`; each execution's case key comes from its `testCase` link | 10 pages, 200 cases per cycle |
| Test plan | `-P` | `list_zephyr_plan_cases` with the plan key (each case is tagged with the cycle it came from). If that tool is not offered: `zephyr_get_test_plans` for the project (paged until the plan is on a page) names the cycles it links; `zephyr_get_test_cycle` gives each cycle's key; each cycle is then listed as above | 5 pages of plans, 200 cycle keys, then each cycle's own cap of 200 (a plan of three full cycles can list 600 cases) |
| Story or Jira issue | A Jira key `ACME-200` | `zephyr_get_issue_link_test_cases` for the issue | What the tool lists |

A plan holds no cases of its own. The MTE session shows a plan's cycles first and lists each cycle at
the member's next Continue, so each case keeps the cycle it came from (Sync's default destination).
In the chat, follow the cycles to their cases in this listing so the plan card can be
drawn once; record and say the originating cycle on each case, and do not drop it. The session
itself is unchanged. A cycle that could not be listed is said in the message and the others still
count. A listing that failed (the tool erred, timed out or answered nothing) is a message, not
"this ticket links nothing".

## By hand

Cycle: call `list_zephyr_cycle_cases` with `{ cycle: ACME-R15 }` when it is offered. If it is
not: `zephyr_get_test_executions` with `testCycle`, `onlyLastExecutions: true`, `limit: 1000`,
repeating with `startAtId` from `nextStartAtId` until none; the case key is in the execution's
`testCase.self` URL (`…/testcases/ACME-T12/…`). Stop at 200 cases per cycle and say how many were
left out. Plan: call `list_zephyr_plan_cases` with `{ plan: ACME-P3 }` when it is offered (it
keeps the originating cycle on each case). If it is not: `zephyr_get_test_plans`, find the key,
then `zephyr_get_test_cycle` for each cycle id, then list each cycle and keep the cycle key on
every case. Story: `zephyr_get_issue_link_test_cases` with `issueKey`.

## Not read

- A test execution key (`-E`, such as `ACME-E12`): `containerFromKeyShape` does not classify it, the
  resolve has no dedicated refusal (a folder URL does), and a pasted test-execution URL is not
  reduced to a key. `zephyr_get_test_execution` exists and accepts `ACME-E12`, but the session does
  not call it; its reply carries `testCase.id`, not the `-T` key. Do not list it.
- A Zephyr Scale folder page (`…/testCases?folderId=123`): the session does not walk a folder (the
  resolve refuses it and asks for a cycle or case keys). The connected MCP accepts `folderId` on
  its test-case list, but this listing still does not walk one. Ask for the cycle key or the case
  keys.
- Zephyr Squad: only Scale is connected.
