# An error of Kobble itself comes into Signals, once

When you work on Kobble, a broken page, card or server now turns up among the new signals. It says what stopped working, the error, the version and the page. In other projects nothing is added to Signals.

![The ticket, counted](issue-1134-ticket.png)

![The ticket opened: the error, version and page](issue-1134-ticket-open.png)

![The same broken cards in a project that isn't Kobble: the sidebar only offers to report](issue-1134-other-project.png)

## Tried on the built page
- [x] A mistake like #1124's in Kobble's part of the cards: one signal, counted 11 times (10 cards and 1 sketch), with version 0.16.8
- [x] The same in another project: nothing added to Signals, the sidebar offers "Report this error"
- [x] One drawing with a mistake of its own: it stops as before and nothing is reported
- [x] An uncaught error of the page is sent and offered in the sidebar
- [x] The signal is still there after a reload

## Checked by tests only
- [x] Folders, project names and quoted words are left out of the signal and of the ticket's text
- [x] It comes back as a new signal in a release that has the repair
- [x] Server errors nobody caught are kept, and changing errors don't flood Signals

## Not tried
- [ ] Sieve going through it: the AI is made up in this copy, so I put the ticket in the demo's data by hand
- [ ] A ticket made from it on the real GitHub board

To try it here, I let the demo project pose as Kobble's repository and put the mistake in for a while. Both are taken out again.

## Choices I made
- "Several cards with the same error" means **three**. Cards that only stop answering count the same way.
- A server request that fails with a mistake in the code counts too, not only errors nothing caught at all.
- Server errors go to Kobble's Signals even if they happened while you had another project open.
- At most 10 new error signals an hour. A repeating one is sent at most every 10 seconds.
- Names are removed by matching your project names and quoted text. An error message that spells out a card's words without quotes would get through.

Nothing to do for a company.
