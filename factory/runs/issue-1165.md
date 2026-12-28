# Pressing Send twice on a new idea no longer stops Doodle

A second press of Send is now ignored until the first has arrived. Doodle gets one message and answers it.

**Why it broke.** Doodle needs a moment to get ready before it starts answering, and did not count as busy during that moment. A second press started a second answer, which closed the first. Now it counts as busy from the first press.

Before:

![Two identical messages, and Doodle stopped with "The conversation was closed.."](issue-1165-before.png)

After, with the real AI (double-click on Send, then Enter twice on a second message):

![Each message once, and Doodle drawing its answer](issue-1165-after.png)

## What I found and fixed

If you pressed **Stop** before Doodle had started, your idea stayed in the chat, but Doodle never read it and asked "What's your idea?". Now it reads it with your next message:

![After Stop and a second message, Doodle works on the first idea](issue-1165-stop.png)

## What I tried

- [x] Double-click Send on a new idea: one message, answered by Doodle
  To try it: Planning, New exploration, type an idea, double-click Send.
- [x] Enter twice on a follow-up while Doodle answers: the message is there once
- [x] Stop right after Send, then write again: Doodle knows the idea
  Stop worked at once, and Doodle drew the pick-up points from the first message.
- [ ] Something a teammate says in the moment Doodle gets ready goes into the same answer
  The moment is too short to hit by hand from a second device. A test covers it.

The error text now ends in one full stop. I saw that in its test only, because the error no longer happens.

One red check during the build is not explained: Node once failed to write its coverage report, although no test failed. It has its own card, #1223.

For the team: the copy has no example settings file for `packages/server/.env` and `packages/dashboard/.env`. Nothing here needed them.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fplanning%22%2C%22setUp%22%3A%22%22%7D -->
