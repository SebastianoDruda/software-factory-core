## Stop on Signals now ends try-outs started by hand

**What is different**
- **Stop** on the line on top of Signals now ends the bug being tried out and takes the waiting bugs out of the line, also the ones you started with **Let Sieve try it out**. Each bug shows what it showed before.
- A bug that waits for Bolt is let go at once, also with **Stop trying it out** on the bug.
- Switching **Sort and plan** off still leaves a try-out started by hand running. The AI's usage limit still pauses only what Signals started itself.

**Before pressing Stop** (Sort and plan off, one bug being tried out, one waiting)

![The line says Sieve is trying out a bug and has Stop](issue-1375-line.png)

**Ten seconds after**

![The line and the try-out are gone](issue-1375-line-stopped.png)

**Tried** on the copy's running page, in the made-up demo project, with real Claude try-outs

- [x] Stop ends a try-out started by hand, and the one waiting never starts

  Both bugs showed Let Sieve try it out again. Pressing Stop twice did no harm. The running one takes a few seconds to end; it was gone within 10.

- [x] Stop pressed right after asking also ends it

  Cleared after about 4 seconds. No result appeared after a reload and 20 more seconds.

- [x] Bugs that wait for Bolt are let go at once

  With Bolt building a tiny card, two bugs said Waiting its turn. Within a second of Stop both were free.

  ![Two bugs waiting until Bolt is free](issue-1375-waiting.png)

- [x] A bug asked again while Bolt builds starts once Bolt has finished

  It started by itself. Stop on the line then ended it.

- [x] Switching Sort and plan off leaves a try-out started by hand running

  It kept running; Stop on the line then ended it.

- [x] Stop still ends a try-out Signals started itself

  Seen in the test only, not on the page. The demo's two bugs have open questions, so Signals did not start one itself.

- [~] The AI's usage limit still takes back only what Signals started

  Not tried on the page: the limit can't be brought on. The code path is the same one that switching off uses.

This card is a bug. In the demo project I added card #925 (a closing line in the README) to keep Bolt busy, moved #48 and #49 to Backlog, and switched Bolt off again.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsignals%22%2C%22setUp%22%3A%22%22%7D -->
