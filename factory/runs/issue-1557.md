# #1557 A held port no longer reads as free on a busy computer

A part now starts only when its port **refuses** a connection. A slow answer no longer counts as free.

## Seen first, in the product

I started a Kobble server from this copy on a throwaway project with ten parts, each with its extra port held from another folder, and pressed Start on all ten. No code was changed and nothing was slowed by hand.

- Before the fix, parts showed **running** over a held port, with no message. Six did in the first round, and every one of them had a knock that ran out of time.
- The line that says why: `port 22851 127.0.0.1 time limit reached after 8351 ms (answers free)`.
- One cause is Kobble itself: on macOS it waits for `lsof` and does nothing else meanwhile, so a knock's time limit ran out before Kobble heard the answer. A very loaded computer adds longer stalls.

## What is different

- [x] No part starts over a held port. After the fix, 20 of 20 such starts were refused in the same setup; a part with free ports started.
- [x] An answer that came in while Kobble stood still is now heard, for the part's own port and its extra ports.
- [x] A port with no clear answer is knocked on again for about ten seconds. Then the part does not start: "Could not tell whether address 9100 is free", with Try again. Checked by a test, not seen on screen.
- [x] A running part with no health address keeps its light on a slow answer.
- [x] A second Kobble does not start, and a GitHub relay is not stopped, on a slow answer.
- [x] The new tests for the launcher fail on the old code and pass now. `start-problems.test.ts` passed 8 of 8 runs with the computer's load between 113 and 155.
- [~] "Says who holds it": on a very busy Mac `lsof` may not answer in time. The part still does not start, but the message says "another program" without the folder (9 of 10 in one round).

## What differs from the plan

- Besides the third answer "not known", a late answer is heard before the time limit counts. Knocking again alone would often have ended in "could not tell" although the holder had answered.
- A held port was never refused, so the plan's guess held.
- I did not load every processor on purpose. The computer was already that busy during the runs.

Kobble still stands still while it waits for `lsof`. That is its own card, #1573.

Nothing to do by hand for a team.
