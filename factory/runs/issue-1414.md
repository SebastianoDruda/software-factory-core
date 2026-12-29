# A saved language that cannot be read is now said, and read again

**Before:** with German saved and the read blocked, Settings marked "As the browser" as chosen, said nothing, and stayed on English even after the block was lifted. Build made this happen in the running page before changing anything.

![Before: reading blocked, "As the browser" shown as chosen](issue-1414-before.png)

**Cause:** the page read `/api/language` once and ignored a failure, so "not read" looked the same as "As the browser". The fix removes that cause.

**Now:** no choice is marked, Settings says the saved language can't be read and why, and the page keeps trying until it works.

![Computer, English: the message, no language marked](issue-1414-computer.png)

![Computer, German browser](issue-1414-de.png)

![Phone width, Italian browser](issue-1414-it.png)

## Tried in the running page (built version)

- [x] Reading fails: a message with the reason, and no language marked

  Tried with an error answered by the server and with the connection refused. Both were staged in the browser; the rest was the real server.

- [x] It keeps trying, and switches to the saved language without a reload

  Retries came after about 1, 2, 4, 8 and 16 seconds. Once reading worked, the saved language appeared.

- [x] A language picked while reading fails stays

  I double-pressed Italiano: it was saved, the message went away, and it was still Italian after a reload.

- [x] Switching project while reading fails

  Switched from Acme to Portal: the page kept trying for Portal and showed German once it could. Switching back while reads failed again kept German.

- [x] The message in English, German and Italian, on computer and phone width

  Nothing runs off the side.

## Different from the plan

- A pick is shown once it is saved, not before, so a choice that can't be saved leaves the page as it was.
- When the server can't be reached, the reason reads "The factory did not answer…", not the browser's technical message.

## Good to know

- While the browser tab is hidden, the retries wait; they go on when it is shown again (from the code, not tried).
- The demo's saved language is back to "As the browser".

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsettings%2Fthis-computer%22%2C%22setUp%22%3A%22%22%7D -->
