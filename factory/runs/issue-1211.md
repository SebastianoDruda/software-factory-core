# History shows the wait for Claude apart from the time at work

When Claude can't be reached, History now has its own line under the step, **Waiting for Claude**. Bolt's or Mimic's time at work no longer includes it. The step's total is still all the time that passed.

The bug was first seen in the running product: with the builder cut off from Claude, the whole session counted as "Bolt at work 4 min".

![Before: Build shows Bolt at work 4 min, with no line for the wait](issue-1211-before.png)

After, the same kind of outage:

![After: Build 3 min, Bolt at work 32 s, Waiting for Claude 3 min](issue-1211-after.png)

While it is still waiting:

![During the wait: Bolt at work 3 s so far, Waiting for Claude 1 min so far](issue-1211-waiting.png)

I cut Claude off again, once during a Build and once during a Mimic session on a second card:

![Card 922: Mimic at work 20 s, Waiting for Claude 4 min; its Build, with no outage, has no wait line](issue-1211-mimic.png)

- [x] A wait shows on its own line, and Bolt's time at work leaves it out
  With the real `claude`: the Build took 4 min, of which Bolt at work was 16 s and the wait 3 min. The wait ended 3 seconds after the next try started, and the 14 s of work after it counted as work.
- [x] The same for Mimic
  Mimic at work 20 s, Waiting for Claude 4 min. Two failed tries and one that got through made one line.
- [x] It also shows while the wait is still going on
- [x] A session with no outage looks as before
- [x] `software-factory kobble history` lists the wait
- [x] Italian and German words
  "In attesa di Claude" and "Wartet auf Claude", both seen on screen. I changed the German from "Warten auf Claude" so it reads like "Wartet auf GitHub".
- [~] Claude Code's own silent tries, and a Claude that never answers
  The silent tries were part of the waits above. A Claude that never gets through is only covered by a test with a pretend Claude.
- [ ] A merge job
  It runs through the same code. I did not cause an outage during one.
- [~] Codex
  A test with a pretend Codex passes. Real Codex was not tried, so what it reports while it can't connect is unknown.

**Different from Doodle's plan**

- The wait does not end based on the activity lines. A failed try also writes an "API Error: …" line, which looks like an answer. It ends when the model really replies, or when the session's tries are over.
- Extensions that run agents get a new, optional sign for this, `onAnswer`. Nothing to do by hand.

**Worth knowing**

- The wait starts when Kobble first says Claude can't be reached. The few seconds before that still count as work.
- Earlier runs stay as they were.

**How it was tried**

- To cut Claude off, a temporary switch in my copy pointed its `claude` at a closed address. It is removed and not committed.
- The stand-in board stood in for GitHub. I made two small demo cards there (#921 and #922), which used a little of your Claude usage. Bolt is switched off again.
- One thing beside this card: at a restart, Kobble could not remove #921's finished copy because of a `shop/.env` file. I wrote a card for it.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%2Fflow%22%2C%22setUp%22%3A%22%22%7D -->
