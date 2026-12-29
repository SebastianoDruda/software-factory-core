# Doodle and the Expert

[Knowledge base](../../index.md) · [Features](../index.md) · [Explorations](explorations.md)

**Type:** Reference · Answers: how do Doodle and the Expert work, and how does a team change them?

## How they work, and changing it

Doodle and the Expert are each a few readable files (`packages/skills/doodle/`,
`packages/skills/expert/`): how it works (`SKILL.md`), its tools, its pages and
example cards. A project's own in `factory/doodle/` or `factory/expert/` wins,
file by file, and an upgrade never touches it. `docs/our-way.md` in each is
where a team says how it wants things ("Start with Tech.", "No Expert before I
ask."), or tells Doodle.

Three pages of `docs/` always hold. `think-further.md`: two or three really
different ways, ideas of its own, one at a time, and Product, Tech and UI/UX all
covered before the hand-off is offered; small changes stay small.
`remember.md`: where what is decided in a talk is kept
([the shared memory](../everywhere/shared-memory.md)). The `plan` skill works
from the same files, so a talk in a chat goes the same way.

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

Doodle speaks first, then works: what it knows or understood stands in the chat
after a few seconds, and only what is new comes after. A card is on the board as
soon as Doodle begins to write it, with its title and **Doodle is drawing…**,
where the finished one will stand; a card that is changed glows meanwhile. With
Codex the card comes once it is finished.

`drawing.md` is the third: drawings look like a page of a product team's plan, in the product's own look,
and somebody who never built software understands them alone. What the team asks
picks the kind: a real screen, how things fit together, steps, what is kept, or
one example from start to end; `cards/` has one of each. For a real screen,
Doodle is told the pictures the factory took of the app (the newest 120
in `factory/runs/`), each with its caption or its card's title
(`product-screens.ts`), and starts from the newest one of that page.

Drawings are for finding the way and for what happens behind the scenes. Once
the way is clear and a screen people already have changes, or it depends on how
good an AI's answers are, Doodle shows the running app instead of drawing again.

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
exploration's own. It is a tool, not `software-factory card list`, because
Doodle's shell has no sign-in for GitHub. An exploration started from Signals carries the
card Sieve found (`foundCard` in `exploration.json`), told to Doodle in its
first turn.

**Kobble holds only the promises**, in tools that refuse saying why: what a person wrote, drew or added is never changed or removed by
an agent; no version is lost; a card cannot reach the page, the sign-in or the
network; a running app is ready only when every address on its card opened and
works; only a person sends or drops.

## The Expert

A member of the talk, in its violet box. It may try things in a copy of its own,
with Doodle's access, changes nothing the team looks at, and it
never posts a message with buttons of its own
([decision 1177](../../decisions/1177-the-expert-asks-one-question-at-a-time.md)).
It looks:

- **along**, after each answered question and each new or changed drawing, in
  the background; it speaks only when something would really go wrong;
- **once over the whole plan**, before what the team will get is first shown
  ([sending it to be built](hand-off.md));
- **when asked**: **What does the Expert think?** under **Not sure?**,
  **Ask the Expert** on every card of the board (always in sight), its face at
  a part of the plan, or "@Expert …" in words
  (Doodle's `call_expert`). A press adds no message in the person's name, and
  while it looks its face moves beside **The Expert is looking** (on a card,
  the card glows).

**What it finds** is kept in the exploration's `expert.json`, each finding with
what became of it. A real choice is **one question that the Expert asks**: one
box with its face and name, what it noticed in at most two short sentences,
**Why?**, the question, the answers, and a quiet **Let Bolt decide**. Doodle
asks it, with `ask` naming the finding; what has one clear answer it fixes
and says in a line. Asked under Doodle's own question, the Expert only says
what it thinks there, under Doodle's answers, so there are never two sets of
answers.

**Why?** opens the page written with the finding: what happens, what each
answer costs, and how it knows, as the HTML of a card, with links to a card
(`card:card-3`, the board moves there), a ticket (`ticket:12`), a page of the
docs or a web page it read.

When it looks is said in the description at the head of its `SKILL.md`, which
a team changes, with `docs/our-way.md` for how it wants things. House rules a
team confirmed before stay (Settings › AI models); the Expert proposes no new
ones. Older explorations show the Expert's points as they were, without
buttons.
