# A long wait on a page ends with an answer

**What is different**

- Kobble's wait now always answers. When it can no longer read the page (or card), it says so, with why and what it saw last, and writes the reason to Kobble's log.
- The browser no longer drops an agent's page because the agent was slow to answer its "are you there" check, for example on a busy computer. That was the "Session not found" report.
- A browser error is no longer taken for the page's content. Before, a wait for words to disappear could wrongly say they had.

- [x] "Session not found" reproduced, then fixed: an answer 7 s late lost the page; it now keeps it
      A new test fails without the fix with exactly that message, and passes with it.
- [x] Claude waits 200, 320 and 545 s on a changing page and gets an answer each time
      Really run, with Kobble's wait and the connection settings Kobble uses (model: Haiku). The page text was made up.
- [x] Codex waits 200, 320 and 545 s and gets an answer each time
      Really run, on gpt-6.2-sol.
- [~] A wait of the full 10 minutes
      The longest run was 545 s: one command here is stopped after 10 minutes. The wait itself stops at 600 s, and both agents allow a tool 11 minutes.
- [x] The page stops being readable in the middle of a wait: the answer has the last thing seen, and the log has why
      Tried with a real browser, by ending its session during a wait.
- [x] A page left alone for 340 s with the check off is still there
- [ ] The "closed connection" report
      It did not happen in any of the long waits, so nothing was built for it. Its cause is still unknown.

**Where this differs from Doodle's plan**

- The browser's own wait is capped at 30 seconds, so it cannot reach the 2-minute limit. No change was needed there.
- A wait gives up after three failed readings in a row, not one, so a page changing address does not end it.

**Unsure about:** both reports were seen "after about 3 minutes". The late-answer fault can strike at any time, so it may not be all of what they saw.

Not tried through the builder in the demo project: the same wait and browser code was run directly with the real agents.
