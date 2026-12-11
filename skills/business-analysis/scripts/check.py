#!/usr/bin/env python3
"""Check the artifacts a business-analysis run wrote, and the draft reply, before it reports.

    python3 -B check.py <project root> <artifact path>... [--report <file | ->]

The verdict on an artifact comes from this script, not from the model re-reading its own work.
One line per finding, then `RESULT: PASS` or `RESULT: FAIL (<n> problems)`.
Exit 0 = pass, 1 = at least one problem, 2 = usage error. Paths may be relative to the project root.
Python 3.8+, standard library only.

Whatever the library (OpenSpec, BMAD, Spec Kit, cc-sdd, any other, or none):
- a spec artifact gets Test Generation's own verdict on it: whether it can count every criterion
  (full coverage) or will only sample them, from a copy of its idiom scanner;
- an OpenSpec delta (openspec/changes/<change>/specs/<capability>/spec.md) also gets the structure
  checks Test Generation's OpenSpec reader depends on: it parses with the two patterns below and
  nothing else, so anything those patterns skip is silently lost;
- every artifact gets the open-decisions check (each decision held in one place).
--report <file> checks the draft reply for slash commands and skill ids, read from the project's
own skill and command folders, so any library's are caught; `--report -` reads it from stdin.
"""
import re
import sys
from pathlib import Path

# These two patterns are copied character for character from
# flue/src/sessions/test-generation/scenario-inventory.ts. A unit test compares them with that file,
# so change both sides together.
REQUIREMENT_PATTERN = r"^###\s+Requirement:\s*(.+?)\s*#*\s*$"
SCENARIO_PATTERN = r"^####\s+Scenario:\s*(.+?)\s*#*\s*$"

REQUIREMENT_RE = re.compile(REQUIREMENT_PATTERN)
SCENARIO_RE = re.compile(SCENARIO_PATTERN)

DELTA_PATH_RE = re.compile(r"(?:^|/)openspec/changes/([^/]+)/specs/([^/]+)/spec\.md$")
CHANGE_DIR_RE = re.compile(r"^(.*?(?:^|/)openspec/changes/[^/]+)(?:/|$)")
HEADING_RE = re.compile(r"^#{1,6}\s")
SECTION_RE = re.compile(r"^##\s+(.+?)\s*#*\s*$")
SCENARIO_ANYWHERE_RE = re.compile(r"^(#{1,6})\s+Scenario:")
REQUIREMENT_LOOSE_RE = re.compile(r"^###\s+Requirement\b")
WHEN_RE = re.compile(r"^[-*]\s+\*\*WHEN\*\*", re.IGNORECASE)
THEN_RE = re.compile(r"^[-*]\s+\*\*THEN\*\*", re.IGNORECASE)
GIVEN_RE = re.compile(r"^[-*]\s+\*\*GIVEN\*\*", re.IGNORECASE)
NORMATIVE_RE = re.compile(r"\b(?:SHALL|MUST)\b")
# Also BMAD's numbered and bold headings: `## 8. Open Questions`, `## **Open Questions**`.
OPEN_SECTION_RE = re.compile(r"^#{1,6}\s*(?:\d+[.)]?\s*)?(?:\*\*)?open\s+(?:questions?|decisions?)\b", re.IGNORECASE)
# A held decision is `[NEEDS CLARIFICATION: <text>]`; a checklist line that merely says the markers
# are gone (`- [x] No [NEEDS CLARIFICATION] markers remain`) is not one.
MARKER_RE = re.compile(r"\[NEEDS CLARIFICATION:[^\]\n]*\S[^\]\n]*\]")
MARKER_LABEL = "[NEEDS CLARIFICATION: ...]"

SECTIONS = ("ADDED Requirements", "MODIFIED Requirements", "REMOVED Requirements", "RENAMED Requirements")

