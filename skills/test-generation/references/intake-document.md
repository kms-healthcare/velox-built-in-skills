# Intake: a document or pasted text

## The `Source:` line of `cases.md` (`case-file.md`)

- A document in the working folder (Markdown, Word, PDF): `Source: spec <file>`.
- Text pasted or attached in the chat: `Source: text <a short name>`. Use the same title each
  time for the same requirement: it names the `test-cases/<source>/` folder, and a second run
  finds the first run's files there.

## What to read

- Prefer a section titled acceptance criteria, requirements, rules or business rules. Then use
  the examples and tables: a table of inputs and outcomes is a decision table already.
- Read the whole document once before numbering anything. A later section often narrows an
  earlier rule.
- A document that is mostly a design (screens, flows) gives labels and paths, not criteria.
  Number only what it says MUST be true.
- When the text is too vague to test (no observable outcome): `criteria.md`, "Nothing to test
  yet". When only part of it is, write what is testable and list the rest as gaps.
- A document that numbers or tags its own requirements: each is a unit to count
  (`criteria.md`, "Count the source").
- A folder of documents: the requirement documents first; the others refine labels and values.

## Labels and values

Quote UI labels and messages exactly as the document writes them. When the document does not
name a label you need, read the product itself: the code in the working folder, or the running
app when it is open. Otherwise the label is a placeholder. Never invent it.
