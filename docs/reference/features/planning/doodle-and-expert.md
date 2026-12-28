# Doodle and the Expert

[Knowledge base](../../../index.md) · [Reference](../../index.md) · [Features](../index.md) · [Explorations](explorations.md)

**Type:** Reference · Answers: how do Doodle and the Expert work, and how does a team change them?

## How they work, and changing it

Doodle and the Expert are each a few readable files (`packages/skills/doodle/`,
`packages/skills/expert/`): how it works (`SKILL.md`), its tools, its pages and
example cards. A project's own in `factory/doodle/` or `factory/expert/` wins,
file by file, and an upgrade never touches it. `docs/our-way.md` in each is
where a team says how it wants things ("Start with what happens behind the
scenes.", "No Expert before I ask."), or tells Doodle.

Doodle's instructions hold `SKILL.md`, `tools.md` and the pages of `docs/`
whole. An example card in `cards/`, a team's own too, is only named there,
with what its first comment says it is for; the files are written to
`factory/scratch/guides/doodle/`, where Doodle opens one when it helps. Of
each product they hold its packages and, from `BLUEPRINT.md` and the pages it
links to, the opening words, **What must always work** and **Libraries**; its
other parts are named with the file, to open when the talk needs one
(`doodle-files.ts`). A drawing shows how it will be, with
[one circle](sketch-notes.md) on what is new; what could go wrong is said in
the talk.

Doodle's tools: `card`, `arrange` (arrows, put away, bring back),
`look`, `ask`, `write_plan`, `run_app`, `call_expert`, `park` (another idea
as a signal), `send`, `drop` and `team_cards`. It reads the product, searches
earlier explorations and, when a decision depends on a fact, the web, with
general words that never name the product, a customer or its data.

Before it draws, plans or asks, Doodle looks whether the team's board has it
already, and says so: the card's number and column, what it covers and what is
missing, then whether to drop the exploration or go on with the rest. It never
drops by itself. `team_cards` (`team-cards.ts`) reads the board fresh: every
open card and the latest done ones by title, or one card in full, without the
exploration's own. It is a tool, not `software-factory card list`, because a
Codex turn has no network. An exploration started from Signals carries the
card Sieve found (`foundCard` in `exploration.json`), told to Doodle in its
first turn.

**Kobble holds only the promises**, in tools that refuse saying why: what a person wrote, drew or added is never changed or removed by
an agent; no version is lost; a card cannot reach the page, the sign-in or the
network; a running app is ready only when every address on its card opened and
works; only a person sends or drops.

## The Expert

A member of the talk, in its violet box. Nothing in the code makes it look by
itself: when it is called is said in the description at the head of its
`SKILL.md` (a way that is hard to undo or could go wrong unnoticed, or when
asked), which Doodle reads with its `call_expert` tool; a team changes it
there. The team asks it with "@Expert …". It posts **one point** or nothing
([decision 1125](../../../decisions/1125-an-exploration-is-a-short-talk.md)).

Closed, a point is the Expert's name and a short title. Opened, it is two
sentences (what happens, what it would do), then **Do it**, **Leave it** and
**Why?**. The why is free text in its own words, with an example or a small
drawing when that helps, and links: to a card (`card:card-3`, the board moves
there), a ticket (`ticket:12`), a page of the docs or a web page it read. It is
written with the point. Do it has the Expert do what the second sentence says
([the Expert does its point](expert-does.md)). Every Do it and Leave it is
logged (`kobble/reviewers/decisions.json`) and may become a **house rule** the
team confirms (Settings › AI models). Doodle takes no turn for a point; it
hears of it with the team's next words. Points from before, with a rule, steps
or a preview, still open.
