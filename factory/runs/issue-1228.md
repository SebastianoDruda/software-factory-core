# A sketch that is slow to start keeps running

A working sketch is no longer shown as stopped just because it takes a while to start on a busy computer. The check of the built page now says which happened: **stopped** or **was not drawn yet**.

A sketch now gets 10 seconds until it is first heard from. After that the limit is 5 seconds of silence, as before. Nothing looks different.

The price: a sketch whose script never ends from the start now takes about 20 seconds to be stopped, and the other sketches on that board may not respond until then.

**One limit that remains:** if several sketches together need more than 10 seconds to start, every time, none is stopped but the board keeps restarting them. I saw this with two test cards made to take 7 seconds each, watched for 105 seconds. A computer that is only busy for a while recovers when it calms down. The old 5-second limit had the same kind of loop. I filed it as #1344.

![The card tapped into an endless loop is stopped; the good one next to it works](issue-1228-hang.png)

- [x] A sketch that takes 7 or 9 seconds to start keeps running
  Tried on the running board with test cards. Also with a good one next to it.
- [~] Several sketches slow to start all keep running
  One slow among good ones: all run. Two slow ones: none is stopped, but they never all run (see the limit above, #1344).
- [x] A script that never ends: only that sketch is stopped
  Stopped after about 18 seconds, and the good one runs again.
- [x] A sketch that hangs after a tap is still stopped
  Stopped about 10 seconds after the tap (5 seconds of silence, then finding which one). The good one runs again.
- [x] The check says "stopped" or "was not drawn yet"
  Run with a failing card and a missing sketch: it said one of each. On the normal demo board it passed.
- [x] Doodle's look at the board waits for a slow card
  A card that takes 9 seconds to start was drawn and not marked stopped in Doodle's picture. This ran the look itself, without asking Doodle.
- [x] The Board gallery still shows every card, and none is stopped
- [ ] The check passes repeatedly while the computer is kept busy
  I ran it once, not under load I made, since other cards were running here. The builder reported 7 passes in a row.

**Not seen by me:** the fault on the version before this change. I also don't know which of the two causes hit the run that once failed; the check will tell them apart if it happens again.

To try these cases I swapped test cards into the demo board inside the browser, or used a throwaway demo project. Nothing was saved.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fplanning%2FX-6%22%2C%22setUp%22%3A%22%22%7D -->
