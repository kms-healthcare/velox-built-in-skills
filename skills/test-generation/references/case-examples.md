# Case examples: good and bad

Three pairs on a neutral subject, Acme Ledger's invoice export. A bad case is shown only so you
can tell it; never write one. Ids are as a source writes them (`<KEY> · AC3` as the story writes
it; `C-1` is derived, marked so); a value no source gives is `<per AC — TBD>`.

## Contents

- A boundary
- A permission
- A state

## A boundary

Source: `<KEY> · AC3`: an export holds at most 500 invoices; a larger selection is refused.

Good, the edge is named and the result is what a tester sees:

```markdown
### Add · TC-01 · [Boundary] - Export of exactly 500 invoices is accepted
Priority: High · Covers: <KEY> · AC3 · Technique: boundary-value-analysis

**Precondition:** 500 invoices are selected.

**Test Data:** Invoices selected = 500 (the limit); 501 is another case.

**Test Steps:**
1. Choose "Export".

**Expected Result:**
1. The export starts and the file lists 500 invoices.

**Remarks:** None

**Test Type:** Functional / Boundary

**SFDIPOT Category:** Data

**Mapping:** <KEY> › AC3

**Feature:** Invoice export
```

Bad, in a `text` fence so nothing parses it:

```text
Test Data: valid data
Test Steps: 1. Export a lot of invoices
Expected Result: the export works
```

What is wrong: a vague expected result and no value ("a lot", "valid data"); the edge is never named.

## A permission

Source: `<KEY> · AC5`: only a Finance role may export; any other role sees a message `<per AC — TBD>`.

Good:

```markdown
### Add · TC-02 · [Negative] - A Viewer role cannot export
Priority: High · Covers: <KEY> · AC5 · Technique: decision-table

**Precondition:** Signed in as a user with the Viewer role.

**Test Data:** Role = Viewer; message = `<per AC — TBD>`.

**Test Steps:**
1. Open the invoice list and choose "Export".

**Expected Result:**
1. The export is refused with the message `<per AC — TBD>` and no file is made.

**Remarks:** None

**Test Type:** Functional / Negative

**SFDIPOT Category:** Function · Interfaces

**Mapping:** <KEY> › AC5

**Feature:** Invoice export
```

Bad:

```text
Test Steps: 1. Try exporting as a normal user
Expected Result: shows "You do not have access" (the string the code has)
```

What is wrong: an invented value, and an expected result taken from the code, which is never the oracle.

## A state

Source: `C-1` (derived from the story, which numbers no criterion): a cancelled invoice is left out of an export.

Good:

```markdown
### Add · TC-03 · [Positive] - A cancelled invoice is not in the export
Priority: Medium · Covers: C-1 · Technique: state-transition

**Precondition:** Invoice A is Cancelled and invoice B is Paid; both are selected.

**Test Data:** Statuses = Cancelled, Paid.

**Test Steps:**
1. Choose "Export".

**Expected Result:**
1. The file lists invoice B only.

**Remarks:** None

**Test Type:** Functional / Positive

**SFDIPOT Category:** Data · Operations

**Mapping:** <KEY> › C-1

**Feature:** Invoice export
```

Bad:

```text
TC-04 [Positive] - A cancelled invoice is not exported, with Paid listed first
Covers: C-1 · same technique and same expected result as TC-03
```

What is wrong: a padded case with the same Covers, technique and expected result as TC-03: merge them into one, never write both.
