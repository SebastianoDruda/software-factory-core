# A long wait on a page ends with an answer

**What is different** (nothing on screen changes; this is what agents get back)

- Kobble's wait now answers when the page can no longer be read. It says why, shows what it saw last, and writes the reason to Kobble's log.
- The browser no longer throws away an agent's page because the agent was slow to reply to it, for example on a busy computer ("Session not found").
- A browser error is no longer mistaken for the page's text. Before, a wait for words to disappear could wrongly say they had.

I ran the changed wait with a real browser on a made-up page that kept changing. When the session ended during a wait, the agent got this:

```
Not yet after 7 s, the page can no longer be read: the browser says: it answered 404: Session not found

The last thing it saw. The page then:
… heading "Import", paragraph "row 5" …
```

- [x] A wait ends with an answer when the page stops being readable

  Works: tried by ending the browser session during a wait. The last page seen was in the answer, and Kobble's log had the reason.

- [x] Ordinary waits still work

  Words appearing after 8 s were found. Words that never came gave "Not yet after 20 s" with the page. A page that took 12 s to load was waited for.

- [x] "Session not found" from a late reply is fixed

  I removed the fix for a moment: its test failed with exactly "Session not found". With the fix it passes.

- [x] A popup message on the page (an alert) gets a clear answer

  The wait ends at once, says a popup is open, quotes its message and says how to close it. This is new: before, the browser's error text was read as the page, so a wait for the popup's words said "It happened". I let more of the message through so long popups are not cut off.

- [ ] Waits of 3 to 10 minutes get an answer with Claude and with Codex

  I did not repeat these, to spare the owner's AI usage. The builder reports real runs of 200, 320 and 545 s with both, each answered. A full 10 minutes was not run by anyone (a command here stops at 10 minutes). Both agents are set to allow a tool 11 minutes.

- [ ] The "closed connection" report

  Nobody has seen it happen and its cause is unknown. Nothing was built for it.

**Good to know**

- Both reports said "after about 3 minutes". The late-reply fault can happen at any moment, so it may not explain all of what they saw.
- Kobble's page did not start in this copy (no answer within 60 seconds). This change does not touch its screens.
- The team could add example settings files (`.env.example`) for the server and the page.

<!-- software-factory:untried server -->
## Changed, but not tried running

The card changes these, and they were never started while it was tried:

- Kobble's server
<!-- /software-factory:untried -->
