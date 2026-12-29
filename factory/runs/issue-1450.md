# Trying a used-up GitHub limit is now one command

In the demo, `npm run demo:case -- <name>` has three new cases. No script of your own is needed.

| Case | What happens |
| --- | --- |
| `github-limit` | The limit is used up at once |
| `github-limit-after-build` | It runs out just as **Build** ends |
| `github-limit-after-try` | It runs out just as **Try it** ends |

The limit stays used up for two minutes. In the two "after" cases a stand-in answers the agent's steps at once, so no AI is used.

![The Home page says why the board cannot be read, and until when](issue-1450-home.png)

## Tried in the demo

- [x] At once: Kobble says the limit is used up and until when, then carries on

  After the two minutes, **Read it again** on the Factory page had Bolt take the card straight away. Left alone, it is taken at the next reading of the board, within five minutes.

  Bolt then started building with the real Claude. I switched it off.

- [x] After Build: the card waited, then reached Review by itself, and Build ran once

  About 2 min 50 s from the command to Review, 2 min of it waiting.

- [x] After Try it: the same, and Try it ran once

  About 2 min 40 s.

- [x] A second run works too, after a fix

  It did not before. After `end`, the next `interrupted` card got the removed card's number, and with it that card's history. It showed as Done at once, or skipped Try it, so the limit never ran out. A removed card's number is no longer given out again.

- [x] A card built by the stand-in says it is made up, and "1 not tried"

  It ticked "Nobody tried it" as working. I fixed that. I also made its made-up file differ each time, so that a second stand-in card has something of its own even after the first was merged.

  ![The card after a stand-in run](issue-1450-card.png)

- [x] `end` stops a case while a card is still waiting

  It also removes the card that `interrupted` made.

- [~] Windows, and a demo whose builder runs on Codex: the two "after" cases say why they cannot work
  <!-- software-factory:needs windows -->

  Checked by a test only, not on Windows or with Codex.

## Different from the plan

- **The card says nothing while the limit is on.** It still shows "Building", because the board refuses Kobble's note too. The Home page and a freshly loaded Factory page say why.

  ![The Factory page during the wait](issue-1450-factory.png)

- **An open Factory page stays silent** when the limit runs out in the middle of a build. That fault was there before and has its own card, #1483.

## Not tried

- [ ] After `end`, asking for a change on a card the stand-in built

  The real Claude would be asked to continue a conversation only the stand-in had. I did not try it. It concerns only the demo.

In the demo project I moved #48 and #49 to Backlog, merged one stand-in card, and switched Bolt off again. Sieve and Doodle also ran by themselves there with the real Claude.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%22%2C%22setUp%22%3A%22%22%7D -->
