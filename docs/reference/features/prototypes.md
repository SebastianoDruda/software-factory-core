# Prototypes and made-up worlds

[Knowledge base](../../index.md) · [Reference](../index.md) · [Features](index.md) · [Explorations](explorations.md)

**Type:** Reference · Answers: how does Doodle run a change in the real app on an exploration's card, how does the team go back to an earlier version, and what data does it run on?

## What it does

**Doodle** runs the change in a copy of the real app itself, in the same chat,
when the idea stands: its `run_app` tool makes the copy and a card, and Doodle
builds in the copy in its own turn
([decision 0080](../../decisions/0080-doodle-builds-the-prototype-itself.md),
[0985](../../decisions/0985-explore-is-one-open-talk.md)). There is no button.

- **One running-app card per exploration**, on its branch `proto/X-<n>-<key>`,
  in its own copy of the code in `<project>-prototypes/`. A new one never takes
  a branch that is already there, here or on origin: it gets `-2`, `-3` … and
  keeps that name. An arrow comes from what it is built from
  ([how](prototype-based-on.md)).
- **The card** holds what is written on it and the app, live: the moments of the
  feature as addresses with plain names, switched in one row, **Show**
  ([how](prototype-moments.md)). **Bigger** ([how](prototype-bigger.md)),
  **Open in a new tab** and **Start over** are icons on the picture, **On your
  phone** is under it, and the arrow in its head goes back one version. There
  are no lanes, ways or variants: another way to compare is another card.
- **Boards made before** still draw their prototypes as lanes; Doodle reads
  them and does not change them.
- **Versions, history and going back:** [Prototype versions](prototype-versions.md).

A kit gives the prototype mode and the starter for a brand-new app. The React
web app and Expo app starters have the prototype mode, the shared world's
hook and a check that no prototype code reaches the real app; the React web
app's also clicks through its built prototype with Playwright. The NestJS
backend's starter keeps the made-up world: a `prototype-world/` folder of
situations written as its tables, checked against its schema
(`npm run check:world`) and written into its test database by its
integration tests.

Each on a page of its own: [how Doodle builds it](prototype-building.md), [when
it runs](prototype-running.md), [its copy of the code](prototype-copies.md),
[the command that starts it](prototype-start-command.md) and [the screen it is
seen on](prototype-screens.md).

## Made-up data

Every exploration's running app shares one made-up world, which Doodle writes
with `run_app`: [made-up data](prototype-states.md).

## Rules that must hold

- No prototype code reaches the real app.
- The app is ready only when every address on its card opened and works.
- What the team agreed to build is the plan; the builder starts from the card's
  branch ([decision 0003](../../decisions/0003-build-from-the-agreed-prototype.md)).

## Where it lives

| Part       | Where                                                                                                                                                                                                                                                                                                                |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Building   | `packages/server/src/extensions/explorations/`: `prototypes.ts`, `run-app-tool.ts`, `run-app-acts.ts`, `app-card.ts`, `addresses.ts`, `run-app-data.ts`, `finishing.ts`, `workable.ts`, `building.ts`, `looks.ts`, `versions.ts`, `starting-up.ts`, `start-setup.ts`; kept ready: `keeper.ts`, `running-settings.ts` |
| History    | `packages/server/src/extensions/explorations/`: `history.ts`, `version-keeping.ts`, `main-catch-up.ts`, `going-back.ts`, `version-pictures.ts`, `prototype-screen.ts`, `version-routes.ts`, `prototype-words.ts`, `lane-words.ts`, `variant-phones.ts`, `phone-links.ts`, `phone-route.ts`                           |
| The data   | [Made-up data](prototype-states.md#where-it-lives)                                                                                                                                                                                                                                                                   |
| The copies | `packages/server/src/prototypes/` (a failed start's reason: `start-errors.ts`)                                                                                                                                                                                                                                       |
| The skill  | `packages/skills/skills/explore/SKILL.md`                                                                                                                                                                                                                                                                            |
| The page   | `packages/dashboard/src/extensions/explorations/board/` (`card-node.tsx`, `card-app.tsx`; old boards' lanes `prototype-node.tsx` and what it draws)                                                                                                                                                                  |

## Checked and not checked

Checked by tests: the running-app card and its addresses
(`running-app-card.test.ts`, `card-app.test.ts`), the ready check
(`state-check.test.ts`, `prototype-states-ready.test.ts`), copies and versions,
the rights in the copy, steering and Stop (`doodle-builds.test.ts`), kept
ready (`prototype-keeper.test.ts`), copies taken away (`copy-upkeep.test.ts`),
the history and going back (`prototype-history.test.ts`), the phone's link
(`phone-links.test.ts`), the newest main merged in (`main-catch-up.test.ts`)
and a phone app's screen (`prototype-screen.test.ts`). Not checked by a test:
how good the app looks; the team tries it, and the build checks it later.
