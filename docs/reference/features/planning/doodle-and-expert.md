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

Doodle's tools: `card`, `arrange` (arrows, put away, bring back),
`look`, `ask`, `write_plan`, `run_app`, `call_expert`, `park` (another idea
as a signal), `send` and `drop`. It reads the product, searches
earlier explorations and, when a decision depends on a fact, the web, with
general words that never name the product, a customer or its data.

**Kobble holds only the promises**, in tools that refuse saying why: what a person wrote, drew or added is never changed or removed by
an agent; no version is lost; a card cannot reach the page, the sign-in or the
network; a running app is ready only when every address on its card opened and
works; only a person sends or drops.

## The Expert

A member of the talk. Nothing in the code makes it look by itself: when it
looks unasked is said in the description at the head of its `SKILL.md`
(before the first sketch, after a way was picked, when the app runs), which
Doodle reads with its `call_expert` tool; a team changes it there. The team
asks it with "@Expert …". It posts **one point**, resting on an established
principle it brings itself (its name, its words and a page to read it up), or
nothing.
The point shows what goes wrong, what it would change, and **Do it**,
**Leave it**; Do it has the Expert change the board itself
([the Expert does its point](expert-does.md)). Every Do it and Leave it is
logged (`kobble/reviewers/decisions.json`) and may become a **house rule** the
team confirms (Settings › AI models). Doodle takes no turn for a point; it
hears of it with the team's next words.
