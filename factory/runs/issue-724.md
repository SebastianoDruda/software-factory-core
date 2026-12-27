# A build no longer needs GitHub to read its own card

The build agent's first message already held its card. It now also says that this is the whole card, so there is nothing to fetch. You won't see any change on Kobble's screens.

**What the agent is now told**

- Don't read your own card again. If reading it from GitHub fails, carry on.
- If another card can't be read because GitHub can't be reached, ask on your card and name it.
- If your card makes clear that the other one is only background, carry on and say on the page what you couldn't read.
- When in doubt, ask.

Where Bolt asks, Mimic ends with **Needs you**.

- [x] Build and Try it both get the new text

  I printed both messages from the real code and read them. The test file for the message passes (8 of 8). I did not run the whole suite.

- [x] "This is all of the card" holds for its text, conversation and pictures

  I read how the message is put together: comments on the card and on its pull request are both in it, and the card's pictures are saved and listed below it.

- [x] A fresh AI reading the text made the right choice about another card

  I gave two fresh agents the new wording and a failed read of card #3:
  - The card only said "we noticed this while working on #3": it carried on and said it would note on the page what it couldn't read.
  - The card said "add the closing line we agreed on in #3": it stopped to ask for the line, and did not guess.

  This was a reading exercise with one try each, not a real build.

- [ ] A real build carries on while GitHub can't be reached

  I couldn't cut the connection here: the demo board is kept on this computer, so reading a card never goes to GitHub. The next build that hits this will show it.

**Good to know**

- Why the connection failed in the original run is still not known. This card makes the build able to go on without it.
- No copy of other cards is kept on the computer, as planned.
