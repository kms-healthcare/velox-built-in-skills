# Experience-based techniques

Use them AFTER the specification-based ones, for what a requirement under-describes. A case they
produce is "suggested" when the requirement does not state its expected result: write
`<heuristic — needs confirmation>` and say "suggested" in Remarks.

## Error guessing (`error-guessing`)
List the faults this kind of feature usually has, then a case for each that is plausible here:
- double submit / the back button after submit; refresh mid-flow;
- concurrent edits of the same record by two users;
- an empty list, one item, exactly a page, a page + 1;
- a dependency slow or down (timeout message, retry, nothing half-saved);
- stale data after another role changes it; a deleted record still linked somewhere;
- time: midnight, month end, leap day, DST change, the user's vs the server's time zone;
- copy/paste with trailing spaces; the same value with different case.

## Checklist-based (`checklist-based`)
A team's or product's standing checklist (a definition of done, an accessibility checklist, a
release checklist) applied to the feature — one case per item that applies, citing the item.

## Exploratory charters (`exploratory`)
When a case would be too vague to script, write a CHARTER instead of steps in a case: "Explore
<area> with <resources> to discover <information>" (Elisabeth Hendrickson, *Explore It!*), time-boxed
in Remarks. Use sparingly in a saved set — a scripted case is what a test tool executes.

## Attacks (`attack-based`)
James Whittaker's input/output and data attacks (*How to Break Software*): force every error
message, force default values, overflow buffers, combine inputs, force invalid outputs, recompute
results, force a data structure to store too many/too few values. Useful for negative cases a
requirement only implies.

## Sources
ISO/IEC/IEEE 29119-4 (error guessing, experience-based testing); ISTQB CTFL v4.0;
Elisabeth Hendrickson, *Explore It!* (2013); James Whittaker, *How to Break Software* (2002).
