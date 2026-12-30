# The open Factory page now says when GitHub's hourly limit is used up

**What is different:** the Factory page you keep open now says by itself why the cards wait and until when. A card that stops meanwhile no longer shows its step with Bolt at work. Once the limit opens, the message goes away.

**It happens, and this was seen before the fix.** In the demo (`interrupted`, then `github-limit-after-build`, Bolt on), the open page stayed silent and #921 still showed "Build … Step: Sync with main", although the server already held the message. Home said it, and so did the Factory page after leaving it and coming back.

![Before: the open page says nothing about the limit](issue-1483-before.png)
![After: the message appears by itself](issue-1483-after.png)
![After, on a phone](issue-1483-phone.png)

**The cause** is as Doodle's plan said: the page fetched its board again only after a good reading, a merge step or a question.

- [x] In the running demo, on the built page, never loaded again: the message with its time appeared, #922 stopped showing a step, and after the wait the message went and Bolt picked the card up again
  - GitHub's limit was pretended and a stand-in answered the agent's steps, so no AI was used.
  - After this run I split the code into small helpers for the lint check. The tests cover that last version; the browser run was not repeated.
- [x] Computer and phone width
- [x] A new test for the refused reading, a card ending while the limit is used up, and the limit opening; it fails without the fix
  - It also covers the wait for a new Kobble, and that a card's step line alone does not fetch the board.
- [x] Lint, types and the near tests pass

The docs page on reading the board says it too. A company has nothing to do.

Both demo cards I made were taken away again, the pretended limit is ended and Bolt is off.
