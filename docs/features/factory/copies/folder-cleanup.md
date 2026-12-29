# When a copy's folder goes

[Knowledge base](../../../index.md) · [Features](../../index.md) · [Bolt's working copies](build-copies.md)

**Type:** Reference · Answers: when does a card's folder go, what goes with it, and what is kept?

A card's folder goes once its card leaves building and nothing in it can be
lost. The factory looks after each reading of the board.

## What goes when

| The card                                           | What goes                                                                     |
| -------------------------------------------------- | ----------------------------------------------------------------------------- |
| Building, paused or stuck                          | Nothing, but see "After a day unused"                                         |
| Back in To do or Backlog (not stuck), or in Review | The folder and what is beside it, once its work is saved; `card-7-data` stays |
| Taken over by another computer                     | The same, but a folder holding work the code host lacks stays                 |
| Merged or closed                                   | Everything named `card-7` (never `card-70`) and its prototype's folder        |

"Beside it" is what starts with `card-7-` or `card-7.`, such as data, ports and
demo projects. The copy made to check main, in the computer's temporary folder,
goes too.

## Before anything goes

- The code host is fetched again, and what it does not have is saved there.
- Programs running in the folder are stopped.
- When the host cannot be reached or saving fails, the folder stays, and the log
  says why once.
- Changes to settings files (`.env` …), deletions too, are not saved and never
  keep a folder: one the project keeps in git stays as the project has it.
- A prototype's folder stays while a program runs in it.
- What git ignores, such as a local database or a build, goes with the folder.
- A card the board no longer lists counts as closed only when the tracker says
  so.

## A step's temporary files

Each step Bolt or Mimic takes on a card gets a temporary folder of its own,
inside the computer's temporary folder. The programs it runs make their
temporary files there (`TMPDIR`, `TMP`, `TEMP`). So nobody tidies up after a
card:

- When the step ends, also when it failed or was stopped, what still runs
  there is stopped and the folder is removed.
  [Kobble's log](../../../built/kobble-log.md) names what was left in it.
- After a crash, the card's next step removes the old folder, and so does
  removing the card's folder.
- Only folders Kobble made itself are removed.
- **Not caught:** a path written out in full, such as `/tmp/name`. On a Mac, a
  plain `mktemp -d` may also go past the folder; this is not tried yet.

A file a card should keep therefore does not belong in a temporary folder.

## After a day unused

A folder nobody used for a day gives back its installed packages and build
folders, where git ignores them. Never while a program runs in it or beside it.

## Programs left running

Programs left in a copy are stopped after each turn, before the checks, and
before its products start, for Sieve's try-out and **Try it** too.

Anywhere else, such as a chat in the project folder, **what an agent started is
stopped when its session ends**, also a server it started in the background:

- With Claude Code a chat's session ends after 15 minutes without a message,
  after a one-off job, or when Kobble stops. It also ends when its turn is
  stopped, or when it starts again with other settings.
- With Codex it ends after each answer.
- What a Kobble left that ended without stopping them, such as after a crash,
  is stopped at the next start.

Also a helper a command happened to start, such as a build tool's background
service, stops; it starts again when next needed. To keep a product running,
use **Try it**. [Kobble's log](../../../built/kobble-log.md) says what was
stopped. On Windows nothing is stopped.

## Older folders and lost folders

- **An older Kobble's folders** (`build`, `build-2`) go the same way, their
  card's work saved first. One with a program running, or with work on no card's
  branch, stays for you.
- **A card whose work is in such a folder** where a program runs waits, alone,
  and looks again every ten minutes.
- **A deleted copy** is made again when next needed. A copy that lost its link
  to git is set aside, never deleted.
- **A deleted folder** of the factory's that was on a card's branch is
  forgotten by git, so the card's own folder can take the branch.

## For agents

| What                            | Where (in `packages/server/src/extensions/factory/builder/`) |
| ------------------------------- | ------------------------------------------------------------ |
| When a folder goes              | `card-copies.ts`                                             |
| What goes with it, the emptying | `card-folders.ts`                                            |
| Merged and closed cards         | `finished-cards.ts`                                          |
| A closed project (the hub)      | `closed-project.ts`                                          |
| Programs left in a copy         | `leftovers.ts`                                               |
| A step's temporary files        | `step-temp.ts`                                               |
| Programs a session left         | `packages/core/src/agents/session-mark.ts`                   |
| Waiting for a busy folder       | `folder-busy.ts`                                             |

The hub does the merged and closed cards, and the emptying, for a project whose
factory is closed.

Checked by tests: `card-folders.test.ts` and `tidy-projects.test.ts` in
`packages/server/test`, with real git.

**Why:** [folders go when their card is done](../../../decisions/0114-folders-go-when-their-card-is-done.md).
