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

## Feature check, round 1 (26 Dec): back to Build

### Change list

1. A trying entry a card added leaves Needs setup (and Settings) as soon as the
   card reaches Review: its copy is removed and `addedByCopies` reads only
   worktrees. Seen with a real Bolt card (demo #918): two Twilio entries while
   building (`issue-1042-check-bolt-added.png`), none in Review
   (`issue-1042-check-entry-gone.png`).
2. Bolt's entry can be one nothing reads: #918 added `TWILIO_TEST_ACCOUNT_SID`
   and `TWILIO_TEST_AUTH_TOKEN`, but `till/send-text.mjs` reads only
   `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`. `build/docs/keys.md` asks for "a
   setting of its own" without saying the code must read it.
3. Smaller: #1041's name is carried over only when `demo:case -- real-github`
   first runs; until then Needs setup says "not set".

### Journeys

1. Board and Settings, both kinds, popup, `sk_live_` refused, Not now, set up in
   Settings (a made-up entry in a demo worktree). Works. 409 in the console is
   the refusal.
2. German, Italian, English at 390px: no sideways scroll.
   ![German](issue-1042-check-de-phone.png)
3. Trial copy started by `withCopyProducts` (made-up react product,
   `factory/scratch/trial`): not set up, api.stripe.com and example.com refused;
   set up with a made-up `sk_test_` key, api.stripe.com answered 401 and
   example.com was refused.
4. Doodle: card payment plan says "It needs a Stripe account; a free test
   account will do for now."; two heading requests named no account.
5. Bolt: #916 asked what to build (the demo's origin already had the entry),
   #917 (heading) added no entry, #918 (Twilio) see the change list.
6. `claude -p` with the deny rule was refused Read on the trying folder.

## Build, after the feature check (26 Dec)

1. An entry a card adds is now read from its copy and from its unmerged
   `factory/issue-N` branch, until the card is merged or closed
   (`trial-added.ts`; test with no worktree in `trial-reach.test.ts`). On
   screen: #901 in Review, no copy, the entry only on its branch, listed
   (`issue-1042-entry-without-copy.png`).
2. `build/docs/keys.md` says the product's code reads the trying setting
   itself, and an entry nothing reads is never declared. Real Bolt, demo
   #916 (card payment through Mollie): added `MOLLIE_TEST_KEY` with steps,
   link and `reaches`, and `orders/src/outside/payments-choice.ts` reads it.
   That demo project still had the guide without the new sentence.
3. `scripts/kobble-demo-server.mjs` carries #1041's name over at its start
   (not in a factory's own check, which never reads the owner's settings).

![Listed without its copy](issue-1042-entry-without-copy.png)

### Later

- The example shop's `PAYMENT_TEST_KEY` is read by no code; Bolt's #916
  replaced it with its own entry. It is there so the demo shows the label.

- The deny rule names `~/.software-factory` only, not a `SOFTWARE_FACTORY_HOME`.

## Feature check, round 2 (26 Dec): holds up, with real accounts untried

All three changes are in. Made in the demo project: cards #916 (Mollie), #918
(Adyen), #919 (PayPal), #917 (larger heading) and two explorations.

### Journeys

1. Bolt, three card payments: each added a trying entry with steps and link,
   and its code reads it. Entries stay listed in Review; #916 moved to Done:
   its entry left. #917 added none. Bolt switched off again.
   ![five entries](issue-1042-r2-three-runs.png)
   ![in Review, copy gone](issue-1042-r2-review-entry.png)
2. Set up in Settings, a live key refused, Kobble's own GitHub entry (added to
   a demo worktree): popup, Not now, set up.
   ![both kinds](issue-1042-r2-both-kinds.png)
   ![refused](issue-1042-r2-refused.png)
   ![GitHub popup](issue-1042-r2-github-popup.png)
3. German, Italian, English at 390px: popup, board, Settings, no sideways scroll.
   ![German popup](issue-1042-r2-de-phone-popup.png)
   ![Italian Settings](issue-1042-r2-it-phone-settings.png)
   ![English board](issue-1042-r2-en-phone.png)
4. Trial copy started by `withCopyProducts`: without the entry, api.stripe.com
   and example.com refused; with it, Stripe answered 401, example.com refused.
5. Doodle: the card-payment plan named a Stripe account and the free test
   account; the heading plan named none.
   ![plan](issue-1042-r2-doodle-card.png)
6. Name carry-over run with a made-up home folder; old file stays.

Console: only the expected refusals and 404s for guessed exploration addresses.
