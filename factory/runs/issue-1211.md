# History shows the wait for Claude apart from the time at work

When Claude can't be reached, History now has its own line under the step, **Waiting for Claude**. Bolt's or Mimic's time at work no longer includes it. The step's total is still all the time that passed.

I saw the bug in the running product first. I cut the builder off from Claude for about three minutes while it built a demo card.

Before: the whole session counted as "Bolt at work 4 min".

![Before: Build shows Bolt at work 4 min, with no line for the wait](issue-1211-before.png)

After, the same kind of outage:

![After: Build 3 min, Bolt at work 32 s, Waiting for Claude 3 min](issue-1211-after.png)

While it is still waiting:

![During the wait: Bolt at work 3 s so far, Waiting for Claude 1 min so far](issue-1211-waiting.png)

- [x] A wait shows on its own line, and Bolt's time at work leaves it out
  Seen in the running product with the real `claude`: two failed tries, then one that got through, kept as one wait of 2 min 39 s.
- [x] It also shows while the wait is still going on
- [x] `software-factory kobble history` lists the wait
- [x] Claude Code's own silent tries, a Claude that never answers, and a session with no outage
  Covered by tests with a pretend Claude, not run in the product.
- [~] Mimic's sessions and merge jobs
  They go through the same code. I only caused an outage during a Build.
- [~] Codex
  A test with a pretend Codex passes. I did not try real Codex, or see what it reports while it can't connect.
- [~] Italian and German words
  Added ("In attesa di Claude", "Warten auf Claude"), not looked at on screen.

**Different from Doodle's plan**

- The wait does not end based on the activity lines. A failed try also writes an "API Error: …" line, which looks like an answer. It ends when the model really replies (for Claude, the first part of its reply), or when the session's tries are over.
- Extensions that run agents get a new, optional sign for this, `onAnswer`. Nothing to do by hand.

**Worth knowing**

- The wait starts when Kobble first says Claude can't be reached. The few seconds before that still count as work.
- Earlier runs stay as they were.

**How it was tried**

- To cut Claude off, I pointed the builder's `claude` at a closed address with a temporary switch in my copy. It is removed and not committed.
- The stand-in board stood in for GitHub. I made two small demo cards there (#921 and #926), which used a little of your Claude usage. The builder's switch is off again.
- Lint, types and the tests near the change pass.
