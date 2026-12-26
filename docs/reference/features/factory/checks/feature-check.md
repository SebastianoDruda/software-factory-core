# Mimic tries it, the step

[Knowledge base](../../../../index.md) · [Reference](../../../index.md) · [Features](../../index.md) · [The Factory](../factory.md)

**Type:** Reference · Answers: who tries a built card, how does it end, what happens when it cannot look, and what does its copy have?

It is Mimic's step ([the kobolds](../../../kobolds.md)). While Mimic tries a card,
its face and "Mimic is trying it" are on the board card and the opened card,
its row of faces shows it at work, the card's page is headed "Mimic's page",
and How it builds draws Mimic on the step. A card tried on another computer
shows the same. The step's id stays `check-feature` and its pages `try-it/`,
so a project's own pages and flow keep working. **Try it** on its own is only
the button that opens a card's version ([Try it](try-it.md)).

Its two jobs stay apart. On a card it knows the card and finds out whether
each point is true; it may fix a small thing, never builds, and doesn't see
Bolt's talk. In Testing it isn't told what to look for. Both use the app like
a person (`packages/skills/skills/try-it/docs/like-a-person.md`). The step
runs without Testing, on Bolt's model; Mimic's model is for Testing.

**Mimic tries it** is the third step of the [build line](../build-line.md), after All tests
(its id on the line is `check-feature`). Somebody who did not build the card, in
a conversation of its own, finds out whether it does what the card asks and
holds up when a person uses it. Where there is something to see it uses the
running product; otherwise it reads the change and its tests. It fixes small
things itself and writes the [card's page](../cards/card-page.md). What it follows is
the short `try-it` page ([the skills](../../../skills.md)); how deep it goes is its
own call.

## How it ends

| It says     | The card                                                                |
| ----------- | ----------------------------------------------------------------------- |
| `works`     | goes on to the pull request; merges by itself; open lines stop nothing  |
| `broken`    | goes back to Build with the page, twice at most; then a person is asked |
| `needs you` | goes on to the pull request and waits in Review                         |

A branch that changes nothing has nothing to try. Mimic is not made again when
a card only goes back for the tests, unless the product was changed for it since
([the build line](../build-line.md#the-same-code-is-never-tested-twice)).

## When it cannot look

Not being able to look is never a reason to stop.

- **A product did not start**: Mimic still runs, told what the launcher said,
  and leaves open what only a running app can show (`builder/try-turn.ts`).
- **It needs a key, an account or a device the copy lacks**: it leaves the line
  open and says how a person can see it.
- **No browser started** for a product with a screen: the step is not run, is
  [tried again](../cards/stuck-and-paused-cards.md#something-went-wrong), and the third
  time a person is asked ([the browser](feature-check-browser.md)).

## Its copy

The factory starts the copy's products with a screen on the copy's own ports
before the step and stops them after it (`builder/copy-servers.ts`;
[starting a copy's products](../copies/copy-start.md)). The step, and Build, can
[restart a product](step-products.md). The copy has none of the owner's keys:
what it cannot reach is made up (`standIns`) or, for the AI, the real one is
used (`realAi`): [what the copy has instead of keys](feature-check-copy.md).

Every agent of the factory is refused `sleep` (`core/src/agents/claude.ts`;
Claude Code only): slow work is waited for on screen with `wait_for`.

The saved cases that test the agent of this step are on
[repeatable agent evals](agent-evals.md).
