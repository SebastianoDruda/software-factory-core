# Planning in a chat

[Knowledge base](../../index.md) · [Features](../index.md) · [Planning](index.md)

**Type:** Reference · Answers: how does somebody plan a change with Claude Code or Codex instead of on Kobble's page, also from a phone?

A person can plan a change in a chat with their own coding agent. The `plan`
skill is the one way it goes, and `use-factory` leads to it. The talk is like
the one with [Doodle](doodle-and-expert.md): one question at a time, with
pictures, through the three parts of a plan (what it does, what people see,
behind the scenes). It ends with what they will get, and their yes makes the
card. The Expert is not part of it: it looks along only in
[an exploration](explorations.md).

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
