# Planning in a chat

[Knowledge base](../../index.md) · [Features](../index.md) · [Planning](index.md)

**Type:** Reference · Answers: how does somebody plan a change with Claude Code or Codex instead of on Kobble's page, also from a phone?

A person can plan a change in a chat with their own coding agent. The `plan`
skill is the one way it goes, and `use-factory` leads to it. The agent works
by [Doodle's](doodle-and-expert.md) own guide and example cards: every upgrade
copies them into the skill (`install-skills.ts`), so the two stay the same,
and a team's own `factory/doodle/` and `factory/memory/` hold in both. The
skill says only what differs: an HTML file instead of the board, no Expert,
and how the plan becomes a card. The talk ends with what they will get, and
only their yes to that makes the card.

The first rule in `AGENTS.md` says that a wish in a chat is planned first and built
there only when the person says so. It is there because a skill is only read
when the agent picks it, and one real session didn't: it asked one round of
questions and started to build.

It took the place of two ways that overlapped: four fixed steps in `plan`
(product, UX/UI, architecture, testing), and an open talk without pictures in
`use-factory`. A card planned in the four steps works as before.

## From a phone

Claude Code's Remote Control shows a session of the computer on a phone. The
talk, the board and the card are the same, since everything runs on the
computer, which has to stay on.

- **Pictures** are one HTML file in `factory/scratch/` that changes during the
  talk and opens in the browser at the computer. Nothing goes on the web unless
  the person asks. A phone on the same Wi-Fi can open it while the agent serves
  that one folder; anywhere else the chat shows small text sketches.
- **A running prototype** can be clicked only at the computer; the page shows
  pictures of it.
- **Start in plain words** ("Plan with me: …"). `/plan` may start Claude
  Code's own plan mode instead of the skill.
