# Risk-based prioritization

Risk decides ORDER and PRIORITY, never whether a stated criterion is covered.

## Risk = likelihood × impact
- **Likelihood** that it fails: new or changed code, complex logic (many conditions, states),
  integrations, concurrency, a history of defects here, unclear requirements.
- **Impact** if it fails: money or data loss, security or privacy, legal/compliance, many users
  or a critical journey blocked, no workaround.

| | Low impact | High impact |
| --- | --- | --- |
| **High likelihood** | Medium | High |
| **Low likelihood** | Low | Medium (High for security, money, data loss) |

A case's `priority` follows its risk: security and data-integrity cases are High; the core
positive path of a criterion is High; error handling, boundaries and interoperability are
Medium; cosmetic and rarely used options are Low.

## A product risk list
When a requirement is large, list the risks first (one line each: what could go wrong, why it is
likely, what it costs), rate them, and let the High ones lead the case order. In a report, name
the risks with no case and why (a gap, or out of scope).

## PRISMA (when a team uses it)
Erik van Veenendaal's product risk method: stakeholders score likelihood (technical factors) and
impact (business factors) per item; the product risk matrix's quadrants set test depth.

## Sources
ISTQB CTFL v4.0, risk-based testing; ISO/IEC/IEEE 29119-1/-2 (risk-based test process); Erik van
Veenendaal, *The PRISMA Approach* (2012).
