## A ticket on Signals is now simple

It does what the card asks. I used it with the real AI on the demo project's made-up board.

**Before**

![Before: the list](issue-1132-before-list.png)

**Now:** the tickets start at the top. A row has one slim button, Fix, Build or Explore, right beside the X.

![The list, with the row for sending several bugs at once opened](issue-1132-list.png)

**Before, a ticket opened**

![Before: a ticket](issue-1132-before-ticket.png)

**Now:** description, "What I'd do", and a button that says who does it.

![Tickets opened](issue-1132-tickets.png)

**After "Let Bolt fix it"**

![Bolt has it, with Take back](issue-1132-bolt-has-it.png)

![Several given to Bolt at once](issue-1132-all-with-bolt.png)

**What went where is now in Sieve's panel**

![Sieve's panel](issue-1132-panel.png)

**On a phone**

![The list on a phone](issue-1132-phone-list.png)
![A ticket on a phone, in German](issue-1132-phone-de.png)

**What I fixed**
- The bottom of the page still said "Handed off and finished". It now says **Passed on and finished**, in German too.

**Worth knowing before you merge**
- With no tickets, the sidebar shows no number, but Home's Signals box says "0 waiting", like its other boxes. The plan says "no ticket, no number". Say if the 0 should go too.
- "Stop trying it out" took about 15 seconds to take effect, and nothing shows meanwhile. This card didn't change that part.
- "Explore first" moves the ticket to Doodle at once. It has no "Take back" like Bolt's.
- "Fix all" only takes bugs that break something already agreed, so the row is often not there.
- A ticket about an open card says **Add to #44** instead of "Let Bolt build it".

**Checked**
- [x] A ticket shows its description, what Sieve would do, and buttons that say who does them
- [x] A round of Sieve tries nothing out; trying starts only on a press, and can be stopped

  I pressed it twice in a row: it started once.
- [x] Let Bolt fix it, Take back, Explore first, Dismiss
- [x] Several bugs given to Bolt at once

  For this I marked two real tickets by hand in the demo's data as breaking something agreed. Sieve had marked them "explore".
- [x] The number counts open tickets only: 29 tickets and 4 new signals show 29

  The extra tickets were made up by hand in the demo's data.
- [x] A ticket from before gets its "What I'd do" line on the next round, and keeps its description
- [x] A ticket that stood in Next is back in its group, and Next is gone
- [x] What went where is in Sieve's panel
- [x] English, German, Italian and phone width
- [x] Ten tickets written by the real AI say what is wrong and what happens after the press

  Read by me, an AI that did not build this. Your own read is still worth a minute.
- [ ] "Put these on the board" in Sieve's panel

  Every ticket here was already on the board. To see it, open Sieve's panel in a project with tickets kept only on this computer.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsignals%22%2C%22setUp%22%3A%22%22%7D -->
