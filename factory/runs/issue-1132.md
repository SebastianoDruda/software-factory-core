## A ticket on Signals is now simple

**What is different**
- An opened ticket shows its description, **What I'd do**, and one button that says who does it: **Let Bolt fix it** (a wish: **build it**), or **Explore with Doodle** when there are two good ways. **Explore first** is beside it; **Let Sieve try it out** and **Dismiss** are at the right. Edit, Next and "Hand off" are gone from Signals.
- A row has a slim button with the kobold's face and one word, right beside the X.
- After the press the ticket stays where it is: "Bolt has it now", with **Take back** while Bolt hasn't started.
- Sieve tries nothing out by itself. A bug nobody has seen can go to Bolt, and its card says so.
- The number beside Signals is the open tickets only.
- What went where and **Put these on the board** are in Sieve's panel.

![The list: the ready row and slim buttons](issue-1132-list.png)
![A ticket opened](issue-1132-ticket.png)
![After the press](issue-1132-bolt-has-it.png)
![Several given to Bolt at once](issue-1132-both-with-bolt.png)
![A ticket on a phone](issue-1132-phone-ticket.png)
![The list on a phone](issue-1132-phone-list.png)
![Italian](issue-1132-it.png)
![German on a phone](issue-1132-de-phone.png)
![Before: the list](issue-1132-before-list.png)
![Before: a ticket](issue-1132-before-ticket.png)

**Choices I made that you might change**
- The row "2 clear bugs, ready to fix · Let Bolt fix all 2" stays above the tickets, as the only place to send several at once. It shows only from two bugs.
- A bug that Sieve tried and did **not** see is left out of "fix all". It still has its own button.
- After you leave the page, **Take back** is under "Handed off and finished". That part is hidden once no ticket or new signal is left.
- Tickets that stood in Next are back in their groups, in the groups' order, not in Next's order.
- A try-out still waiting when Kobble updates is dropped. One that was running says "Could not try".
- A ticket about an open card says **Build** or **Fix** in the row, and "Add to #44" on hover and when opened.

**Checked**
- [x] All tests, lint, types, formatting and docs checks
  The full test run had one failure, a test still waiting for the old count. I fixed it and ran that test again.
- [x] Real AI: a round tries nothing out, and an older ticket gets its "What I'd do" line with its description unchanged
  In some rounds Sieve also moved a ticket I had set to "clear" to "explore". That was its own judgment.
- [x] In the running page: fix, take back, several at once, dismiss, try out and stop, Sieve's panel, old Next tickets, English, German, Italian and phone width
  I set up the clear tickets and the earlier try-out result by hand in this copy's demo project, on its made-up board.
- [ ] A fresh reader looks at ten tickets and says what is wrong and what happens after the press
- [ ] "Explore first" pressed in the running page
- [ ] The number with 29 tickets and 4 unsorted signals in the page (a test covers the rule, with smaller numbers)
