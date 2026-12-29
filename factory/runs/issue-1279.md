# Signals sort themselves, and Doodle plans clear bugs and small wishes

**What is different:** nobody has to press anything. About ten minutes after the last new signal, Sieve sorts and Doodle plans. A small wish waits at the top, one tap from Bolt. With **Fix clear bugs** on, a bug that Sieve has seen goes to Bolt by itself.

**Before you merge:** **Sort and plan is on from the start.** After the upgrade, every company's waiting signals are sorted and planned, which uses their AI with nobody watching. **Fix clear bugs** is off from the start.

## I tried it with the real AI, in the demo

- [x] A reported bug went to Bolt with nothing pressed

  I pasted "the front page only says the data could not be loaded". Within three minutes it was sorted, tried out, seen, planned and on Bolt's list. The builder was off, so nothing was built.

  ![With Bolt: the bug went by itself and can be taken back](issue-1279-with-bolt.png)

- [x] The bug's plan says what goes wrong, why, how sure, the fix and how to check it. No name from the message is in it

  ![The whole plan of the bug](issue-1279-bug-plan.png)

- [x] Take back, pressed twice, put it back to waiting, and it did not go out again

- [x] Signals were sorted, also by themselves after ten quiet minutes

  I did not disagree with any choice. A second message about the same fault joined the first ticket.

  ![Where a new signal goes, behind the Sieve button](issue-1279-ways.png)

- [x] A small wish got a plan with a sketch that looks like the shop

  ![The wish with Doodle's plan](issue-1279-wish-open.png)

- [x] Dropping the plan asks why, and leaves one note you can take back

  Closing the popup kept the plan. **Forget it** and **Bring the plan back** worked. **Dismiss** asks "Why not?"; I closed it and the ticket stayed.

  ![What Doodle will remember](issue-1279-dropped.png)

- [x] Explore with Doodle opens one exploration with the plan in it, also when pressed twice

  ![The plan on the exploration's board](issue-1279-explore.png)

- [x] A restart in the middle lost no signal or plan, and Stop kept the new note

- [x] With Sort and plan off, the second switch is grey. It fits a phone

  ![On a phone, both switches off](issue-1279-off-phone.png)

## Not seen

- [ ] Doodle asking a question

  None came up. Tests cover it. This picture uses made-up page data:

  ![On a phone: a question with answers to tap](issue-1279-phone.png)

- [ ] A sixth wish waiting while five are planned, the AI's usage limit, and two computers at once

  Tests only.

## What I fixed

An exploration opened from a plan said "The team sent this on as it is". That sentence belongs only on a card for Bolt, so I took it out.

## What you should know

- A restart during a try-out leaves that bug at "Could not try". It does not try again until you press **Let Sieve try it out again**.
- A bug that could not be tried is also not tried again when somebody else reports it.
- A ticket that holds an issue never goes to Bolt by itself, also one your own team wrote.
- **Stop**, and the pause at the usage limit, are forgotten when Kobble restarts.
- **Stand-ins:** the demo's made-up shop and board. I added a few made-up messages to the demo and left both switches off.
- The demo shop's front page cannot load its items. This card did not cause it; it is card #1304.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsignals%22%2C%22setUp%22%3A%22%22%7D -->
