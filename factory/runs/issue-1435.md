## A chat no longer waits for a Codex that has ended

When Codex crashes or is ended in the middle of an answer, the chat now says at once that Codex stopped in the middle of its answer, how it ended, and offers **Try again**. What Codex printed goes into Kobble's log, not into the chat.

Before the fix (seen while it was built, with the real Codex), half an answer stayed on screen as if it were still being written, and **Stop** did nothing.

![Before: half an answer, still shown as working](issue-1435-before.png)

![After: Sprocket's chat gives the reason and Try again](issue-1435-after.png)

I ended the real Codex again, this time under Doodle, on a small Codex model. The reason stood there within 2 seconds, and was still there after opening the page anew, also in German and in Italian on a narrow window:

![The same in Italian on a narrow screen](issue-1435-italian.png)

- [x] A Codex ended in the middle of an answer fails the chat within seconds and says why

  Seen with the real Codex in Doodle's chat (and in Sprocket's while it was built). To try it: choose Codex for a kobold, ask something long, end the `codex` program.
- [x] **Try again** asks the same, and the question shows once, also when pressed twice

  A double click started one answer, not two.
- [x] **Stop** shows no failure

  Stop pressed 7 seconds into an answer ended it quietly. Pressed very early it can be ignored, see below.
- [x] Also when Codex exits with an error, ends right after starting an answer, leaves another program running, or had already finished

  Tests with stand-ins for Codex, which I ran again. "auth" in what it printed is not told as "signed out".
- [x] The sentence reads right in English, German and Italian
- [ ] A card being built ends with this reason when its Codex ends

  Not tried. It goes through the same code. To try it: choose Codex for Bolt, start a small card and end `codex` while it builds.

**Found beside this card, not caused by it**
- **Stop** pressed in the first seconds, before Codex has confirmed that it began, does nothing and the answer runs to its end. I saw it once with the real Codex and again with a stand-in. It has its own card, #1498.

**Good to know**
- Settings shows the signed-in Codex as not signed in. That is card #1475.
- For this, Doodle in the demo was set to Codex and is back on Claude Code. The demo has one new exploration about reordering.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsettings%2Fai-models%22%2C%22setUp%22%3A%22%22%7D -->
