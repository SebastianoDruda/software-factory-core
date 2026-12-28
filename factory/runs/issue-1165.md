# Pressing Send twice on a new idea no longer stops Doodle

A second press of Send (a double-click, or Enter twice) is now ignored until the first has arrived. Doodle gets one message and answers it.

**Why it broke.** Doodle needs a moment to get ready before it starts answering, and did not count as busy during that moment. A second press started a second answer, which closed the first.

Also changed:
- Anything else said in that moment, for example by a teammate, now goes into the same answer. **Stop** works there too.
- The error no longer ends in two full stops.

Before, on the old code (I reproduced it):

![Two identical messages and "The conversation was closed.."](issue-1165-before.png)

After, double-clicking Send with the real AI:

![One message, and Doodle asks a question](issue-1165-after.png)

- [x] Double-click Send on a new idea: one message, answered by Doodle (real AI)
- [x] The same again after the last tidy-up of the code: one send, one message (I did not wait for the answer)
- [x] Tests for words said, and Stop pressed, while Doodle gets ready, and for the ignored second press
- [x] Lint, types, format, the other code checks and the related tests pass
- [ ] The whole test suite: it runs longer than one command allows here, so it is left to the factory's next step
- [ ] Enter twice: not tried in the browser (it uses the same send as the button)

One thing to know: if Stop is pressed before Doodle has started, your message stays in the chat, but Doodle never reads it. Before, Stop did nothing at that moment.

Both copies of the product lack an example settings file for `packages/server/.env` and `packages/dashboard/.env`; nothing here needed them.
