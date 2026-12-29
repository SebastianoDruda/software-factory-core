# Sketches that are slow to start now all end up running

A board whose sketches or cards are too slow to start together now goes through one round of still pictures, then brings them back one by one. All stay running. A card you clicked is no longer stopped just because its neighbours were still starting.

![Three cards, two of them slow, all running and clicked](issue-1344-after.png)

- [x] Seen before the fix: two cards busy for 7 seconds beside a good one swapped between still picture and starting for 105 seconds, never all running
- [x] The same board after the fix: all three run from 43 seconds on and stay to 105; a click works in each
- [x] Built page: three cards slow for 4 seconds beside one that never ends. Only that one is stopped, the others run from 48 seconds
- [x] Tests in `sketch-suspects.test.ts` for the plan's cases failed before the fix and pass now; the older ones are unchanged
- [~] A clicked card that hangs when tapped is still stopped, and one that comes back too late does not stay away: tested with a pretend clock only

Good to know:

- The first round is as before, so such a board takes about 40 seconds before everything runs.
- If one is not heard in time when it comes back, the rest return at once. That can cost one more round, after which they run.
- A sketch that starts well and hangs by itself later can still cause repeated rounds, as the plan says. I made no card for it: I have not seen it happen.
- The trial boards were made in the demo project and removed again. Opening one made Doodle answer once by itself, which used a little of the Claude allowance.
