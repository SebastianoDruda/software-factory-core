# You always see that something is handed off

It works as far as I could try it. One card with Bolt's face now says where a hand-off went, and Doodle no longer claims it succeeded or failed.

![Sprocket's window after a plan was sent from it](issue-1149-try-window-done.png)

The hand-offs and pictures below used the real AI, on the demo board kept on this computer. GitHub was not involved.

**What I saw**

- [x] A plan sent from Sprocket's window: the window stays open, the top says "Handed off as #923", and the card offers Open.

  Doodle only said "I'm handing it to Bolt now". There was no grey line.

- [x] A signal that Sprocket hands to Bolt shows the same card, still there after a page reload, and Open leads to the new card.

  I typed "buidler" by mistake and it understood.

  ![A signal handed to Bolt](issue-1149-signal.png)

- [x] A plan longer than the team's limit: the card said "#922 is Planned: it waits until you let it in", and it was on the Factory page with Let in.

  I set the limit to 1 minute to get this, then put it back to 120.

  ![The Planned card on the Factory page](issue-1149-try-planned.png)

- [x] A hand-off that really fails, then Try again: "Not handed off", still there after a reload, then "On its way", then "#924 is in To do".

  I made it fail by locking the demo board's folder for a moment.

  ![Not handed off, on a phone](issue-1149-try-failed-phone.png)

  ![After trying again](issue-1149-try-again-done.png)

- [x] Claude waits five minutes for a tool instead of giving up after one.

  A stand-in tool that answers after five minutes, called by the real Claude through Kobble's own code, came back after 301 s. It was not `wait_for` itself: the demo builder could not reach Claude ("connection refused", twice), so it never got that far. Codex was not tried.

- [x] Every row of the table, on a computer and a phone, in English, Italian and German.

  These are the builder's pictures. The states were put into the page by hand.

  ![Every row on a computer](issue-1149-rows-computer.png)

  ![Every row on a phone](issue-1149-rows-phone.png)

**What I did not see**

- [ ] A hand-off that takes over a minute, with a page reload in between.

  Mine finished in seconds. The builder saw it with a temporary slow-down, which I did not repeat.

- [ ] A hand-off that stops with "Bolt needs an answer first", for real.

  My try went to To do: I answered "Send it anyway", which leaves the open points to Bolt and skips that check. That rule was there before this card. Only its look and the tests cover this row.

- [ ] One card read in under 2 s on a GitHub board of over 500, and the new reading used on real GitHub at all.

  The demo board is on this computer. I read the code, and tests cover it.

- [ ] "make sure the tickets are picked up again", three times before and after.

  The builder ran it once: about 16 s, and it named the paused cards. I did not repeat it.

**Worth knowing**

- A failure shows its reason as the system wrote it, not always in plain words. Mine was a long file path, because of how I made it fail.
- After a failure, Try again can first bring a new question from the Expert, as the Send button does. Until you answer it, the old "Not handed off" card stays under the question.
- Close #1128, #1143 and #1147 once a long `wait_for` has been seen in a real build.
- Pressing Send twice on a new idea stopped Doodle with "The conversation was closed". I don't think this card causes it; it is now #1165.
- In the demo project I made #921 to #925 and two new or sent plans, moved its To do cards to Backlog, and left the builder off.
- Please add example settings files for `packages/server/.env` and `packages/dashboard/.env`.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fplanning%22%2C%22setUp%22%3A%22%22%7D -->
