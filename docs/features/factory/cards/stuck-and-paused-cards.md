# Paused cards

[Knowledge base](../../../index.md) · [Features](../../index.md) · [The Factory](../factory.md)

**Type:** Reference · Answers: when does a card pause, how does the owner pause one or carry it on, and when does it carry on by itself?

A paused card stays in **Building** with its work kept. Either you paused it,
and it waits for you, or something makes it wait, and it carries on by itself.
A card that needs you to decide or fix something is
[stuck](stuck-cards.md) instead.

```mermaid
flowchart TD
  A[Building] -->|Pause| B["Held, until you<br>press Resume or<br>Back to To do"]
  A -->|A limit or a failure| C["Waiting, goes on<br>by itself"]
```

## When you press Pause

**Pause** is in the panel of a building card. Bolt stops at the next safe
point, never in the middle of a check:

- before the next step, or
- while an agent is at work, by ending its session at once.

The work is saved ([working copies](../copies/build-copies.md)), and the card
no longer counts toward **Cards at once**. A note says where it stopped, such
as "Paused at **Build**". Then you choose:

| Button            | What happens                                         |
| ----------------- | ---------------------------------------------------- |
| **Resume**        | Goes on [where it stopped](where-a-card-goes-on.md). |
| **Back to To do** | The card is in line again.                           |

A comment carries on too.

## When a card waits by itself

The card and its panel say why and until when.

| Reason shown                                  | Who waits  | Tries again                                                   |
| --------------------------------------------- | ---------- | ------------------------------------------------------------- |
| Claude's usage limit is reached               | every card | when it resets (after an hour if unknown)                     |
| GitHub's hourly limit is used up              | every card | when GitHub says (else after 15 minutes)                      |
| There is not enough room on the disk          | every card | every 10 minutes ([disk room](../../everywhere/disk-room.md)) |
| git or the AI's app cannot be run             | every card | every 5 minutes                                               |
| this Kobble is older than the project's       | every card | every 5 minutes ([below](#when-kobble-is-behind-the-project)) |
| GitHub didn't answer in time                  | this card  | after 10 minutes                                              |
| Claude could not be reached                   | this card  | after 10 minutes                                              |
| A download didn't come through                | this card  | after 3 minutes, then 7                                       |
| A program still runs in the card's old folder | this card  | every 10 minutes                                              |
| Something went wrong: Kobble tries again      | this card  | after 1 minute, then 5                                        |

From Claude Code's first try that gets no answer, the card says "Claude could
not be reached: trying again" beside Bolt. It pauses only once the tries are
used up.

A comment on the card ends its own pause. **Carry on now**, on a building card
that waits, also ends the wait every card shares. If the limit is still there,
the card pauses again with a new time.

Claude out of reach (the computer slept, the network dropped) first waits 30
seconds, 2 minutes and 5 minutes within the same session, then pauses. **Pause**,
or **Stop** on what an agent is doing with the card, ends that wait at once.

A card that another computer's factory holds can be
[taken over](taking-over-a-card.md).

A download that still fails at the third try is no longer a pause: the card
says that nothing is wrong with it and which server did not answer
([when a merge stops](../merge-stops.md)).

## Something went wrong

Some failures are no question: a step ends on an error, a program or product
does not start, an install fails, or a session ends without its word. The card
pauses and is tried again after 1 minute and after 5.

The third time the same thing fails, the card is [stuck](stuck-cards.md). Any
other word on the card starts the count again. Red checks, a change sent back
and a clash have rounds of their own.

## When git or the AI's app cannot be run

The AI's app is Claude Code, or Codex when chosen. Kobble checks that it and
git run before a card is taken, before each step and when a step fails.

The card's note shows the line that names the fault, with your home folder
written as `~`, and says what to do:

| What happened                  | What the note says to do                                 |
| ------------------------------ | -------------------------------------------------------- |
| The program is not there       | Install it (or point Kobble to the AI's app)             |
| It is there but does not start | Run `claude`, `codex` or `git` `--version` in a terminal |
| Apple's licence or tools (git) | Accept the licence, or install the tools                 |

A card not yet taken waits in To do, without **Carry on now**.

Claude Code is looked for on the PATH, then in its usual install folders.
`CLAUDE_PATH` names it directly.

## When Kobble is behind the project

A project records its Kobble's version (`core` in `factory/factory.json`,
written by each upgrade). When the base branch, as last fetched, records a
newer one than the Kobble that runs, that Kobble's rules are out of date: its
docs check could report nearly every page of a newer layout as misplaced. So
every card waits instead, with its work kept. The card says once:

> Waiting: this Kobble (x) is older than the project's (y). Update Kobble on
> this computer: take the newest changes in the sidebar, or update and
> restart the Kobble you started. The card carries on by itself.

A card waiting to merge says it in its merge line too.

Kobble looks before a card is taken, before each step, when a step fails,
while cards are merged, alone or together, and once more when the checks have
run: the project may have moved ahead meanwhile, and then no finding reaches
Bolt. A card that waits this way does not hold back Kobble's restart. Any
newer version counts, a small one too. The same, an older or no recorded
version changes nothing. Not covered: planning, sorting and prototypes.
Kobble's log says why (`card.kobble-older`).

## For agents

| What      | Where                                                                                                                                  |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| The rules | `packages/server/src/extensions/factory/builder/`: `holds.ts` (Pause), `card-controls.ts` (Resume, Carry on now)                       |
| The waits | `builder/usage-limit.ts`, `disk-pause.ts`, `tools-pause.ts`, `older-kobble.ts`, `folder-busy.ts`, `retries.ts`, `retry-unreachable.ts` |
| Routes    | `packages/server/src/extensions/factory/card-control-routes.ts` (`POST /api/work/pause` …)                                             |
| The page  | `packages/dashboard/src/extensions/factory/` (`card-controls.tsx`, `card-view.ts`, `sign-look.ts`)                                     |

- A pause note keeps the time and the reason as hidden marks. A note without a
  reason reads "Paused, carries on by itself at about …".
- The same wait is written on the card once. For a missing program or a Kobble
  behind the project, later looks move the note's time on in place.
- A card in In progress with no job on this computer is paused at once.
- A factory that restarts forgets a Pause on its way.
- How the card looks: [the status sign](building-status.md).
- **Tested:** `builder-lanes.test.ts`, `card-controls.test.ts`,
  `usage-limit.test.ts`, `tools-wait.test.ts`, `older-kobble.test.ts`, `retries.test.ts`,
  `builder-check-blocked.test.ts`, `claude-command.test.ts`, `build-sign.test.ts`.
- **Not tested:** the buttons in a browser.

**Why:** [the owner pauses and takes back cards](../../../decisions/0071-the-owner-pauses-and-takes-back-cards.md)
