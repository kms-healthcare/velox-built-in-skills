# Clarify: the one card

Read this before the card. Asked once, before the draft. A person answers it in a minute; guessing
wrong costs a rewrite.

## What goes on the card

- EVERY question of the round, on ONE card (`ask_user`, AskUserQuestion). Never one question at a
  time, never a second card for what you could have asked on the first.
- Each question has concrete options taken from what you read (the roles, limits and names the
  sources use), and free text allowed. "Don't know" is always an accepted answer.
- Preflight's questions (the methodology, a connector) are NOT on this card: they go on their own
  card during Ground, before this one, because the methodology must be installed and loaded first
  (`references/preflight.md`).
- Never print the questions in your reply and never answer them yourself.

## Which decisions count

A role, an approver, a threshold, a limit or a deadline the member did not state is a decision,
not a detail. It counts even when a README, an existing role or a similar spec makes one look
likely: a likely value is a guess. A value a source states is settled, so it is not asked.
Anything else that would change the artifact when answered the other way counts too: the scope,
who the user is, what happens on the refusal path.

Not on the card: what the member already said (this chat or the ticket), what you can read in the
project, and permission to write (the permission card does that, `SKILL.md`, step 4).

## After the answers

- Write each answer VERBATIM where the methodology keeps decisions, so no later step or fresh chat
  asks again: its decisions or clarifications section when its template has one (Spec Kit's
  `## Clarifications`, OpenSpec's `design.md` Decisions); else a `## Decisions` section at the end
  of the artifact's main file. The artifact states the settled value in the member's own words.
- "Don't know", or no answer: the decision is held, exactly as when nobody is here
  (`references/writing.md`, "Open decisions"): write the rest, leave out what depends on it.
- Before asking anything, look in those places: an answer already recorded there is never asked
  again, in this chat or the next.
- A later answer that changes an earlier one replaces it in place and is said in the reply.
