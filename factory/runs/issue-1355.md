# Closing a question now keeps your place

On Kobble's page, closing a yes-or-no question or another window now puts the keyboard back on the button that opened it, not at the top of the page. One exception is left: "Add project" (below).

I tried this by keyboard on the built page, in the demo project. The signals were sorted by Sieve for real (one run), so no made-up page data was used.

![The failed row from the report: after Escape, the focus ring is back on its ✕](issue-1355-failed-row.png)
![After closing "Why not?", the focus ring is back on the dismiss button](issue-1355-signals.png)
![After closing the Reset question, the focus ring is back on Reset layout](issue-1355-reset.png)

- [x] The ✕ on a failed row on Signals (the report): Escape and Cancel
    A broken document added on Signals gave the red row. Both return to its ✕, and Tab carries on from there.
    That button came with #1281, which reached main after this branch started, so I brought main into the branch first.
- [x] Home, Reset layout: Escape, Cancel, a double press, and answering Reset
- [x] Marketplace, Remove inside Shipping's window: Escape and Cancel
    Closing that window then returns to "Open Shipping". Nothing was removed.
- [x] Signals, "Why not?" from a ticket's ✕: Escape and the close button
- [x] Other windows come back to their button too
    "Add interviews or notes", docs search (button and Ctrl K), Sieve's panel, "Add a widget", the team, "Open on your iPad", the Factory's card windows, "Set it up", "How it builds", and the menu on a phone.
- [x] Closing with the mouse
    Nothing breaks and no tooltip pops up. After a window with a text field, the button shows a focus ring.
- [x] The new test for a question and for a window that starts in a text field passes
- [!] "Add project", from the project switcher
    The focus still goes to the top, because the switcher's list has closed and the item you pressed is gone. It is not a yes-or-no question, and it did this before. It has its own card, #1364.

As planned, when an answer removes the button (Remove on a failed row, "Not now" on a ticket), the focus still goes to the top. Choosing where it should go instead was left out of this bug.

For companies: nothing to do.

This card is a bug.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fhome%22%2C%22setUp%22%3A%22%22%7D -->
