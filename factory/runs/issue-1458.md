# #1458 A wait now reads the agent's own page

**What is different:** `wait_for` picks one browser connection when it starts, the one that last used a browser tool, and keeps it until it ends. If that page is lost, the wait ends and says why. There is nothing new on screen.

## Before and after, with a real agent

A real Claude Code agent (Haiku) opened a page and called the real `wait_for`, in the real browser. While it waited, a script opened a second connection, went to another page and closed it. I ran this on main's code and on this card's.

| The wait was for | main | this card |
| --- | --- | --- |
| words to appear | "404: Session not found", showing the **other** page | found them after 7 s, on the agent's page |
| words to go | "It happened after 2 s", although they had **not** gone | waited until they went, 7 s |

So the fault is real and this fixes it. I ran the tools directly, not through a whole card built in the demo project.

## One thing I fixed

After Kobble restarted a stuck browser, a wait started before the agent opened its page again read a blank page. A wait for words to go would then have said it happened. Main did this too. It now says "No page is open: open it first, then wait". I saw that with the real browser, and added it to a test.

## Checks

- [x] A wait keeps the agent's page while a second connection uses the browser and closes
- [x] A closed connection is not picked again
    After the only other connection ended, the next wait did not read its page.
- [x] When the agent's own connection ends during a wait, the wait says so and does not switch
    Real browser: "the page can no longer be read: the browser says: the connection to it has ended".
- [x] After a browser restart, the old wait ends, and the next one reads the new page
    Real browser, with a call left hanging for the 2 minutes until Kobble restarted it.
- [x] With no page open, a wait says to open one first
- [x] A connection that only opens is never read
    Seen in its test, which passes.
- [x] Claude Code and Codex each open one browser connection per session
    I counted again: Claude Code 2.1.358 (Haiku) 1, Codex (gpt-6.2-sol) 1. Subagents were not counted. So neither causes this in a simple session, and the earlier card with the same message is **not explained** by this.

## A limit that stays, as planned

If a second connection uses the browser just before a wait begins and stays open, the wait reads that one. In the runs above neither program opened a second connection.

Nothing for a company to do.
