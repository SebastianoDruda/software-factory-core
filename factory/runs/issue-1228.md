# A sketch that is slow to start keeps running

A working sketch is no longer shown as stopped just because it takes a while to start on a busy computer. The check of the built page now says which happened: **stopped** or **was not drawn yet**.

A sketch now gets 10 seconds until it is first heard from. After that the limit is 5 seconds of silence, as before. Nothing looks different.

The price: a sketch whose script never ends from the start now takes about 20 to 30 seconds to be stopped, and the other sketches on that board may not respond until then.

![A sketch that takes 7 seconds to start, still running after 15 seconds](issue-1228-slow-sketch.png)

- [x] The fault happened before the fix: on the running page, a working sketch that started after 7 seconds showed "This card stopped working".
- [x] After the fix it keeps running.
- [x] Three sketches, one slow to start: all keep running.
- [x] A script that never ends: only that sketch is stopped, the other runs again.
- [x] A sketch that hangs after it was running is still stopped.
- [x] The check, tried with a failing card and a missing sketch: it says "stopped" for one and "was not drawn yet" for the other.
- [x] The check passed 7 times in a row, with the computer's load between about 3 and 21. I added no load of my own, because other cards were running here.
- [x] The Board gallery's cards are the same size as on main, and none is stopped.
- [~] Doodle's look at the board now also waits for sketches that are still starting. Its existing test passes, but I did not ask Doodle to look at a slow sketch.

**How this differs from the plan:** nothing of substance. On the run that once failed, I still don't know which of the two causes it was. The first one is real, and the check will now tell them apart if it happens again.

**Also seen, left as it is:** the check sometimes ends with "Kobble cannot write its log" after its result, when its temporary folder is removed while the server is still closing. It does not change the result.

To try these cases I swapped test sketches into the demo board inside the browser. Nothing was saved in the demo project.
