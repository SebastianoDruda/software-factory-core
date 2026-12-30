## Stop now works right after asking Codex

Stop pressed in the first seconds used to do nothing. Now one press ends the answer. If Codex does not stop by itself within 3 seconds, Kobble closes it.

I tried it with the real Codex (GPT-6.2-Sol) in Sprocket's and Doodle's chats and found no fault in Stop. I changed no code.

![Sprocket: two questions stopped at once got no answer, and the next message is answered and knows both](issue-1498-chat.png)

- [x] In Sprocket's chat, Stop pressed the moment it appears ends the turn, and no answer comes

  Double-clicked: the turn ended 2 seconds after asking, and nothing came in the next 20 seconds.
- [x] A message sent right after pressing Stop is answered

  It showed as waiting for a moment, then was answered. The two stopped questions never got an answer of their own, and Codex knew both.
- [x] In Doodle's chat, one Stop (or a double click) ends the answer too

  Tried on its opening turn, on a message stopped at once, and on a long-silent answer (ended in under a second).

  ![Doodle after its stops: the last message is answered](issue-1498-doodle.png)
- [x] A Codex that confirms late, never confirms, is still starting or refuses the first Stop is stopped, and one that never confirms ends at the time limit

  Tried with a stand-in Codex by the automated tests, which I ran again: 8 of 8 pass.
- [ ] Stopping a build, a plan or a try-out on Codex in its first seconds

  Not tried: I only used the chats. They go through the same stop. To try: set Bolt to Codex, start a card and press Stop at once.

Worth knowing:

- **Codex once stayed silent in Doodle's chat for over six minutes**, until I pressed Stop. The next message was answered in 11 seconds. Stop had not been pressed on that silent message before. The same silence was reported on this card before the fix. Its cause is not known; it has its own card now, #1550.
- A chat's **very first** message, stopped before anything was written but after Codex had started on it, is not read with the next one. The chat starts a new conversation, as it does with Claude Code today.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsettings%2Fai-models%22%2C%22setUp%22%3A%22%22%7D -->
