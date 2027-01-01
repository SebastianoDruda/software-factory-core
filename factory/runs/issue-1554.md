# A failed browser call now says what happened

An agent whose browser call fails is now told why, whether its action may have happened, and what to do next. A browser that has ended is started again.

I tried it with Kobble's own browser and the real Playwright browser, with no AI, by ending the browser's server during work. There is nothing to see on screen.

After the server ended during a click, the agent reads:

> Kobble restarted the browser, because the browser had ended. Your action may already have happened. Open the page again and check before you repeat it; what was on it is lost.

The next snapshot and screenshot work, on an empty page. Kobble's log says:

> A browser was restarted: its server had ended; a call failed (the other side closed the connection, UND_ERR_SOCKET)

After a call that hung for 2 minutes:

> The browser stopped answering (no answer within 120 seconds), so Kobble restarted it. Your action may already have happened. (…)

- [x] An ended browser is restarted, the next call works in the same conversation, and the log has a line saying why
- [x] After the 2-minute limit the answer also says the action may have happened
- [x] A connection cut before or during an answer gives the reason, "may already have happened", and the call is sent once

  Seen in the tests, with a pretend browser that cuts the connection.

- [x] A browser that cannot be reached says the action did not happen

  Seen in the tests.

- [x] A browser that is still running is left alone, with its page

  Seen in the tests.

- [x] A failed screenshot says that no picture was saved, and why

  Seen in the tests.

- [x] A call that succeeds is never reported as failed

  This was broken and I fixed it. When a page's text held a rare line-break character (U+2028, which text copied from some editors has), a successful call also got "the connection broke" added. For some calls, such as a screenshot, that could have replaced the real answer. Checked again with the real browser, and a test covers it.

## Worth knowing

- **Why the two reported calls failed is still unknown.** Ending the browser's server gives the reported message, but that doesn't prove it happened then. Next time, the agent's answer carries the reason.
- If the browser ends while idle and an agent then makes a **new connection** instead of a call, it still gets the empty error and no restart. Bolt starts a fresh browser for every turn, so I expect this to be rare. The plan kept the plain error for anything that isn't a tool call.
- I didn't try it with a real Claude session, only with the client library that writes the reported error.

Nothing for a company to do.
