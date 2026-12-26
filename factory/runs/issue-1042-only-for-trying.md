# Needs setup: what is needed only to try a product (card #1042)

Card: https://github.com/danielplan/software-factory-core/issues/1042

## Agreed plan (short)

Each Needs setup entry is for the app (today) or only for trying. Trying values:
kept outside the project, given only to a card's trial copy (Implement, feature
check, Try it), which then reaches only that entry's service. Not now hides it
(still in Settings, Connections). Test keys only. Doodle says it while planning,
Bolt adds the entry, a tester may too. #1041's real GitHub project is the first.

## Design

- `setup` fields: `for` ("app" default | "trying"), `secret` (true default),
  `testKey` (how a test key starts), `reaches` (hosts, trying only).
- Store: `server/src/trial-values.ts`, `<kobble home>/trying/<hash of the main
  checkout>.json`, mode 600; holds value, `reaches` as the owner saw them, hidden.
- Copies: `copyParts(standIns)` adds values and `FACTORY_REACH`; guard lets those
  hosts through; `closedEnv` clears it, `prototypeEnv` drops the values.
- Page lists main's entries plus trying entries card copies add.
- Claude sessions may not Read the store.

## Reach

Needs setup box, Settings › Connections, `/api/product-keys`, views.ts
`productView`, demo:case real-github, closed-copy guard, prompts of Implement and
feature check, Doodle's in-kobble.md, build/docs/keys.md, examples/acme.

## Progress

- [x] core schema, store, routes, view
- [x] copies, guard, prompts
- [x] page (en/it/de), screenshots (computer, phone)
- [x] real GitHub entry (`scripts/demo-case/github-named.ts`)
- [x] guides, docs, acme example
- [x] real AI: Doodle 3+3 (all three card-payment plans said "a Stripe account; a free test
      account will do for now", no heading run named an account); one Bolt card
      (#916 in the demo): added STRIPE_TRY_KEY with testKey, reaches, steps, link
      and built on with a twin, listed under Needs setup before merge.
- Not run: Bolt twice more on card payment, and on "make the heading larger".

## Decisions and traps

- The old `~/.software-factory/real-github.json` is copied into the entry when
  `demo:case -- real-github` first asks, and left in place: auto mode refused a
  test that would have deleted the owner's file, so nothing deletes it.
- Until then Needs setup shows Kobble's GitHub entry as not set.
- A test of `demoCase` code must pass its own `before` and `home`.
