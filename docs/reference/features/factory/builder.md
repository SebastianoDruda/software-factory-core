# The builder

[Knowledge base](../../../index.md) · [Reference](../../index.md) · [Features](../index.md) · [The Factory](factory.md)

**Type:** Reference · Answers: how does Bolt work the cards in To do, and how do two factories share a board?

## The builder

**Bolt**, the builder, works the cards in To do, up to five at once (Settings
› AI models, "Cards at once"), each in a copy of its own next to the project.
A card still marked `factory: hand-off not finished` waits in To do until
its hand-off finishes ([the hand-off](../planning/hand-off.md#the-hand-off)).
Its notes on each card ("started", "review-ready", …) also tell how long it
was at work: Explorations estimates a hand-off from the last built cards
([the hand-off](../planning/hand-off.md#the-hand-off)).

It walks the card's build line (the default one, or the team's line its
label chooses), the one "How it builds" shows, step by step
(`builder/walk.ts`, what each step does in `builder/build-line.ts` and `builder/try-step.ts`). Every
agent step is a turn of the same Claude Code conversation, told its short page
and the card ([what Kobble reads](cards/card-page.md)), except Mimic, which keeps a
conversation of its own (`conversation: "own"` on the step). Each new
conversation hears the go-ahead first (`goAhead` in `builder/prompts.ts`):
the card is the owner's approved request, changes it asks for to tests,
checks or git hooks included, reviewed in its pull request; when the
session refuses an action the card needs, the builder stops and asks on the
card instead of looking for a way around it.

It takes the card and syncs it with main, then goes through four steps:
**Build**, **All tests**, **Mimic tries it** and **Merge**. Each step, the team's own
lines and what is kept for a later job: [the build line](build-line.md).

The line as drawn (**How it builds**) is all the builder does: a step ends a
card only where an arrow goes, Review or Done, and a step that cannot go on
stops it in Backlog.

A step that asks, or rounds used up, stop the card ([stuck cards](factory.md#stuck-cards)). A step that
throws (the code host refuses, say) pauses it and is tried again
([something went wrong](cards/stuck-and-paused-cards.md#something-went-wrong)); only
the third time does it wait in Backlog, stuck.
A card in Review changes only through **Ask for a change** in its panel:
the owner says what to change, the card goes back to To do, and the builder
walks the line again on the same branch (Build starts from the ask) and
updates the same pull request. Comments written on the pull request start
nothing (`POST /api/kobble/factory/change`).
When Claude's usage limit stops a job, the card says so and waits where it
is, no other card starts until the limit resets (the pause holds from the
moment the job stops, before its note is written), and the factory carries
on by itself then. A job that ended while the board was being read is not
taken again on that reading's word: the next reading sees its card as it
is. A card can be paused from its panel: [stuck and paused cards](cards/stuck-and-paused-cards.md).
When GitHub answers late or fails for a moment, the build line tries again
and then pauses the card ten minutes, never stuck: [when GitHub
hiccups](github-hiccups.md).

The builder keeps to its own cards: a card in In progress is its own only
when its start is the factory's last word on it; a card a person moved there
is left to them. A card's branch open in a copy that is not the factory's is
left to the person working there: the builder says so once, naming the
folder, and the card waits in Stuck (`packages/core/src/copies/free-branch.ts`).

Two factories may watch one board (the team's computer and the owner's).
A card is built by the one whose name is on its claim, a git ref on origin that
only one of them can make ([taking over a card](cards/taking-over-a-card.md)); the
other leaves the card and writes nothing on it. The owner names itself in its
start (`<!-- software-factory:builder <id> -->`, the id kept in `builder-id`
beside its working copies), and no other factory resumes that card
(`packages/server/src/extensions/factory/builder/claim.ts`).
The factory that has the card assigns the account it runs as, so GitHub's
board shows who builds it, and takes it off again once the card leaves In
progress, so the assignees never pile up. Kobble's own board shows
it on each card in Building, from that start: the account's initials and
name, or "This computer" for this factory's own, with the whole sentence
on hover (`builder/who-builds.ts`, `factory/built-by.tsx`).