# Test Generation's idiom scanner (flue/src/sessions/test-generation/spec-idiom-scanner.ts), copied
# pattern for pattern; an integration test runs both on the same documents, so change both together.
IDIOM_REQUIREMENT = re.compile(r"^#{2,4}\s+Requirement(?:\s+\d+)?\s*:\s*(.+?)\s*#*\s*$", re.IGNORECASE)
IDIOM_SCENARIO = re.compile(r"^#{2,6}\s+Scenario(?:\s+\d+)?\s*[:\u2014-]?\s*(.+?)\s*#*\s*$", re.IGNORECASE)
IDIOM_ACCEPTANCE = re.compile(r"^#{2,6}\s+Acceptance\s+Criteria\s*#*\s*$", re.IGNORECASE)
IDIOM_ANY_HEADING = re.compile(r"^(#{1,6})\s+(.+?)\s*#*\s*$")
IDIOM_CONTEXT = re.compile(r"requirement|user stor|acceptance criteria|scenario|use case|test case|criteria", re.IGNORECASE)
IDIOM_ID_BULLET = re.compile(r"^\s*(?:[-*+]\s+)?\*\*([A-Z]{1,8}-?\d{1,5})\*\*\s*[:.\s]\s*(.*)$")
IDIOM_NUMBERED = re.compile(r"^\s*(\d{1,4})[.)]\s+(\S.*)$")
FULL_COVERAGE_MIN_CRITERIA = 2

# A command is offered when `/word:word` or `/word.word` stands alone, or `/<name>` for a skill or
# command the project has. The look-behind keeps paths out: `openspec/changes/x`, `/Users/me`.
_BOUNDARY = r"(?<![\w/.~\\:-])"
COMMAND_RES = [
    re.compile(_BOUNDARY + r"/[A-Za-z][\w-]*:[A-Za-z][\w-]*"),
    re.compile(_BOUNDARY + r"/[A-Za-z][\w-]*\.[A-Za-z][\w-]*"),
]
NAMED_COMMAND_RE = re.compile(_BOUNDARY + r"/([A-Za-z][\w-]*)")
BACKTICKED_RE = re.compile(r"`([a-z0-9][a-z0-9_.:-]*)`")
# Where a project keeps the skills and commands an agent can be pointed at, per tool.
SKILL_DIRS = (".claude/skills", ".agents/skills", ".github/skills", ".cursor/skills", ".opencode/skills")
COMMAND_DIRS = (".claude/commands", ".cursor/commands", ".opencode/commands", ".github/prompts")
# A match that continues as a path (`/openspec/changes/x`) or ends as a file name
# (`openspec-notes.md`) is a path, not an offer.
FILE_EXT_RE = re.compile(r"\.(?:md|mdx|txt|json|jsonc|ya?ml|toml|ts|tsx|js|jsx|mjs|cjs|py|sh|html?|css|csv|log|lock|png|jpe?g|svg|pdf)$", re.IGNORECASE)


def is_path_like(match, line):
    after = line[match.end():match.end() + 1]
    return after == "/" or bool(FILE_EXT_RE.search(match.group(0).rstrip(".:-")))


class Findings:
    def __init__(self):
        self.lines = []
        self.problems = 0
        self._seen = set()

    def info(self, text):
        self.lines.append("INFO " + text)

    def fail(self, where, text):
        line = "FAIL %s: %s" % (where, text)
        if line in self._seen:
            return
        self._seen.add(line)
        self.lines.append(line)
        self.problems += 1


def read_text(path):
    return path.read_text(encoding="utf-8", errors="replace")


