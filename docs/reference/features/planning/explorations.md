# Explorations

[Knowledge base](../../../index.md) · [Reference](../../index.md) · [Features](../index.md)

**Type:** Reference · Answers: how does the team think an idea through with Doodle, and how is it sent to be built?

## What it does

Explorations (`/planning`) are where the team works out what to build from
an idea: **one open talk** beside a board, with no stages and no order
([decision 0985](../../../decisions/0985-explore-is-one-open-talk.md)).
**Doodle** is the coach: it draws whatever helps on the board, asks one
question at a time and says what it would do when asked. The **Expert** is the
devil's advocate: it says the one thing that would hurt most, and never holds
anything up. A **plan**, one text, grows while they talk and is what the
builder gets.

An exploration starts from a signal (Explore), from a sentence, from
Sprocket, from the starting points setup found, or from an issue in the
board's Backlog (a signal: Explore on it, see [Sieve](../signals/sieve.md)). A question
of the builder's about a card's goal opens here too
([goal questions](goal-questions.md)). The page of open boards:
[the Planning page](explorations-page.md).

## The head

The title, one button that switches between **Plan** and **Board**, then
**Doodle** and **Expert** (each, and its name in the talk, opens the panel [Sieve](../signals/sieve.md) has: the
face, its files, its tools), Drop ([dropping](dropping.md)) and **Send it to be
built**. The Plan button shows for a moment that something was written. On a phone the
plan takes the whole screen.

## The whiteboard

A board to think on (React Flow, pan and zoom). On it are the **cards**, the
**Your idea** card (the title and at most one line), the
[running app](prototypes/prototypes.md), what the team adds, and arrows.

A **card** has no type. It holds what helps: text (Markdown) or a page of its
own (HTML) with tables, pictures, a slider, two answers to compare. A card
with a page of its own runs in a sealed frame: no network, no sign-in, nothing
of the board around it. A tap on a card becomes words in the talk, said once.
Every card keeps **every version** (older and newer are one tap away), and
each card has **Bigger**. A card that stops working is told to Doodle with the
team's next words. An agent never removes a card: it **puts it away**, one tap
away under "1 other, show it".

New cards stand side by side on a computer and below each other on a phone,
where the board opens on the newest, never too small to read. In the talk on a
phone **Show me** goes to the card Doodle means.

What the team adds floats at the foot of the board: a **pen** (a sketch or a
mark on a card) and **Add** (a file, a picture or a link; paste or drop
anything), never changed or removed by an agent. Old boards' other kinds open
as they are, only for reading.

## The plan

One Markdown text per exploration, in three parts: **What it does**, **What
people see** and **What happens behind the scenes**. The last ends with "The
same, exact, for Bolt", folded. Doodle writes it as things are settled, a
passage at a time (`write_plan`), and every version before is kept. A person can
write in it; Doodle changes what they wrote only after they said so. It holds
only what came up in the talk: no names, and never word for word what somebody
said in a signal or an interview. A picture in it points at a card and follows
that card while exploring and stays as it was once sent; a click shows it. A
click on a paragraph attaches it to what is typed next. The view has
**Copy for GitHub**. It is kept in `plan.md` with its versions in `card.json`.
A plan of the old kind (lines agreed, left to Doodle) becomes the first version
of the text; what was only Doodle's idea is left out.

## Quick questions in the chat

Doodle asks one question at a time, with answers to tap, and below it **What
do you mean?** and **What would you do?** (with **Do that**): see
[quick questions](exploration-questions.md). Words sent while Doodle answers
join it ([steering](../everywhere/steering.md)); **Stop** ends it. The chat shows each step
Doodle takes, in the language shown, and says why in plain words, with **Try
again**, when it stops. Pictures can be put in a message (PNG, JPEG, GIF or
WebP up to 3.7 MB, six a message). The chat follows the answer while the
person stays at the newest words.

## Running the app

When it is worth trying, Doodle runs the change in a copy of the app and opens
it on a card, with the moments of the feature as addresses on it
([prototypes](prototypes/prototypes.md)). The factory opens every address and gives
Doodle pictures to compare before the team sees it. Doodle also uses a browser
to try it itself
([decision 0063](../../../decisions/0063-doodle-tries-the-prototypes.md)), kept
between turns and closed after 15 quiet minutes. It runs on made-up data
([made-up data](prototypes/states.md)).

Each on a page of its own: [Doodle and the Expert](doodle-and-expert.md) and
[sending it to be built](hand-off.md).

## Rules that must hold

- Only Explorations touches the `explorations` records; others use its
  `ideas` plug.
- A running app is never a condition for sending.

## Where it lives

| Part            | Where                                                                                                                                        |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| The extension   | `packages/server/src/extensions/explorations/`: `board-tools.ts`, `talks.ts`, `free-cards.ts`, `plan-text.ts`, `last-read.ts`, `ideas.ts`    |
| The board shape | `packages/core/src/kobble/board-shape.ts`                                                                                                    |
| The page        | `packages/dashboard/src/extensions/explorations/` (the board in `board/`)                                                                    |
| Their files     | `packages/skills/doodle/`, `packages/skills/expert/`; the card's writer `packages/skills/guides/handoff-spec.md`                             |
| The records     | `factory/kobble/explorations/X-<n>/`: `exploration.json`, `board.json`, `card.json`, `plan.md`, `conversation.md`, `pictures/`, `handoff.md` |

The routes are under `/api/kobble/explorations` and
`/api/kobble/exploration?id=…`; each change is told to the page as a
`kobble-changed` event. Commands: `kobble explorations`, `show`, `say`, `wait`,
`hand-off` and `answer`.

## Checked and not checked

Checked by tests: cards and their versions (`free-cards.test.ts`,
`doodle-tools.test.ts`), the plan text, the read at sending
(`last-read.test.ts`), the hand-off and its refusals
(`explorations-handoff.test.ts`), the estimate (`hand-off-estimate.test.ts`),
the card step (`card-create.test.ts`), the Expert (`expert*.test.ts`) and
Doodle's browser (`doodle-browser.test.ts`). Not checked by a test: what
Doodle draws or asks; that is its files' job.
