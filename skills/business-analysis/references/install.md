# Installing a spec methodology into the project

## Contents
- When to use this
- Rules for every install
- OpenSpec
- BMAD Method
- GitHub Spec Kit
- cc-sdd
- After the install
- When a step fails

## When to use this

Read this when the project has no methodology and one is to be set up: the member, a team rule or
memory named one, the machine already has one (its CLI on PATH, or user-level skills), or the
member picked one on the card (OpenSpec, BMAD Method, GitHub Spec Kit, cc-sdd).

- A methodology the member, a team rule or memory names: install it, no card.
- A methodology the machine already has: initialize it into the project, no card.
- Nothing named and nothing on the machine: the card decides.
- Nobody in the chat: nothing is installed or initialized.

## Rules for every install

- Run from the project root. Every command below is project-local (`npx` / `uvx`), never global:
  do not run `npm i -g`, `uv tool install` or `pip install`.
- The shell has no keyboard. Close stdin (`</dev/null`) and give the command a timeout
  (180 s; the first run downloads the tool). A command that waits for an answer is a failure:
  stop it, never guess the answer for the installer.
- Pick the tool id by the agent that is running: Claude Code (or Velox on Claude), GitHub Copilot,
  or Cursor. The tables below give the id for each. Another agent: run the tool's own `--help`
  (listed per section) and take its id; do not guess.
- Installs write files, so they go through the permission mode like any command. Never pass a flag
  that overwrites existing files (`--force`, `--overwrite force`, `--yes` on cc-sdd) unless the
  member said yes to overwriting after you listed the files that would change, or the check in
  that methodology's section found none of its files (then nothing can be overwritten).
- Do not install a second methodology on top of one the project already has.
- `npx` that fails with `EPERM` on `~/.npm` (Velox's Claude sandbox cannot write it; npm then
  suggests `sudo chown`): run the same command once more with its cache in a writable folder,
  `npx -y --cache "${TMPDIR:-/tmp}/npm-cache" <package>@<version> ...`. Never `sudo`, never
  `chown`. Measured: the OpenSpec init then exits 0 with the same files.

## OpenSpec

Verified with `@fission-ai/openspec` 2.2.0, exit 0. Pinned below; bump it deliberately, after
re-running the probe, never by switching to `@latest`.

```bash
npx -y @fission-ai/openspec@2.2.0 init --tools <id> --scope project --no-animation . </dev/null
```

Initializing with the machine's own CLI: run `openspec --version` and `openspec init --help`. If
`--scope` is not listed (1.15.0 has none), the CLI is older and the `npx` form above is
the one to use; if the member wants the machine's version, run the form that works with it
(there `init` is already project-local):

```bash
openspec init --tools <id> --no-animation . </dev/null
```

| Agent | `<id>` |
| --- | --- |
| Claude Code | `claude` |
| GitHub Copilot | `github-copilot` |
| Cursor | `cursor` |

Why each flag (`init --help`): `--tools <tools>` "Configure all, none, or a comma-separated list
of tool IDs"; `--scope <scope>` "global (this machine, for every project) or project" - always
pass `project` where the flag exists; `--no-animation` "Show a static welcome screen"; the trailing `.` is the
`[path]` argument. `--force` ("Auto-cleanup legacy files without prompting") is not needed on a
plain project; do not add it.

Creates: `openspec/config.yaml`, `openspec/specs/`, `openspec/changes/archive/`, and 7 skills in
`.agents/skills/` (`openspec`, `openspec-propose`, `openspec-explore`, `openspec-apply-change`,
`openspec-archive-change`, `openspec-sync-specs`, `openspec-update-change`). With `claude`,
`.claude/skills/<name>` are symlinks to those. Check: `openspec/config.yaml` exists and
`.agents/skills/openspec-propose/SKILL.md` exists. Its summary line says "Setup complete".
Start with the `openspec-propose` skill: it carries the spec format.

## BMAD Method

Verified with `bmad-method` 6.12.4, exit 0 (pinned; bump deliberately).

```bash
npx -y bmad-method@6.12.4 install --directory . --modules bmm --tools <id> --yes </dev/null
```

| Agent | `<id>` |
| --- | --- |
| Claude Code | `claude-code` |
| GitHub Copilot | `github-copilot` |
| Cursor | `cursor` |

Why each flag (`install --help`): `--directory <path>` installation directory; `--modules`
comma-separated module ids (`bmm` is BMad Method; core is added automatically); `--tools`
"Required for fresh non-interactive (--yes) installs", ids from `--list-tools`; `-y, --yes`
"Accept all defaults and skip prompts where possible". Do not add `--action update` on a
project that already has `_bmad/` without the member's yes.

Creates: `_bmad/` (core, bmm, config, scripts), an empty `_bmad-output/` (where its documents
go), and 29 skills at `.claude/skills/bmad-*` (Claude Code) or `.agents/skills/bmad-*`
(Copilot, Cursor). Copilot also gets `.github/agents/bmad-agent-*.agent.md`. Check: `_bmad/`
exists, and `bmad-help` is under the skills folder named above. The output says "BMAD is ready
to use!". Start with the `bmad-help` skill; for requirements the agents are `bmad-agent-analyst`
and `bmad-agent-pm`, and `bmad-product-brief` / `bmad-prd` write the documents.

## GitHub Spec Kit