def check_delta(shown, text, capability, root, out):
    reqs = []  # name, line, section, body, scenarios[(name, line)]
    scen = None  # the open scenario: name, line, when, then, given
    req = None
    mode = None  # requirement | scenario | None
    section = None
    renamed = False

    def close_scenario():
        nonlocal scen
        if scen is None:
            return
        where = "%s:%d" % (shown, scen["line"])
        if scen["given"] and scen["when"]:
            out.info("%s:%d: GIVEN bullet in scenario \"%s\" alongside WHEN; allowed, but fold the precondition into WHEN if you can" % (shown, scen["given"], scen["name"]))
        if not scen["when"]:
            out.fail(where, "scenario \"%s\" has no `- **WHEN**` bullet" % scen["name"])
        if not scen["then"]:
            out.fail(where, "scenario \"%s\" has no `- **THEN**` bullet" % scen["name"])
        scen = None

    def close_requirement():
        nonlocal req
        close_scenario()
        if req is None:
            return
        where = "%s:%d" % (shown, req["line"])
        if req["section"] != "REMOVED Requirements":
            if not req["scenarios"]:
                out.fail(where, "requirement \"%s\" has no scenario" % req["name"])
            if not NORMATIVE_RE.search(" ".join(req["body"])):
                out.fail(where, "requirement \"%s\" has no SHALL or MUST in its text" % req["name"])
        req = None

    for number, raw in enumerate(text.splitlines(), 1):
        line = raw.strip()
        section_match = SECTION_RE.match(line)
        requirement_match = REQUIREMENT_RE.match(line)
        scenario_match = SCENARIO_RE.match(line)
        if section_match:
            close_requirement()
            section = section_match.group(1)
            mode = None
            renamed = renamed or section == "RENAMED Requirements"
            if section != "Purpose" and section not in SECTIONS:
                out.fail("%s:%d" % (shown, number), "\"## %s\" is not a delta section; the app reads only ## ADDED / MODIFIED / REMOVED / RENAMED Requirements" % section)
        elif requirement_match:
            close_requirement()
            req = {"name": requirement_match.group(1).strip(), "line": number, "section": section, "body": [], "scenarios": {}}
            first = next((r["line"] for r in reqs if r["name"] == req["name"]), None)
            if first is not None:
                out.fail("%s:%d" % (shown, number), "requirement \"%s\" repeats line %d; the same requirement name twice in one delta collides on Test Generation's join key (spec path + requirement + scenario)" % (req["name"], first))
            reqs.append(req)
            mode = "requirement"
            if section is None:
                out.fail("%s:%d" % (shown, number), "requirement \"%s\" is not under an ADDED / MODIFIED / REMOVED / RENAMED section" % req["name"])
        elif scenario_match:
            close_scenario()
            if req is None:
                out.fail("%s:%d" % (shown, number), "scenario \"%s\" is outside any requirement" % scenario_match.group(1).strip())
                mode = None
                continue
            name = scenario_match.group(1).strip()
            if name in req["scenarios"]:
                out.fail("%s:%d" % (shown, number), "scenario \"%s\" repeats line %d in requirement \"%s\"" % (name, req["scenarios"][name], req["name"]))
            else:
                req["scenarios"][name] = number
            scen = {"name": name, "line": number, "when": False, "then": False, "given": 0}
            mode = "scenario"
        elif SCENARIO_ANYWHERE_RE.match(line):
            close_scenario()
            level = len(SCENARIO_ANYWHERE_RE.match(line).group(1))
            out.fail("%s:%d" % (shown, number), "scenario heading has %d hashtags; it must be exactly four (####), or the app does not see it" % level)
            mode = None
        elif REQUIREMENT_LOOSE_RE.match(line):
            close_requirement()
            out.fail("%s:%d" % (shown, number), "malformed requirement heading; it must read `### Requirement: <name>`")
            mode = None
        elif HEADING_RE.match(line):
            close_scenario()
            mode = None if mode == "scenario" else mode
            if mode == "requirement":
                mode = None
        elif mode == "requirement" and line:
            req["body"].append(line)
        elif mode == "scenario" and scen is not None:
            if WHEN_RE.match(line):
                scen["when"] = True
            elif THEN_RE.match(line):
                scen["then"] = True
            elif GIVEN_RE.match(line) and not scen["given"]:
                scen["given"] = number
    close_requirement()

    scenarios = sum(len(r["scenarios"]) for r in reqs)
    out.info("%s: %d requirements, %d scenarios (capability \"%s\")" % (shown, len(reqs), scenarios, capability))
    if not reqs and not (renamed and re.search(r"FROM\s*:", text)):
        out.fail(shown, "0 requirements: the app parses nothing from this spec and drops its whole-spec coverage without saying so")


def scan_heading_idiom(text):
    """Requirement headings; criteria as scenario headings, or numbered lines under Acceptance Criteria."""
    requirements, criteria = [], 0
    current, in_acceptance = None, False
    for raw in text.split("\n"):
        line = raw.strip()
        req = IDIOM_REQUIREMENT.match(line)
        if req:
            current, in_acceptance = req.group(1).strip(), False
            requirements.append(current)
            continue
        if current is None:
            continue
        if IDIOM_SCENARIO.match(line):
            criteria += 1
            in_acceptance = False
        elif IDIOM_ACCEPTANCE.match(line):
            in_acceptance = True
        elif IDIOM_ANY_HEADING.match(line):
            in_acceptance = False
        elif in_acceptance and IDIOM_NUMBERED.match(line):
            criteria += 1
    return requirements, criteria


