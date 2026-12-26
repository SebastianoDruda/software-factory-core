# Keys from outside

What the product needs from outside (the keys of a sign-in with Google, a service's API key, a test account, an empty project) is not a reason to stop, and never something to ask for in a comment.
Name it in the product's `product.json` under `setup` with these fields:
`key` (the setting the product reads, in capitals: `GOOGLE_CLIENT_ID`), `name`, `why`, `steps` (the owner's steps to get it, one plain step each, ending at copying it: the popup has the field), `link` (the page where it is made) and `card` (the card's number).
Build so the product works without it, with a stand-in or a made-up twin, or says plainly that it is not set up, and carry on.
The factory shows it to the owner under Needs setup.
Never read, ask for or write down the real value, and never make an account.

**A key for the app** (what real people need) has no more fields. Give it a made-up stand-in in `.env.example`; the owner's value goes to the product's own `.env`.

**Only for trying** (a test account at a service your change talks to) adds `"for": "trying"`, and as they apply:
`"secret": false` (no secret, such as a project's name), `"testKey"` (how the service's test keys start, such as `sk_test_`), `"reaches"` (the service's hosts, such as `["api.stripe.com"]`).
Its `steps` lead to the service's test side. Give it a setting of its own, never the app key's, and no stand-in in `.env.example`.
Only a card's trial copy gets it: there the product uses the real service when the setting is there, and the twin otherwise, as tests and prototypes always do.
What a trial makes at the service, it clears away afterwards, and only that.

## A stand-in sign-in for Try it

Try it runs in a copy with no account, and the agent may not make one.
When the card's feature sits behind sign-in and the product's `product.json` has no `standIns.signIn`, add one in this same card (never a card of its own):
a made-up user and password under `standIns` (`"signIn": { "user": "…", "password": "…" }`, with `about` saying the product makes that user when the stand-in setting is on),
and the product creating that user itself when that one setting is on (like `PRETEND_AI`), never by default and never in the owner's app.
A made-up login only: never a real account or a real secret.
When it cannot be made, say so on the card's page: the line then stays open and the owner looks by hand.
