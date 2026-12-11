# API cases (POISED)

For a requirement that is about an API: an endpoint, a request and response, status codes, a
webhook, a contract. Everything in `case-file.md` holds. What changes:

- **The sweep is POISED instead of SFDIPOT.** The six axes and the seed list of API heuristics
  are in the shared skill `test-design-techniques`, `references/heuristics.md` ("POISED"). An
  axis with no requirement behind it is skipped: name the skipped axes in the report. Do not
  invent a case to fill an axis.
- **The classification goes INSIDE `**SFDIPOT Category:**`**, each value prefixed with `POISED`:
  `**SFDIPOT Category:** POISED Parameters · POISED Error`. Each value becomes its own label in
  the tool (`POISED-Parameters`, `POISED-Error`), and a bare second value such as `Data` would
  read as the SFDIPOT factor. Do NOT write a `**POISED Category:**` header: a tenth section is
  lost in the tool. A team's own label scheme replaces this.
- **Same-pattern parameter negatives are ONE table-driven case.** Its Test Data lists:
  parameter | invalid or missing value | expected HTTP status | the expected error message,
  verbatim.
- **A positive response's schema check belongs inside the happy-path case.** A separate Output
  case is for a different scenario: the error body's structure, an empty result's shape,
  pagination cursors, an absent field.
- **A case from the seed list is a suggested case.** When you are unsure whether a seed applies
  to THIS endpoint, include it as suggested rather than drop it silently.
- **Priority.** High: any security case and the core positive paths. Low: benign
  optional-parameter defaults, pagination edges. The rest is Medium.

In the report, add the POISED breakdown (P / O / I / S / E / D counts), the suggested count apart
from the total, and the skipped axes.

## Example body

```
**Precondition:** An API client with a valid token for tenant A.

**Test Data:** GET /payments/{id} with the id of a payment owned by tenant B.

**Test Steps:**
1. Send the request with tenant A's token.

**Expected Result:**
1. The response is 403 or 404, and the body names no tenant-B data.

**Remarks:** None

**Test Type:** Security

**SFDIPOT Category:** POISED Security

**Mapping:** PAY-2001 › AC-4

**Feature:** Payments API
```