def scan_list_idiom(text):
    """ID-token bullets under any heading, or numbered items under a heading naming requirements."""
    requirements, criteria = [], 0
    heading, context, counted = None, False, False
    for raw in text.split("\n"):
        line = raw.strip()
        h = IDIOM_ANY_HEADING.match(line)
        if h:
            heading, context, counted = h.group(2).strip(), bool(IDIOM_CONTEXT.search(h.group(2))), False
            continue
        if heading is None:
            continue
        if not (IDIOM_ID_BULLET.match(line) or (context and IDIOM_NUMBERED.match(line))):
            continue
        if not counted:
            requirements.append(heading)
            counted = True
        criteria += 1
    return requirements, criteria


def scan_spec(text):
    """(requirements, criteria, idiom) the way Test Generation's scanSpecMarkdown counts them."""
    reqs, crit = scan_heading_idiom(text)
    if crit:
        return len(reqs), crit, "heading"
    lreqs, lcrit = scan_list_idiom(text)
    if lcrit:
        return len(lreqs), lcrit, "list"
    return (len(reqs) if reqs else len(lreqs)), 0, None


SPEC_NAME_RE = re.compile(r"spec|prd|requirement|stor(?:y|ies)|criteria", re.IGNORECASE)


def check_coverage(shown, text, out):
    """Test Generation's verdict on a spec in any library: full coverage, or sampled."""
    if not SPEC_NAME_RE.search(Path(shown).name) and not any(IDIOM_CONTEXT.search(h.group(2)) for h in map(IDIOM_ANY_HEADING.match, text.split("\n")) if h):
        return
    reqs, crit, _ = scan_spec(text)
    if reqs >= 1 and crit >= FULL_COVERAGE_MIN_CRITERIA:
        out.info("%s: Test Generation counts %d requirements and %d criteria: full coverage" % (shown, reqs, crit))
    else:
        out.info("%s: Test Generation cannot count its criteria (%d requirements, %d criteria), so it will only sample them: give each criterion an ID or a number (`- **AC-001**: ...`) without renaming the template's headings, or else keep the template and say in the report that Test Generation will read it only in part (references/writing.md)" % (shown, reqs, crit))


def decision_holders(path, root):
    """Where this artifact's change (or the artifact alone) holds open decisions."""
    rel = path.relative_to(root).as_posix() if _inside(path, root) else path.as_posix()
    change = CHANGE_DIR_RE.match(rel)
    base = (root / change.group(1)) if change else path.parent
    files = [path]
    if change:
        files += sorted(p for p in base.glob("*.md") if p.name != "open-decisions.md")
        files += sorted(base.glob("specs/*/spec.md"))
    files = list(dict.fromkeys(f for f in files if f.is_file() and f.name != "open-decisions.md"))
    candidates = [path.parent / "open-decisions.md", base / "open-decisions.md"]
    if path.name == "open-decisions.md":
        candidates = [path]
    file_held = next((c for c in candidates if c.is_file()), None)
    own = []
    for f in files:
        content = read_text(f).splitlines()
        markers = sum(len(MARKER_RE.findall(l)) for l in content)
        headings = sum(1 for l in content if OPEN_SECTION_RE.match(l.strip()))
        if markers:
            own.append((f, "%d %s markers" % (markers, MARKER_LABEL)))
        if headings:
            own.append((f, "%d Open Questions / Open Decisions sections" % headings))
    return file_held, own


def _inside(path, root):
    try:
        path.relative_to(root)
        return True
    except ValueError:
        return False


def show(path, root):
    return path.relative_to(root).as_posix() if _inside(path, root) else path.as_posix()


def check_open_decisions(path, root, out):
    file_held, own = decision_holders(path, root)
    if file_held is None and not own:
        return
    held = []
    if file_held is not None:
        held.append("%s" % show(file_held, root))
    held += ["%s (%s)" % (show(f, root), what) for f, what in own]
    out.info("%s: open decisions held in %s" % (show(path, root), "; ".join(held)))
    if file_held is not None and own:
        out.fail(
            show(path, root),
            "open decisions are held in both %s and %s; hold each decision in one place" % (show(file_held, root), ", ".join(show(f, root) for f, _ in own)),
        )


