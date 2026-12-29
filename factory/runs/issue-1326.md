# The waiting tool can now wait for a demo card

`wait_for` takes one more optional value, `demo`: the demo project's folder. The card is then read from that demo's board, every second. Without it, the team's board is read as before.

**It was worse than the card says.** I asked the old tool for demo card #901 to reach Review. The demo's #901 was already in Review, but the answer was "The card is in Backlog": it had silently read the team's own #901. A number the team's board doesn't have (#99999) failed with "There is no card".

**Now**
- The answer says which board it read ("on the team's board" or "on the demo's board").
- Only your copy's own demos (`<copy>-demo…`) with a board kept on this computer are accepted. Anything else is refused, and the message says to wait for words on the demo's page instead.
- A card missing from the team's board gets a hint to name the demo.

Nothing changes on screen, and a company has nothing to do.

- [x] A wait on a demo card ends when the card moves
  By hand, on this copy's running demo: a second process moved demo card #1 to To do after 4 s, and the wait ended at 6 s. This used the new code through a small script, because my own `wait_for` is still the old one.
- [x] When both boards have the same card number, the demo's card is read (test)
- [x] A folder that isn't your own demo is refused, also a link that leads out of one (test)
- [x] A missing card, or a demo without a board, says how to wait instead (test)
- [x] Without a demo, the team's board is read as before (test)
- [ ] A Build or Mimic session using `demo` by itself: it takes effect once this is merged and Kobble is updated

The new value is in the tool's description, the page on how a step waits, the card page, the demo lesson and the server's trying notes. I didn't update the build and try-it skills: the tool's description tells the agent.
