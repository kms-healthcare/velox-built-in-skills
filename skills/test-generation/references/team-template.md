# Rules and templates: where to look, and who wins

The plan's shape, the case file's format, each case's body and where a case is written are
DEFAULTS of this skill. Anything above them in "Who decides" (SKILL.md) replaces the item it
names, and nothing else.

## Where an item comes from

Do not hunt for rules. A rule with no app tag is already in your instructions, in the order the
system gives them; one too long to inline is named by its handle: read it with `read_rule`. A
rule tagged only for another kind of session (the Test Generation workflow's own tag) does not
reach this chat: when the member says such a rule exists, ask them to paste it. A
rule tagged with an app arrives with the first result of that app, so read from the
destination's tool (the existing cases, its folders) as soon as the destination is known: at
Apply at the latest, when the member picks it. The member says the rest in the chat.

## The Knowledge Hub

When `ask_team_knowledge` is in your tools, ask it before planning, in two calls sent in the
same message as your first reads:
- the team's rules, asked in exactly these words (the Hub answers this question from its
  cache): "What are this team's rules, canonical terminology, conventions and test case
  templates for writing test cases?"
- what it knows of this feature: decisions, known defects, existing coverage, with the
  source's key or name in the question and the feature's main nouns in its `context`.

The Hub's answer ranks below the rules and the project's instructions and above this skill's
defaults. Write its terms and formats exactly as it gives them, and ask the rules question
again when you write the cases if its answer is no longer in view. An empty answer is said as
"nothing on record"; a Hub that cannot be reached is said as such. Neither is filled in.

Name in the plan reply which source set the format (`planning.md`).

## The destination, when nothing names it

Where the cases go is the member's decision. When no rule, memory, the Knowledge Hub or the
request names it (or which work item type is a test case), find the candidates and ask:
- The candidates: the connectors connected in this chat that can hold a test case (Zephyr
  Scale, Xray, Azure DevOps, Jira; where a tool has work item types, the project's types meant
  for a test case, `test-management-tools`), and the folder's repository when its remote is on a
  connected code host (a file of cases in a folder of it, `delivery.md`).
- Then ask which AFTER `cases.md` is approved, at Apply, even with one candidate: one
  `ask_user` of its own that also takes the project when nothing names it (a source with no
  ticket key names none) and the folder (`case-in-tool.md`, `delivery.md`). Planning never asks
  it. A tool that already holds cases linked to the source is the likely one: offer it first.
  Nobody here: write to none, and name the candidates in the report.
- None: `cases.md` is the result.

Once the member has picked, offer in one line to remember the choice (`remember`), so the next
run starts from it.

## A template is written as it is

The engine no longer reads a case, so a team's template is not fitted into the nine sections.
Write it as it is:

| The source sets… | You write |
| --- | --- |
| a case body (its own headings, a Gherkin body, a table) | every case's body in that shape, below the `###` heading and the meta line |
| a title format (`TC_<Module>_<NNN> - …`, `<Story> \| <behaviour>`) | the `###` heading's title in that format, copied character for character; you name the source with the plan |
| extra fields (Component, Test Level, Owner) | the fields where the template puts them; otherwise one `Label: value` line each in Remarks |
| a priority scale (P1–P4, Critical/Major/Minor) | the meta line's `Priority` in the team's own words |
| a different file format for `cases.md` (or `plan.md`) | that format. The script you write at apply (`delivery.md`) is written for it |
| a destination (a custom field of the story, another tool) | the destination you name with the plan, and the workers' tasks (`delivery.md`) |

What stays in every case file, so the member can read it and a script can cut it: one case per
`###` heading with its meta line, unless the source sets another way to tell cases apart. An
item the source does not name keeps the lower source's, defaults included.

## When the source is unclear or conflicts

- A rule that contradicts a team rule: the team rule stands. Say so when you share the plan.
- A template you cannot follow (a language you cannot write, a field with no source value):
  someone here: ask before `cases.md` is written; nobody here: decide, and say what you decided
  in the report.
- A template given after the cases are written: rewrite every case in it, not only the next.
- Never invent a template. With no source, the defaults stand.
