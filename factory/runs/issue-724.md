# A build no longer needs GitHub to read its own card

The agent's first message already held the card's title, text and conversation. It now also says that this is all of the card, so there is nothing to fetch.

**What the agent is now told**

- Don't read your own card again. If reading it from GitHub fails, carry on.
- If another card can't be read, ask on your card and name the one you couldn't read.
- If your card makes clear that the other one is only background, carry on and say on the page what you couldn't read.
- When in doubt, ask.

**Mimic** gets the same text. Where Bolt asks, Mimic ends with **Needs you**, because its guide tells it not to ask.

- [x] The message for Build and for Mimic says this, and a test fails if it stops saying it

  `packages/server/test/first-message.test.ts`. I ran that file, not the whole suite.
- [x] The docs say it too

  `docs/reference/features/factory/builder.md`
- [ ] A real agent follows it when GitHub can't be reached

  I did not run an agent with a broken connection: the demo board is kept on this computer, so a card read there does not go to GitHub. You would see it on the next build that hits this.

**Not changed**

- No copy of other cards is kept locally, as planned.
- I did not find why the connection failed in the original run.
- Kobble's server has no "What must always work" list on this branch. Card #1124 is already adding one, so I did not write a second.
