# A failed browser call now says what happened

An agent whose browser call fails is now told why, whether its action may have happened, and what to do next. A browser that has ended is started again.

## I made it happen first

I started the product's own browser, the same function the server calls for every agent, with the real Playwright browser and no AI. Then I ended the browser's server during a click.

Before the fix:

- The next screenshot and click answered `Error POSTing to endpoint: ` with nothing after it, the card's exact words.
- The click that was in progress got no answer at all until the client gave up.

After the fix, the same script reads:

> Kobble restarted the browser, because the browser had ended. Your action may already have happened. Open the page again and check before you repeat it; what was on it is lost.

A screenshot after the server has ended also says that no new picture was saved, and that the action did not happen.

I drove this with the same client library that writes the reported error, not with a real Claude session.

- [x] A connection cut before or during an answer gives the reason, "may already have happened", and the call is sent once
- [x] A browser that cannot be reached says the action did not happen
- [x] An ended browser is restarted, the next call works in the same conversation, and Kobble's log has a line saying why
- [x] A browser that is still running is left alone, with its page
- [x] After the 2-minute limit the answer also says the action may have happened
- [x] A failed screenshot says that no picture was saved, and why
- [x] Tried with the real browser, ending it during a click and between two calls
  - With the old code, the new and extended tests failed (5 of 13 in the file they were in then).

## Not the same as the plan

- A click in progress did not end with an empty error, as the plan expected. It got no answer at all. Both are fixed.
- The log line says why the browser was restarted, but not which card or project: this part of Kobble does not know them.
- The exit code is in the log only when the server ended with one. Mine was killed, so it had none.
- I split the two files that handle browser calls into smaller ones to stay within the size limits.

## What I don't know

**Why the two reported calls failed is still unknown.** Ending the browser's server gives exactly the reported message, but I can't tell that this is what happened then. If it happens again, look in Kobble's log for "A browser was restarted". If there is no such line, the agent's answer now carries the reason.

Nothing for a company to do.
