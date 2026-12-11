# Status: where a feature stands

For a member who comes back to a feature, or asks where it is. It reads and reports; it changes
nothing and writes nothing. One screen.

## 1. Find the feature

Find where the artifacts live: look in the project for the methodology's folders
(`openspec/changes/<change>/`, the feature folder, its output folder; "Where to look" in
`references/preflight.md`). Do not choose, install or initialize anything, and do not open
preflight's card. Several features: match the
one the member named; when it is still unclear, ask which on one card. None: say there is nothing
yet, and the next step is to start the work.

## 2. Inventory

One row per artifact the feature has: the proposal or brief, the spec or PRD, the stories and tasks,
a mockup or diagram, the file that holds open decisions. For each: that it exists, and when it
last changed. Note which artifacts the methodology expects next and does not have yet.

Run the check script over what exists, for the verdict instead of a guess:
`python3 -B <this skill's folder>/scripts/check.py <project root> <each artifact>` (`SKILL.md`,
step 5), and name every problem it reports.

## 3. Open decisions

List every decision still held, where the methodology holds them (`[NEEDS CLARIFICATION` markers,
an Open Questions section) or in `open-decisions.md`. Say who is needed to settle each one when
a source names them.

## 4. What is older than its source

Flag an artifact older than the thing it comes from:
- a spec older than its ticket or page (read the ticket through its connector, `references/intake.md`;
  a comment or edit after the spec was written may have changed the requirement);
- a spec or story older than the proposal or brief it derives from;
- stories older than their spec.
Say what changed in the source when you can read it, and that the artifact may not reflect it.

## 5. Say it

Three lines, in plain words:
- **Where you are:** what exists and how far it goes ("the proposal and the spec are written; the
  stories are not").
- **What is open or older:** the held decisions, and what is stale, or "nothing".
- **Next step:** ONE, in plain words, with a one-line reason ("settle who approves a refund, then
  write the stories"). Never a tool id, a slug or a slash command.

Nobody is here: the same report, no question.
