# A missing Codex now says so, and a deaf one no longer ends Kobble

With Codex chosen, a chat now says what is wrong with the program instead of telling you to update it. The cases are: not on this computer, there but it does not start, its folder is gone, or it stopped reading what Kobble sends it.

**Before:** Doodle told you to update a Codex that was not there.

![Before: Doodle says to update Codex](issue-1334-before-doodle.png)

**After:**

![After: Doodle says Codex is not on this computer](issue-1334-doodle.png)

Sprocket says the same:

![Sprocket says Codex is not on this computer](issue-1334-sprocket.png)

- [x] With Codex missing, Doodle and Sprocket say it is not on this computer and what to do
    Tried in the running product.
- [x] With a Codex that starts and then stops reading, Kobble keeps running
    Tried in the running product with a made-up program. The chat said "Codex stopped reading what Kobble sends it (EPIPE)".
- [x] A Codex that may not be run, or names a missing program, says it could not be started
    Tried in the running product: the chat named EACCES and ENOENT and said to run `codex --version`. A pressed-twice "Try again" did no harm.
- [x] A missing working folder is named
    Tests only.
- [x] After a failed start, a working Codex answers again without restarting Kobble
    Tried in the running product with a made-up program: "Try again" cleared the error. An unknown setting still saying to update is covered by the tests.
- [x] A card waits for Bolt while Codex is missing
    Tried in the running product. The card stayed in To do, and its comment said the program was not found and what to install. The card itself shows the general "cannot be run" sentence, as before this change.

**Where the plan and the running product differed**

- The process ending when the program is missing was already fixed (#1232). The crash left was the one where Codex stops reading.
- A Codex that stops reading is also not told as needing an update.

**Good to know**

- A company has nothing to do.
- A Codex that starts and ends at once (a broken install, for example) is still told as needing an update, with what it printed after it. This was so before; it is now #1437.
- A Codex that ends in the middle of an answer still seems to leave the chat waiting. That is #1435 (from reading the code, not tried).
- #1338 added a test expecting Codex's raw `spawn … ENOENT` words. It now expects the new "not on this computer" words, as this card's plan asks.
- No real AI answered anything: made-up programs stood in for Codex, set by changing one line of the demo's start script, which is put back. The demo project got one card, #921 "Add a closing line", and two of its cards were moved to Backlog.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsettings%2Fai-models%22%2C%22setUp%22%3A%22%22%7D -->
