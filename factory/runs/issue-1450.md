# Trying a used-up GitHub limit is now one command

In the demo, `npm run demo:case -- <name>` has three new cases. No script of your own is needed.

| Case | What happens |
| --- | --- |
| `github-limit` | The limit is used up at once |
| `github-limit-after-build` | It runs out just as **Build** ends |
| `github-limit-after-try` | It runs out just as **Try it** ends |

The limit stays used up for two minutes, and `end` stops it. In the two "after" cases a stand-in answers the agent's steps at once, so no AI is used. The feature check's notes and the docs point to these cases.

![The Factory page during github-limit](issue-1450-factory.png)

![The Home page during github-limit-after-build](issue-1450-home.png)

## Tried in the demo

- [x] After Build: the card waited, then reached Review by itself, and Build ran once
  One whole run took 2 min 47 s, 2 min of it waiting.
- [x] After Try it: the same, and Try it ran once
  One whole run took 3 min 7 s, 2 min of it waiting. Build took 50 s of it here, against 9 s the first time: the time passed before the agent's session began, where Kobble starts the copy's products.
- [~] At once: the card carried on by itself, but much later than two minutes
  It was taken 6 min 30 s after the command, at the next regular reading of the board (every 5 minutes), and was in Review after 8 min 30 s. The command now says this. The real Claude built and tried this small demo card.
- [~] Windows, and a demo whose builder runs on Codex: the two "after" cases say why they cannot work
  Checked by a test only, not on Windows or with Codex.
- [x] Tests: the limit itself, and one full run for Build and one for Try it (about 15 s together)

## Different from the plan

- **The card says nothing while the limit is on.** Kobble cannot write its note on the card, because the board refuses that too. The Home page says why and until when, and so does a freshly loaded Factory page.
- **An open Factory page stays silent** when the limit runs out in the middle of a build. That is a fault in Kobble that was there before; it has its own card, #1483.

## Not sure about

- If you run `end` while a card still waits in an "after" case, and a later check on it fails, the real Claude is asked to continue a conversation only the stand-in had. I did not try this.
- A card built by the stand-in gets one extra made-up file, `till/stand-in.md`, in the demo.

In the demo project I made cards cut off in the middle (`end` took them away), moved #48 and #49 to Backlog, and switched Bolt off again.
