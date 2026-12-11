# TestRail

- **Case:** a case in a SECTION of a suite, in a project. Sections nest.
- **Velox does not write TestRail.** Nothing in Velox creates a TestRail case. For a TestRail
  team, the Test Generation workflow's result is its CSV, imported with TestRail's own CSV import
  (`references/csv-import.md`). A chat has no CSV: with no TestRail connector, its `cases.md` is
  the result. Say this up front, before any work, so nobody expects a write.
- **Import:** point the user at TestRail's own CSV import and the columns in
  `references/csv-import.md`. Do not describe TestRail's import screens: Velox has not read them.
