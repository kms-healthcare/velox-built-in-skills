# Velox's CSV

Columns, in order: Action, Priority, Title, Precondition, Test Data, Test Steps, Expected Result,
Remarks, Test Type, Category, Mapping, Feature. UTF-8 with a byte-order mark (so Excel opens it as
UTF-8); Test Steps and Expected Result hold numbered lines inside their cell, one expected result per
step, in the same order. Action is always `add` for a chat-generated set.

It is the same file Test Generation's own "Export CSV" writes, so a mapping a team already set up in
its test tool's CSV importer takes it unchanged. Velox does not describe any tool's import screens:
point the user at their tool's own CSV import and these columns, never at steps you have not read in
that tool's documentation.
