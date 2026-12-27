# Try it: a card in Review, tried with one press

[Knowledge base](../../../../index.md) · [Reference](../../../index.md) · [Features](../../index.md) · [A card's page](../cards/card-page.md)

**Type:** Reference · Answers: how does the owner try a card's version before merging, also on their phone, what does the factory make for them, and when does it stop?

A card in Review has **Try it**: one press, and the card's own version is running
in a copy and open in a new tab. It is for what only you can see: your taste,
your phone, your account.

```mermaid
flowchart TD
  A[Press Try it] --> B[A copy of the card's branch]
  B --> C[Its products start]
  C --> D[A situation is made, if one is asked for]
  D --> E[The tab opens the app, or shows a code for your phone]
```

The button is there when the project has a product with a page. The
[build line](../build-line.md)'s step where Mimic tries a card is something else
([Mimic tries it](feature-check.md)).

## When you press Try it

The tab opens at once, on a page of Kobble's own without the sidebar. It shows
the card and "Starting it" with the step it is on, then goes on to the app.

1. **The card's version** is checked out in a copy of its own, never in your
   folder. It is the branch as the code host has it, or this computer's when the
   host has none.
2. **Its packages** are made ready, and its settings files come from the
   project's examples, never yours.
3. **Its products start** on the copy's own ports, with the demo's data and the
   stand-ins, [closed](../copies/closed-copies.md) to the outside. The AI is
   real only when Mimic asked for it.
4. **The situation** Mimic described is made, if the product can make one. When
   that fails, the page opens at its start and the card says so.

Your list of projects, your app and your data are never read or written. A copy
of Kobble itself shows "Trying card #…, version …" on every page.

## While it runs

- The card shows the version, with **Open it again** and **Stop trying**.
- Pressing **Try it** again opens the same copy.
- If your browser blocks the tab, the card starts the copy and offers **Open it
  again**.
- When it cannot start (the branch is not pushed, the disk is full, a product
  does not answer), the tab and the card say why in a sentence, with the log
  behind **Show details**. A failed copy starts again at the next press.
- A download that doesn't come through while the packages are installed is
  tried again by itself, three times within about ten minutes.

## On your phone

For an app that opens in Expo Go, the tab stays once the copy runs:

- "Scan it with your phone's camera", with a QR code. On a phone or tablet it is
  a button, **Open on this phone**.
- **Open in the browser** for the web version. With several products there is
  one link each, the app's first.
- **Open on the simulator**, for this computer's
  [phone simulator](phone-simulator.md).

In place of the code, the tab says why there is none:

- Kobble was started with `--local`, or the computer is on no network.
- Expo Go cannot open the app: it needs parts of its own, or uses location in the
  background.

The guard of a closed copy does not reach a phone. So every address in the app's
`EXPO_PUBLIC_` settings is rewritten before it starts, for the web version too:

| The address names              | The app gets                                 |
| ------------------------------ | -------------------------------------------- |
| One of the copy's own products | This computer's network address, copy's port |
| The backend (by its name)      | The backend the app depends on               |
| Anything else                  | Nowhere                                      |

When devices are let in, the backend listens on the network, so the phone reaches
it: the trial backend, with made-up data, is then visible there.

Not covered: an address written in the code or in the app's own configuration, a
host name without `http(s)://` or `ws(s)://` in front, and a service reached by a key
alone. A backend that only listens on this computer cannot be reached by the
phone.

Since Expo Go 57, the phone and this computer have to be signed in to the same
Expo account (run `npx expo login` here once).

## When it stops

- You decide on the card: merge, ask for a change, resolve or delete.
- You press **Stop trying**, or Kobble stops.
- An hour after you last pressed **Try it** or **Open on the simulator**. Using
  the app does not start the hour again.

The copy goes with its folder and what its products made beside it. Nothing
merges because you tried it, and nothing is tried on the live app. Expo Go on
your phone then says by itself that it cannot connect.

## For agents

| What                               | Where                                                                                      |
| ---------------------------------- | ------------------------------------------------------------------------------------------ |
| The routes, stopping on a decision | `packages/server/src/extensions/factory/try-it/routes.ts`                                  |
| The run, the situation, the hour   | `try-it/run.ts`                                                                            |
| The copy                           | `try-it/copy.ts`                                                                           |
| Phone: code, addresses, sign-in    | `try-it/phone.ts`, `try-it/phone-settings.ts`, `try-it/phone-door.ts`, `try-it/expo-go.ts` |
| The tab                            | `packages/dashboard/src/extensions/factory/try-page.tsx`                                   |

- `POST /api/kobble/factory/try-it` starts it, `GET` says the step it is on. The
  tab is `/factory/try/<card>`; the card hears of changes by the label `try-it`.
- The copy is `<project>-prototypes/try-<card>`, detached, so it never holds a
  branch a builder's copy needs. The running commit is checked against the
  branch's.
- The products get `FACTORY_TRY_CARD`, `FACTORY_TRY_COMMIT` and a home folder of
  their own (`SOFTWARE_FACTORY_HOME=<copy>-home`). They start as for Mimic
  (`openScreens` in `builder/copy-servers.ts`).
- A product declares `tryIt` in `product.json` (optional; a product without it
  opens at its page's start): `about`, the words Mimic may use, and `situation`,
  a command run in the product's folder. The command gets `FACTORY_TRY_SETUP`,
  `FACTORY_TRY_CARD` and `FACTORY_URL_<ID>`, and may print `FACTORY_OPEN=<path>`.
  Kobble's own is `scripts/kobble-try-situation.mjs`.
- Mimic's `done` gives `open` and `set_up`, kept hidden in the card's page.
  "real AI" in `set_up` switches the AI on.
- Rewritten phone settings also go to the copy's `.env.development.local`.
- With someone signed in to Expo here, the code leads to a small door of
  Kobble's that adds the account's name to the app's description, since the
  copy's Expo runs offline.

**Why:** [Kobble closes the copies it starts](../../../../decisions/0993-kobble-closes-the-copies-it-starts.md)
