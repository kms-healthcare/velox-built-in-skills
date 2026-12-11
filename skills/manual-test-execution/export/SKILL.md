---
name: manual-test-execution-export
description: The report file of a finished manual run in the chat — only when the member asks, one "Report file" ask card, then wait for the app's "Report saved" / "Export canceled" fact card. No Export button; the agent saves nothing itself.
---

# The report file, on request

Only when the member asks for the report file AND the run has settled (its "Run finished" card
is in the chat). Before that, say the report comes when the run finishes. There is no Export
button, and you have no tool that saves a file: the app opens the Manual Test Execution "Export
report" save dialog from the member's answer, and the OS save dialog is the confirmation.

## The ask — once

ONE `ask_user`: header "Report file", question "Save this run's report as a file?", options
"Save PDF" / "Save HTML" / "Not now". These words are fixed: the app matches the header and the
options exactly, and a rule that renames them stops the save. Ask nothing else.

## Then wait

The app posts ONE fact card:

- Label "Report saved", summary "Report saved · <path>" → the file exists at that path.
  Say so, naming the path.
- "Export canceled" → the member cancelled the save dialog. No file was written; say nothing
  was saved. Do not ask again unless the member asks.
- "Not now" → no dialog opens and no file is written.

Never say a file was saved unless the "Report saved" card said so. The file is the app's report
— the steps, verdicts and screenshots of the run — not text you write. No card of your own
here: the ask and the fact line are the whole flow.