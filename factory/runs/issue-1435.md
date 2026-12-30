## A chat no longer waits for a Codex that has ended

When Codex crashes or is ended in the middle of an answer, the chat now says at once "Codex stopped in the middle of its answer", how it ended, and offers **Try again**. What Codex printed goes into Kobble's log, not into the chat.

**Seen before the fix**, in this copy's demo with the real Codex: it was ended mid-answer, the chat kept showing it at work, and **Stop** did nothing either.

![Before: half an answer, still shown as working](issue-1435-before.png)

![After: the reason and Try again](issue-1435-after.png)

- [x] Ended in the middle of an answer, Sprocket's chat fails within seconds and says why (real Codex, on its cheapest model, not a stand-in)
- [x] **Try again** asks the same, and the question shows once
- [x] **Stop** shows no failure
- [x] With stand-ins: an error exit, a kill, an end right after the start, "auth" in what it printed (not told as signed out), and a finished answer stays good
  Four of these tests waited out their time without the fix.
- [x] The sentence in English, Italian and German (tests of the page's words; only English was looked at in the page)
- [ ] A card's build ending this way was not tried; it goes through the same code

**Turned out differently from the plan**
- Stop did not end such a chat at all, not only when pressed just as Codex ended. The same fix covers it.
- One more way to wait was closed: a program that Codex started can outlive it and hold its output open. Kobble now stops listening one second after Codex ends.

**Good to know**
- The demo's Settings showed the signed-in Codex as not signed in. That is card #1475, left as it is.
- The demo's Sprocket was set to Codex for this and is back on Claude Code.
