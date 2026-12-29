# A missing Codex now says so, and a deaf one no longer ends Kobble

With Codex chosen, a chat now says what is wrong with the program instead of telling you to update it. The cases are: not on this computer, there but it does not start, its folder is gone, or it stopped reading what Kobble sends it.

**Before:** Doodle told you to update a Codex that was not there.

![Before: Doodle says to update Codex](issue-1334-before-doodle.png)

**After:**

![After: Doodle says Codex is not on this computer](issue-1334-doodle.png)

- [x] With Codex missing, Doodle says it is not on this computer and what to do
    Tried in the running product.
- [x] With a Codex that starts and then stops reading, Kobble keeps running
    Tried in the running product with a made-up program. Doodle said "Codex stopped reading what Kobble sends it (EPIPE)". Before the fix, the same ended a process that had no catch-all with `write EPIPE` (the new test shows it).
- [x] A Codex that may not be run, names a missing program or has no working folder says which
    Tests only.
- [x] A working Codex still answers after a failed start, and an unknown setting still says to update
    Tests only, with a pretend Codex.
- [ ] A card built by Bolt with Codex missing
    Not tried.

**Where the plan and the running product differed**

- The process ending when the program is missing was already fixed (#1232). The crash left was the one where Codex stops reading.
- A Codex that stops reading is also not told as needing an update.

**Good to know**

- A company has nothing to do.
- Sprocket's chat showing nothing is #1338, which has since been merged and is now brought into this card. I did not try Sprocket in the running product again.
- #1338 added a test expecting Codex's raw `spawn … ENOENT` words. It now expects the new "not on this computer" words, as this card's plan asks.
- A Codex that ends in the middle of an answer still seems to leave the chat waiting. That is another cause, now #1435 (from reading the code, not tried).
- To try it, I pointed the demo at a made-up Codex path by changing one line of its start script, and put it back. No real AI answered anything.
