# Sieve shows as at work while it tries out a bug

The bottom of the sidebar now says **"Sieve: Trying out a bug"** and "1 at work" while a try-out runs, and the team panel says the same. Before, it said "Sieve: Resting" and "All resting".

Before the fix:

![Signals says Sieve is trying out a bug, the sidebar says All resting](issue-1377-before.png)

After:

![The sidebar face says Sieve: Trying out a bug, 1 at work](issue-1377-computer.png)

![The team panel shows Trying out a bug under Sieve](issue-1377-panel.png)

![The phone menu shows Sieve's green dot and 1 at work](issue-1377-phone.png)

![The same in German: 1 bei der Arbeit, while Sieve probiert einen Fehler aus](issue-1377-de.png)

- [x] While a try-out runs, Sieve shows as at work
    Seen on the built page, in the sidebar and the team panel. It was still right after a double press on "Let Sieve try it out" and after reloading the page. The phone picture is from Build; the code has not changed since.
- [x] A bug that waits its turn does not make Sieve busy by itself
    With two try-outs asked, Sieve stayed "1 at work" as the second one took over from the first. "Only waiting, nothing running means resting" is covered by a test, not seen on the page.
- [x] Sieve rests when the try-out ends or is stopped
    After **Stop trying it out** on the bug, the sidebar said "All resting" within about a second.
- [x] English, German and Italian
    Read on the page, in the sidebar and the team panel.
- [x] Sorting still says "Sorting signals"
    Seen during a real sort. Sorting and trying out at the same time is covered by a test only.

**About the Stop button on the line at the top of Signals:** on this branch it does not end a try-out you started by hand. The sidebar rightly keeps showing Sieve at work until the try-out ends. That is card #1375, already fixed on main but not yet in this branch; I have not tried the two together.

To try it yourself: on Signals, open a bug, press **Let Sieve try it out**, and look at the bottom of the sidebar.

I used the demo project with the real Claude: one sort and three short try-outs on made-up bugs.

Doodle may have the same gap while it plans a ticket. I have not tried that; it is card #1452.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsignals%22%2C%22setUp%22%3A%22%22%7D -->
