# A card only Kobble can fix no longer enters the build line

Before a card goes to **To do** (from an exploration, `card agree`, or Signals), Kobble now asks whose problem it is. If only Kobble can fix it, the card waits in Backlog, stuck, as **Kobble's to fix**, and Kobble is told. Nothing for a company to do.

![The stuck card, reported to Kobble](issue-908-sent.png)

![Sending switched off: the words to send, on a phone](issue-908-unsent-phone.png)

![Sent from Signals by asking Sprocket](issue-908-signals.png)

- [x] Seen before the fix: a plan about the factory's own permission rules, agreed with `card agree` in the demo, went to To do
- [x] The same now waits in Backlog, stuck (real AI)
- [x] With sending on: one report to the made-up board, and the card links it
- [x] With sending off: held, nothing sent, no claim of a report; **Ask Sprocket** sent the words
- [x] A project problem that sounds like Kobble (its own `product.json` broke the checks) went to To do
- [x] Signals, through Sprocket: held, and Sprocket's small card says so
- [x] **Let it try again** moves the card to To do
- [~] Sieve's hand-off (by tap or by itself), explorations, a check that fails, Kobble's own repository
  Tests with a pretend check and board; not pressed in the running page.
- [ ] **Close card** on a held card: the existing button, not pressed
- [ ] German and Italian words not looked at on screen

**Different from the plan**

- When Sieve sorted the first try ("rules belong to the core package"), it put the signal away by itself. The other ways into To do had no such judgement.
- A held card has its own kind, **Kobble's to fix**, instead of "Could not finish".
- **Ask Sprocket** in the Stuck popup now closes the popup: it stayed on top and hid the answer, for every stuck card.
- Signals only asks whose problem it is, not whether a decision is left to you, as before.

**Unsure**

- The judgement is an AI's: tried on four made-up cards, not on real ones. A wrong hold costs one tap.
- A Signals hand-off now takes a few seconds longer.
- In the demo and in any project that never chose, sending is off. Decision 0092 says "never chosen is on"; the code says off, and I left it.

Found beside this and filed as #1325: Sprocket's hand-off of a Backlog issue makes a second card.

Tried with stand-ins: the demo's made-up board (cards and feedback). The products have no example settings file (`.env.example`): please add one.
