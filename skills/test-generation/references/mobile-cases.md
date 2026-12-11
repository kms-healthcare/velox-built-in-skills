# Mobile cases (I SLICED UP FUN)

For a requirement that is about a mobile app: iOS or Android, gestures, orientation, device
settings, connectivity. Everything in `case-file.md` holds. What changes is a second pass.

## Two passes

- **Pass 1** is the requirement as for any other source: criteria, negatives, boundaries,
  SFDIPOT.
- **Pass 2** walks the 12 I SLICED UP FUN categories, in order. They are in the shared skill
  `test-design-techniques`, `references/heuristics.md` ("I SLICED UP FUN").

Keep the two passes apart, so that Pass 2 can be accounted for: no category is skipped silently.
Judge each one against THIS feature's screens, flows and data:

| The category here is… | Decision |
| --- | --- |
| deterministic and regression-critical (rotation keeps state, force-kill then relaunch, a permission denied) | a scripted case, with the standard body |
| high-variability or combinatorial (real user scenarios, flaky-network combinations, interruption timing) | an exploratory charter |
| not relevant to this feature | N/A, with a one-line reason said with the plan. No case |

A category may split: Interruptions can be a scripted "survives an incoming call" case plus a
timing charter. When unsure, choose N/A and give an honest reason.

**An exploratory charter** uses the same nine sections: the mission frames the Precondition;
each area to explore is one open step with its own `<heuristic — needs confirmation>` line under
Expected Result (steps and results stay 1:1); Remarks carry "Time-box: <duration>".

**Known defects.** When `ask_team_knowledge` is in your tools, ask it for the known bug patterns
of this feature area around interruptions and network transitions. When a note overlaps a
planned scenario, keep the scenario and add to its Remarks: "Overlaps known defect pattern … —
verify the fix still holds".

## What changes in the cases

- **Every Pass 2 case is a suggested case**, and its title carries the category:
  `[Interruptions] - …`.
- **Both classifications go INSIDE `**SFDIPOT Category:**`**, each I SLICED UP FUN value
  prefixed: `**SFDIPOT Category:** Function · I SLICED UP FUN Network`. Each value becomes its
  own label in the tool, so an unprefixed `Network` would be mistaken for an SFDIPOT factor. A
  Pass 1 case carries its SFDIPOT factor only. Do NOT add a tenth section or an
  `**I SLICED UP FUN Category:**` header: it is lost in the tool.
- **Priority.** Pass 1 cases keep theirs. High: an interruption or backgrounding that loses data
  or crashes; a store-compliance blocker. Medium: degradation on a network transition; platform
  or OS differences. Low: ergonomics observations and charters, unless the area is known to be
  high-risk.

With the plan and in the report, give a coverage matrix in plain text: every Pass 1 SFDIPOT
factor and all 12 categories, each marked Covered, Exploratory only, or N/A with its reason. A
category marked Covered has at least one case behind it.

## Example body (a scripted Pass 2 case)

Title: `[Interruptions] - An incoming call during payment keeps the entered card details`

```
**Precondition:** The app is open on the Payment screen with card details entered, on a phone that can receive calls.

**Test Data:** Card number = <per AC — TBD>

**Test Steps:**
1. Receive an incoming call and answer it.
2. End the call and return to the app.

**Expected Result:**
1. The app moves to the background without an error.
2. The Payment screen shows the entered card details unchanged <heuristic — needs confirmation>.

**Remarks:** Suggested coverage — needs confirmation: the requirement does not state what an interruption keeps. TBD: the test card number.

**Test Type:** Functional / Positive

**SFDIPOT Category:** Function · I SLICED UP FUN Interruptions

**Mapping:** MOB-310 › AC-2

**Feature:** Mobile checkout
```
