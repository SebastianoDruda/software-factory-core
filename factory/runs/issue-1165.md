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

## The red check before the pull request

No test failed (3039 passed, 6 skipped). The step turned red because Node found one coverage file empty and could not write its coverage report.

I ran the whole suite again in two halves: 3,045 tests, no failures, no empty file. So it is intermittent, I could not reproduce it, and **it is not fixed**. It may show up again. I did not make the check retry or ignore it. It now has its own card, #1223.

- [x] Double-click Send on a new idea: one message, answered by Doodle (real AI)
- [x] The same again after the last tidy-up of the code: one send, one message (I did not wait for the answer)
- [x] Tests for words said, and Stop pressed, while Doodle gets ready, and for the ignored second press
- [x] Lint, types, format and the other code checks passed before the pull request
- [x] Every test passes, run in two halves
- [ ] One whole run with the coverage figures: it takes longer than one command allows here
- [ ] Enter twice: not tried in the browser (it uses the same send as the button)

One thing to know: if Stop is pressed before Doodle has started, your message stays in the chat, but Doodle never reads it. Before, Stop did nothing at that moment.

Both copies of the product lack an example settings file for `packages/server/.env` and `packages/dashboard/.env`; nothing here needed them.
