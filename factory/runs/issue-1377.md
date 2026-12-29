# Sieve shows as at work while it tries out a bug

The bottom of the sidebar now says **"Sieve: Trying out a bug"** and "1 at work" while a try-out runs. The team panel says the same. Before, it said "Sieve: Resting" and "All resting". A bug that only waits its turn does not count. If Sieve sorts and tries out at once, it says it is sorting.

Before the fix, seen in the running product:

![Signals says Sieve is trying out a bug, the sidebar says All resting](issue-1377-before.png)

After:

![The sidebar face says Sieve: Trying out a bug, 1 at work](issue-1377-computer.png)

![The team panel shows Trying out a bug under Sieve](issue-1377-panel.png)

![The phone menu shows Sieve's green dot and 1 at work](issue-1377-phone.png)

- [x] I made it happen first: a real try-out was running and the sidebar said "Sieve: Resting". The cause was the one the plan named.
- [x] While a try-out runs: computer, phone size (390 wide) and team panel.
- [x] When the try-out ends by itself, Sieve rests again.
- [~] When the try-out is stopped
    Pressing Stop did not end the run: it went on for about 25 s until it ended by itself. The sidebar rightly showed Sieve at work until then. This is card #1375, not changed here.
- [~] Italian and German
    A test checks that the new words exist. I did not look at them on the page.
- [x] Only waiting bugs means resting; sorting still says "Sorting signals". Checked by tests, not on the page.

The demo project's try-outs used the real Claude: one sort and three short try-outs, all on the demo's made-up bug "The basket is still there when people come back to pay". The try-outs ended as "could not try it".

The plan also noticed that Doodle may show as resting while it plans a ticket. I have not tried that; it is card #1452.
