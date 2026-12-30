## Stop now works right after asking Codex

Stop pressed in the first seconds used to do nothing. Now Kobble remembers the press and carries it out as soon as it can. If Codex is still going 3 seconds later, Kobble closes it. A question Codex never got to work on is read with your next message.

![Sprocket after three questions to the real Codex: the answers to the stopped ones never came, and the next message is answered](issue-1498-next.png)

- [x] In Sprocket's chat with the real Codex (GPT-6.2-Sol), Stop right after asking ended the turn and no answer came in the next 20 seconds
  Pressed at once: the turn ended about 3 seconds after asking. Pressed after about 1 second: Codex did not stop by itself, so Kobble closed it about 3 seconds after the press (the log says so).
- [x] The next message was answered after both, and Codex knew the stopped question
- [x] With a stand-in Codex: late confirmation, never confirms, still starting, refuses the first Stop, and the time limit for a Codex that never confirms
  These six tests all failed without the fix. The near checks and tests pass (121).
- [ ] Not tried: Doodle's chat, and stopping a build, a plan or a try-out on Codex (they use the same code)

What turned out differently from the plan, or is worth knowing:

- A chat's **very first** message, stopped before anything was written, is not read again when Codex had already started on it: the chat starts a new conversation, as it does on Claude Code today. I left that as it is.
- An existing test pressed Stop after 100 ms and relied on the press being refused until Codex had confirmed. It now waits for the first words, which is what it meant to test.
- The core's `ClaudeResult` gained an optional `unbegun`. Nobody has anything to do for it.
- What the chat keeps for its next turn moved into `talk-next-turn.ts`, because `talk.ts` was over the size limit.
- Why Codex once stayed silent for over two minutes is still not known. One Stop now ends such a turn.
