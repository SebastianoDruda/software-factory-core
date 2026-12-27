# An error of Kobble itself comes into Signals, once

When you work on Kobble, a broken card or page now turns up among the new signals by itself. The same error counts up instead of coming again. In other projects nothing is added.

![The error as a signal: what stopped, the error, the version and the page](issue-1134-signal.png)

![On a ticket it shows how often it happened](issue-1134-ticket.png)

![The ticket opened: "Let Bolt fix it" is yours to press](issue-1134-ticket-open.png)

![The same broken cards in another project: nothing in Signals, the sidebar only offers to report](issue-1134-other-project.png)

## Tried on the built page
- [x] A mistake like #1124's in Kobble's part of the cards makes one signal

  The board's cards broke 8 times and the signal said 8 times. Opening the board again raised the count on the same signal. It was still there after reloading.
- [x] Another project keeps nothing and offers "Report this error"
- [x] A drawing with a mistake of its own is not reported
- [x] An error of the page comes in once, without the folder in its text

  I raised the same error five times at once: one signal, counted 5. A lost connection raised at the same moment was not counted.
- [x] The ticket shows the count and "Let Bolt fix it"

  I put this ticket into the demo's data by hand, because the AI is made up in this copy.

## Seen in the tests (I ran the two new test files, all pass)
- [x] Project names and quoted words are left out of the signal and the ticket's text
- [x] It comes back as a new signal in a release that has the repair
- [x] Server errors are kept, and errors whose words keep changing don't flood Signals

## Not seen
- [ ] Sieve going through it and saying what it would do

  The made-up AI stays on "Sieve is reading…". To see it, press "Go through them" in your own Kobble once an error has come in.
- [ ] A ticket made from it on the real GitHub board

## How I tried it
The demo never keeps these errors, because it only runs to be tried. For the trial I switched that check off, let the demo project pose as Kobble's repository, and broke the cards on purpose. All of that is taken out again.

## Worth knowing
- An error that happens while you have another project open does not reach Kobble's Signals. Only server errors do. This follows the plan ("in every other project nothing changes").
- The signal shows "Someone" as its sender.
- Names are found by matching your project names and quoted text. An error that spells out a card's words without quotes would get through, so read a ticket before it goes to a public board.
- The builder's choices: three drawings with the same error count as Kobble's mistake, and at most 10 new error signals come in per hour.

Nothing to do for a company.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsignals%22%2C%22setUp%22%3A%22%22%7D -->