Verified with the `specify` CLI built from `main` of github/spec-kit (it reported
`1.4.5.dev0`), exit 0. That is a moving branch, not a pin: no tag was verified, so it tracks
`main`. To pin, take a release tag (`git+https://github.com/github/spec-kit.git@<tag>`) only
after re-running the probe with it. It needs `uv`, and Git for the clone.

```bash
uvx --from git+https://github.com/github/spec-kit.git specify init --here --non-interactive --integration <id> --script sh --ignore-agent-tools </dev/null
```

| Agent | `<id>` | Skills folder |
| --- | --- | --- |
| Claude Code | `claude` | `.claude/skills/` |
| GitHub Copilot | `copilot` | `.github/skills/` |
| Cursor | `cursor-agent` | `.cursor/skills/` |

Why each flag (`specify init --help`): `--here` "Initialize project in the current directory";
`--non-interactive` "Never prompt... fail instead of hanging"; `--integration` the agent;
`--script` "sh, ps, or py" (`sh` on macOS and Linux, `ps` on Windows); `--ignore-agent-tools`
"Skip checks for coding agent tools". Without `--non-interactive` the agent choice is a menu.

On a project that already has files this command exits 1 ("Current directory is not empty and
--non-interactive was set"). Then add `--force` after `specify init`: it merges and "may overwrite
existing files". Add it only after checking that none of `.specify/` or `speckit-*` in the
skills folder above exists, or with the member's yes after you list what would change.

Creates: `.specify/` (memory, scripts, templates, workflows, integrations) and the skills
`speckit-constitution`, `-specify`, `-clarify`, `-plan`, `-tasks`, `-analyze`, `-checklist`,
`-implement`, `-converge` in the folder above. It was run in a folder that was
already a git repo; run it there. Check: `.specify/` and `<skills folder>/speckit-specify/SKILL.md` exist.
Start with `speckit-constitution`, then `speckit-specify`.

If the command fails because `~/.cache/uv` is not writable (Velox's Claude sandbox blocks it),
point uv's cache at a writable folder for that one command, which worked the same way
(exit 0, same files):

```bash
UV_CACHE_DIR="${TMPDIR:-/tmp}/uv-cache" uvx --from git+https://github.com/github/spec-kit.git specify init ...
```

If the sandbox also blocks the network or the clone, this is a failure: see the last section.

## cc-sdd

Verified with `cc-sdd` 3.1.0, exit 0 (pinned; bump deliberately).

```bash
npx -y cc-sdd@3.1.0 --<flag> --lang en </dev/null
```

| Agent | `<flag>` | Skills folder | Memory file |
| --- | --- | --- | --- |
| Claude Code | `--claude-code-skills` | `.claude/skills/` | `CLAUDE.md` |
| GitHub Copilot | `--github-copilot-skills` | `.github/skills/` | `AGENTS.md` |
| Cursor | `--cursor-skills` | `.cursor/skills/` | `AGENTS.md` |

Why each flag (`--help`): `--agent` / the alias flags select the agent; `--lang <ja|en|...>`
the language of the templates (use the member's language when it is in the list);
`--overwrite <prompt|skip|force>` default `prompt`, and "In non-TTY environments, prompt mode
falls back to skip". So the plain command is already safe: it writes new files and skips any
that exist. Do not pass `--yes` ("prompt -> force") or `--overwrite force` without the
member's yes. Do not pass `--overwrite skip` together with `--yes`: that run wrote 0 of 50
files. `--dry-run` prints the plan without writing; use it first if the folder has an
existing `CLAUDE.md` / `AGENTS.md`.

Creates: the skills folder above (33 to 36 `kiro-*` skills such as `kiro-discovery`,
`kiro-spec-init`, `kiro-impl`, `kiro-review`), `.kiro/settings/` (templates and rules), and
the memory file. Check: the output says "50/50 files written" (or 53/53), and
`<skills folder>/kiro-spec-init/SKILL.md` exists. If it says "0/... written, ... skipped",
nothing was installed: those files already exist; tell the member. An existing `CLAUDE.md` or
`AGENTS.md` is kept, so the methodology's notes are not added to it. Start with
`kiro-discovery` or `kiro-spec-init`; the specs it writes go under `.kiro/specs/`.

## After the install

1. List the files you checked and show them to the member in one line.
2. Load the new skill by name from the skill list. Installed skills may not appear until the
   next session; then read its `SKILL.md` with the file tools at the path above and follow it.
3. Say in the report which methodology was installed and where its documents go. From then on
   the project HAS a methodology, so the next chat finds it in preflight and asks nothing.
4. Do not commit. The member reviews the new folders first.

## When a step fails

Say which step failed and why, in plain words:

- The download failed (no network, a proxy, a registry that refused): the install did not start.
- The command was refused or needs approval the permission mode did not grant: nothing ran.
- `uvx` could not write its cache: try the `UV_CACHE_DIR` form once.
- `npx` could not write `~/.npm` (`EPERM`): try the `--cache` form once (Rules, above).
- The command asked a question or hung until the timeout: stop it. Do not retry with other flags
  and do not answer for the installer.
- `uv`, `node` or `npx` is missing: say which.

Then give the member the exact command, with the right id filled in, to run in their own terminal
from the project folder, and ask one question: wait while they run it, or follow the project's
own document convention for now (`references/preflight.md`). Do not report the methodology as
installed until the check files exist.
