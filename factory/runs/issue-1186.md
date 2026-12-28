# A card now says when Claude can't be reached

**What was wrong.** It was not your computer's network. In a card copy with the real AI on, the demo card's session was told the card's own folder. That folder has no real-AI switch, so Claude was sent to a dead address. Meanwhile the board card stayed on an old line.

**What is different now**

- From Claude's first try that gets no answer, the card says "Claude could not be reached: trying again" (English, German, Italian).
- The line under Bolt on the board card now follows what Bolt does.
- A card built by a copy's own Kobble keeps the real AI that the copy switched on.

![The test card on the board while Claude is out of reach](issue-1186-built-page.png)

Two smaller fixes came along, each for a check that failed on this computer: a demo project behind a linked folder is recognised again, and the built page's check works with your Chrome 159.

**Tried** on the built page, with a made-up board and GitHub, and the AI left off so that Claude was out of reach

- [x] A card Bolt builds says Claude can't be reached, and keeps saying so through the further tries

  Watched for about 20 minutes. The card's Live tab shows the same:

  ![The card's Live tab](issue-1186-live.png)

- [x] It still says so after a reload, on a narrow screen, and in German and Italian
- [x] The new guard passes the real AI on to a card's session

  I ran the chain of programs with this card's guard and a real Claude (one short question): it answered "Hello".

- [ ] A demo card answered by the real AI inside a running copy

  A copy's products load the guard of your installed Kobble, so this works only once a release with this change is installed. To try it then: switch the real AI on in a card's copy and let its demo builder take a small card.

- [ ] The line gives way to Bolt's next step once Claude answers again

  Claude stayed out of reach the whole time I watched.

**Found beside this card**

- After all tries fail, the card should show as paused for 10 minutes. It started again at once, because the 10 minutes are counted from when the step began. This card does not change that; it is #1252.

**Unsure**

- After a single dropped request, the line may stay until Bolt's next action, although Claude already answers. I read this in the code and did not see it.
- The first demo card once waited with "the agent's command cannot be run" during building. It did not happen again (#1224).

**In the demo project** I made card #921 and left it in Backlog. #48 and #49 are back in To do, and Bolt is off.

This card is a bug.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%22%2C%22setUp%22%3A%22%22%7D -->
