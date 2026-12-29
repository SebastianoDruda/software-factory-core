# Sketches that are slow to start now all end up running

When the cards or sketches on a board are too slow to start together, the board still shows still pictures for one round. Then it brings them back one by one, and they stay. A card you tapped is no longer blamed just because its neighbours were still starting.

I tried this at the built page, on boards I made in the demo project and removed afterwards. Two cards on each slow board keep the computer busy on purpose while they start.

**Before (main), after 105 seconds:** the same board never had all three running.

![Old version: the three cards after 105 seconds, still not all running](issue-1344-before.png)

**Now, after 105 seconds:** all three run and answer a tap.

![New version: all three cards running, each tapped](issue-1344-after.png)

- [x] The bug happens without the change

  With main's version of the one changed file, on two cards busy for 7 seconds beside a good one: they kept swapping between still picture and starting for 105 seconds. Five of the new tests also fail on it.

- [x] Slow cards all end up running and stay running

  Two cards of 7 seconds and a good one: all run from 44 seconds to the end at 105, and each answers a tap.

- [x] A card that never ends is still the only one stopped

  Three cards of 4.5 seconds, one endless one and one more: only the endless one says it stopped working. The others run from 54 seconds on.

- [x] A card that hangs when you tap it is still stopped

  Tapped after everything was running: one more round, that card stopped, the two slow ones came back and ran.

- [x] Leaving a slow board in the middle of the round and coming back

  Went to another board (its cards ran normally), then back: all three were running after 39 seconds.

- [~] A card that comes back too late, or is removed while the others come back, leaves no card stuck as a still picture

  Tested with a pretend clock only (`sketch-suspects.test.ts`, 12 tests pass). I did not make these happen in the browser.

**Good to know**

- The first round is as before, so a board this slow takes about 40 to 55 seconds before everything runs.
- If one card is not heard in time while coming back, the rest return at once. That can cost one more round.
- A card that starts well and hangs by itself later is not covered, as the plan says. I have not seen it happen.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fplanning%22%2C%22setUp%22%3A%22%22%7D -->
