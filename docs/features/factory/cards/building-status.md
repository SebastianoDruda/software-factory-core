# The status sign on a card in Building

[Knowledge base](../../../index.md) · [Features](../../index.md) · [The Factory](../factory.md)

**Type:** Reference · Answers: what does the sign on a card in Building mean, where does it come from, and why does it look the same on every computer?

A card in **Building** has a small sign at its top right: an icon and a few
words saying what is happening. It comes from what is written on the card
itself, so every computer that reads the board shows it.

## What the signs mean

| Sign               | When                                                                     | Colour                                   |
| ------------------ | ------------------------------------------------------------------------ | ---------------------------------------- |
| **\<Step\> N min** | that step is running, for N minutes (**Building** before the first step) | blue; grey if another computer builds it |
| **Asks you**       | a question waits for you                                                 | amber                                    |
| **Paused**         | it waits for something, and carries on by itself                         | grey                                     |
| **Held**           | you paused it: **Resume**, or **Back to To do**                          | grey                                     |
| **Stuck**          | it stopped and needs you                                                 | red                                      |
| **No sign**        | built on another computer, silent for over 30 minutes                    | amber                                    |

Hover the sign for the whole sentence:

- where the card is built: this computer, or the other computer's name and account;
- since when, or until when a pause lasts;
- the last sign of life, for a card built elsewhere that builds, asks or is
  silent.

A paused card also says why under its title
([the reasons](stuck-and-paused-cards.md#when-a-card-waits-by-itself)).

## On the card

A started card says under its title on which computer it is:

| Card                                | Line                                                   |
| ----------------------------------- | ------------------------------------------------------ |
| In Building, built here             | **On this computer**                                   |
| In Building, built elsewhere        | **On fedora** (its name), or **On another computer**   |
| Back in To do after it was started  | **Started on this computer**, **Started on fedora**, … |
| Never started, or in another column | no line                                                |

The account is in the hover and in the card's panel.

## An open card

A card opened beside the board follows its sign, with no reload: when the
column, the sign (which state, which session, until when) or whether an agent
works on it changes, the card is read again. So after **Pause** it shows
**Resume** and **Back to To do** once Bolt has stopped. Until then the button
says it is pausing. A new board reading that changes none of this reads nothing,
because each reading of a card asks GitHub.

## What moves

**On the board, Bolt moves only on the card this computer is building.** That
card has a still blue edge, and Bolt hammering, with what he does now in a
speech bubble (**Getting started** before the first step).

A card that is held, paused, asking or stuck, waiting for a free place, or built
elsewhere stands still. While Mimic tries a card, the card shows Mimic instead.
With reduced motion, Bolt does not move.

## Where the sign comes from

```mermaid
flowchart TD
  N["Notes on the card:<br>held, paused,<br>asking, stuck"] --> S[The sign]
  B["The step built,<br>here or on another<br>computer"] --> S
```

- **The step on another computer** comes from one **status comment** on the card,
  such as "Building on Michele's Mac: All tests, since 14:02 UTC". It is edited
  in place, when the step changes and every 10 minutes.
- **The computer's name** is its own, unless you give another in Settings, under
  **This computer**. It is never shared with the team's settings.
- **With Bolt switched off**, a computer still reads the cards in Building.
- A factory that does not get a card writes nothing on it
  ([taking over a card](taking-over-a-card.md)).

## What is not there yet

- A stopped card built on another computer has no step lit on its stage line.
- The sign itself cannot take over a silent computer's card or stop its builder;
  **Build here** takes a card over.

## For agents

| Part               | Where (`packages/server/src/extensions/factory/builder/` unless said)                                                 |
| ------------------ | --------------------------------------------------------------------------------------------------------------------- |
| The status comment | `build-status.ts`, `status-keeper.ts`                                                                                 |
| The sign           | `build-sign.ts`; `sign` and `startedOn` on the Factory page's cards                                                   |
| Editing a comment  | `Cards.keepComment`; GitHub: `packages/server/src/extensions/github/kept-comments.ts`                                 |
| The computer name  | `packages/core/src/agents/computer-name.ts` (`FACTORY_COMPUTER_NAME` in `settings/factory.env`)                       |
| The page           | `packages/dashboard/src/extensions/factory/`: `status-sign.tsx`, `sign-look.ts`, `card-where.ts`, `card-building.tsx` |

- The status comment holds a readable line and a hidden part: the step, the
  session, the computer's name and the last sign. The thread's rules and the
  card's page leave it out
  ([decision 0076](../../../decisions/0076-the-builders-status-is-an-edited-comment.md)).
- A failed write never stops a build; the next one tries again.
- A card taken by an older factory, which writes no status, counts its start as
  the last sign.
- `startedOn` comes from the last start in the card's thread and that builder's
  status comment. With Bolt, and Sprocket on the cards, both off, To
  do is not read: a card keeps what was last seen, and after a restart it has no
  line until one is on.

Checked by tests:

- the sign for each state, and **No sign** and its return (`build-sign.test.ts`);
- two builders on one board, one comment, a failed write
  (`build-status-shared.test.ts`, `github-keep-comment.test.ts`);
- the words and the computer's name (`sign-look.test.ts`,
  `computer-name.test.ts`);
- the computer line and which card moves (`card-where.test.ts`);
- an open card after Pause, and a sign told late to the page
  (`card-panel-follows.test.ts`, `board-address.test.ts`).

Seen in the browser with a made-up board, at computer and phone width. Not tried:
two real computers.
