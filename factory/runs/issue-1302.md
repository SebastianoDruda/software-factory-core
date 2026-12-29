# A wait now ends when nothing more happens

When Bolt or Mimic wait for words on a page and the words can no longer come, the wait now ends by itself. It ends after **90 seconds in which neither the page nor the apps' logs changed**, and shows the page and the log. The agent then decides: look, or wait again. A running clock or "3 min ago" does not count as a change. No screen changes.

The Build and Try it guides now say to wait for what happens instead of pausing for a guessed time.

## How long the waits of this try-out took

I asked the real Doodle twice in the demo, with this copy's waiting code:

| What was waited for | Wait ended after | Longest still stretch while Doodle worked |
| --- | --- | --- |
| A word that ends the answer | 32 s, as the answer finished | 9 s |
| Words that never come, while Doodle drew a sketch | 126 s (90 s of them quiet, instead of the 420 s asked) | 14 s |

So 90 seconds leaves plenty of room for a slow answer.

- [x] Words that appear end the wait right away
  With the real Doodle, the wait came back after 32 s when the answer was there. A test also covers words that appear after a few seconds.
- [x] Work that ends without the words comes back soon after all is quiet
  The second run above, and a test with pretend time that also checks the log's last lines come with it.
- [x] Work that goes on is waited for up to the time asked
  Tested with pretend time, once with a changing page and once with a changing log.
- [x] A real answer from Doodle is seen without a fixed pause
  Run with a script that used this copy's waiting code on the demo's page. The waiting tool of this build step itself still ran the old code, so the new tool text has not been read by a live agent.
- [x] #1298 and #1254 are told that this card answers them
  Both have a comment.

## Good to know

- **Silent long work** (for example a test run of several minutes that shows nothing on the page) now comes back after 90 s. The sentence says it may still be working, and the agent can wait again.
- A page or log that keeps changing by itself in another way (a poll that writes a line each time) still waits the full time.
- The new tests are in `step-tools.test.ts`, where the other waiting tests are, not in `tools-wait.test.ts` as the plan said.
- In the demo project, Doodle answered two messages in exploration X-1 and may have added a sketch to its board.
- The waiting text moved to two small new docs pages, because the old pages were over their size limit.
