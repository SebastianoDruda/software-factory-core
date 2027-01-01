# A card that a newer decision has overtaken now waits for you

Before a card goes to To do, Kobble compares it with what was written down on main since the card's text was written: decision records, the shared memory, feature pages and the lists of what must always work. An overtaken card waits in Backlog, in **Your turn**, with **Change it to match** (suggested), **Build it as written** and **Close card**.

![The question on a card that asks for cash after the shop decided to take none](issue-909-window.png)

- [x] A card that contradicts a newer blueprint rule is held and names the decision
  Tried in the demo project with the real AI: a card "pay cash at the counter", then a commit on the demo's main saying the shop takes no cash, then `card agree` (#927).
- [x] The tile says "A newer decision overtook this", and the window shows the decision, with Read more, both answers, own words, Ask Sprocket and Close card
- [x] **Change it to match** sends the card to To do
  I moved #927 back to Backlog afterwards.
- [x] Nothing written since: no AI run. No answer from the check: the card goes on. A card held once is not asked again about the same decision
  Seen by tests in `readiness.test.ts` with a pretend check.
- [~] The same check on an exploration's hand-off and on Signals (send, move an issue, add to a card in To do)
  The code is wired in and the existing tests pass. I tried only `card agree` for real.
- [ ] The phone layout and the Italian and German words on screen
  The words are there in all three languages. I did not look at them in the app.

**What differs from the plan, or is worth knowing**

- For `card agree`, "when the card's text was written" is the day the card was made, not when the plan file was written. For an exploration it is the day it began (or was kept for later), and for new Signals cards the first signal's date.
- Signals added to a card are checked only when that card waits in To do.
- A ticket held for this still reads **Bolt has it** on the Signals page. The card shows in Your turn. Only the Kobble case changes the Signals row.
- I did not run all of the tests near the change in one go (it takes longer than one command may). I ran about 350 of them and the type check; the factory runs the rest.
- A company has nothing to do.