def project_names(root):
    """The skill and command names this project's tools can be pointed at, whichever library."""
    names = set()
    for rel in SKILL_DIRS:
        base = root / rel
        if base.is_dir():
            names.update(d.name for d in base.iterdir() if (d / "SKILL.md").is_file())
    for rel in COMMAND_DIRS:
        base = root / rel
        if not base.is_dir():
            continue
        for f in base.rglob("*.md"):
            stem = f.name[: -len(".prompt.md")] if f.name.endswith(".prompt.md") else f.stem
            names.add(stem)
            if f.parent != base:
                names.add("%s:%s" % (f.parent.relative_to(base).as_posix().replace("/", ":"), stem))
    return names


def check_report(shown, text, out, names):
    count = 0
    for number, line in enumerate(text.splitlines(), 1):
        offered = []
        for pattern in COMMAND_RES:
            offered += [m for m in pattern.finditer(line) if not is_path_like(m, line)]
        offered += [m for m in NAMED_COMMAND_RE.finditer(line) if m.group(1) in names and not is_path_like(m, line)]
        for command in dict.fromkeys(m.group(0).rstrip(".:-") for m in offered):
            out.fail("%s:%d" % (shown, number), "slash command \"%s\" offered; name what to do in words, not a command" % command)
            count += 1
        for m in BACKTICKED_RE.finditer(line):
            if m.group(1) in names and not FILE_EXT_RE.search(m.group(1)):
                out.fail("%s:%d" % (shown, number), "skill id \"`%s`\" offered; name what to do in words, not a skill" % m.group(1))
                count += 1
    if not count:
        out.info("%s: no slash command or skill id offered" % shown)


def check_artifact(arg, root, out):
    path = Path(arg)
    path = (path if path.is_absolute() else root / path)
    if not path.exists():
        out.fail(arg, "artifact does not exist")
        return
    if not path.is_file():
        out.fail(arg, "artifact is not a file")
        return
    rel = show(path, root)
    delta = DELTA_PATH_RE.search(rel)
    text = read_text(path)
    if delta:
        check_delta(rel, text, delta.group(2), root, out)
    elif path.suffix.lower() in (".md", ".mdx", ".txt") and path.name != "open-decisions.md":
        check_coverage(rel, text, out)
    check_open_decisions(path, root, out)


USAGE = "usage: check.py <project root> <artifact path>... [--report <file | ->]"


def main(argv):
    if "-h" in argv or "--help" in argv:
        print(USAGE)
        print("Checks each spec as Test Generation counts it (OpenSpec deltas also for the structure its reader parses),")
        print("where open decisions are held, and the draft reply")
        print("(--report <file>, or --report - for stdin) for slash commands or skill ids. Prints one line per finding, then RESULT: PASS or RESULT: FAIL (<n> problems).")
        print("Exit 0 = pass, 1 = problems found, 2 = usage error.")
        return 0
    report = None
    positional = []
    args = list(argv)
    while args:
        arg = args.pop(0)
        if arg == "--report":
            if not args:
                print(USAGE, file=sys.stderr)
                return 2
            report = args.pop(0)
        elif arg.startswith("--") and arg != "--":
            print("unknown option %s\n%s" % (arg, USAGE), file=sys.stderr)
            return 2
        else:
            positional.append(arg)
    if len(positional) < 2 and not (positional and report):
        print(USAGE, file=sys.stderr)
        return 2
    root = Path(positional[0])
    if not root.is_dir():
        print("project root %s is not a directory\n%s" % (root, USAGE), file=sys.stderr)
        return 2
    root = root.resolve()
    out = Findings()
    for arg in positional[1:]:
        check_artifact(arg, root, out)
    names = project_names(root)
    if report == "-":
        check_report("<stdin>", sys.stdin.read(), out, names)
    elif report is not None:
        rp = Path(report)
        if not rp.is_absolute():
            # relative to where the agent ran this, else to the project root like the artifacts
            rp = Path.cwd() / rp if (Path.cwd() / rp).is_file() else root / rp
        if rp.is_file():
            check_report(rp.as_posix(), read_text(rp), out, names)
        else:
            out.fail(rp.as_posix(), "report file does not exist")
    for line in out.lines:
        print(line)
    print("RESULT: PASS" if out.problems == 0 else "RESULT: FAIL (%d problems)" % out.problems)
    return 0 if out.problems == 0 else 1


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    sys.exit(main(sys.argv[1:]))
