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

- [ ] core schema
- [ ] store, routes, view
- [ ] copies, guard, prompts
- [ ] page (en/it/de)
- [ ] real GitHub entry
- [ ] guides, docs, example
- [ ] on screen, real AI
