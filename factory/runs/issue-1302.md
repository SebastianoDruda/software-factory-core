# A wait now ends when nothing more happens

When Bolt or Mimic wait for words on a page and the words can no longer come, the wait now ends by itself. It ends after **90 seconds in which neither the page nor the apps' logs changed**, and shows the page and the log. The agent then decides: look, or wait again. A running clock or "3 min ago" does not count as a change. No screen changes, so there are no pictures.

The Build and Try it guides now say to wait for what happens instead of pausing for a guessed time.

## How long the waits of this try-out took

I ran this copy's waiting code with the same kind of browser a step uses:

| What was waited for | Time asked | Came back after |
| --- | --- | --- |
| Words that appear after 5 seconds | 600 s | 5 s |
| Words that never come, on a still page | 600 s | 91 s |
| The same, on a page with only a clock and "91 s" counting | 600 s | 92 s |
| A sign that should go away, but stays | 600 s | 91 s |
| Words that never come, on the demo's board | 200 s | 92 s |
| A page that gets a new line every 20 s | 150 s | 150 s (the full time) |
| Words that never come, while the real Doodle answered | 420 s | 163 s (about 90 s after the answer was done) |

While Doodle worked, the page once stayed still for **34 seconds**. The build's own try saw 14 seconds. 90 seconds still leaves room, but less than the first number suggested.

- [x] Words that appear end the wait right away
  5 seconds in my run. The build's try with Doodle: 32 seconds, as the answer finished.
- [x] Work that ends without the words comes back soon after all is quiet
  The rows above. A test also checks that the log's last lines come with it.
- [x] Work that goes on is waited for up to the time asked
  Seen with a changing page. A changing log is covered by a test with pretend time only.
- [x] A real answer from Doodle is seen without a fixed pause
  One real message in the demo's exploration X-1.
- [x] #1298 and #1254 are told that this card answers them
  Both have a comment.

## Good to know

- **Silent long work** (for example a test run of several minutes that shows nothing on the page or in the log) now comes back after 90 s. The sentence says it may still be working, and the agent can wait again.
- A page or log that keeps changing by itself in another way (a poll that writes a line each time) still waits the full time.
- **Not seen:** an agent reading the new tool text and acting on it. This step's own waiting tool still ran the old code.
- The new tests are in `step-tools.test.ts`, where the other waiting tests are, not in `tools-wait.test.ts` as the plan said.
- In the demo project, Doodle answered three messages in exploration X-1 across the build and this try, and may have added a sketch to its board.
- I changed one thing: the figure in the docs about how long Doodle's page stays still (14 → 34 seconds).
