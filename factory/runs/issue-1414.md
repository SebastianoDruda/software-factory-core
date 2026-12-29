# A saved language that cannot be read is now said, and read again

**Before:** with German saved and the read blocked, Settings marked "As the browser" as chosen, said nothing, and stayed on English even after the block was lifted. I made this happen in the running page before changing anything.

![Before: reading blocked, "As the browser" shown as chosen](issue-1414-before.png)

**Cause (proven):** the page read `/api/language` once and ignored a failure, so "not read" looked the same as "As the browser".

**Now:** no choice is marked, Settings says the saved language can't be read and why, and the page keeps trying until it works. The box is in English, Italian and German.

![Computer: the message, no language marked](issue-1414-computer.png)

![Phone: the same](issue-1414-phone.png)

## Tried in the running page

- [x] Read blocked: message shown, no choice marked, retries after about 1, 2 and 4 seconds (later pauses grow to at most 30 seconds)
- [x] Block lifted: German came back without a reload
- [x] Italian picked while reading fails: it stays, also after the block is lifted
- [x] Phone width (390 px): nothing runs off the side
- [x] Tests for the retry and for a late answer after a pick; near checks pass
- [ ] Switching to another project while reading fails (the demo has one project)
- [ ] The Italian and German message on screen (the box shows when the saved language is unknown, so it appears in the browser's language; my browser is English)

## Different from the plan

- A pick is shown once it is saved, not before, so a choice that can't be saved still leaves the page as it was. A read still running is dropped right after the save.
- When the server can't be reached, the reason reads "The factory did not answer…", as it does when saving fails, not the browser's technical "Failed to fetch".

## Good to know

- While the browser tab is hidden, the retries wait; they go on when it is shown again.
- No new log line: the page has no log of its own. The failed request shows in the browser's console.
- The demo project's saved language is back to "As the browser".
