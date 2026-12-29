# Closing a question now keeps your place

On Kobble's page, closing a window now puts the keyboard back on the button that opened it, instead of the top of the page. This covers yes-or-no questions, "Why not?", search, "Add interviews or notes" and the other windows.

![After Escape, the focus ring is back on Reset layout](issue-1355-reset.png)
![After closing "Why not?", the focus ring is back on the dismiss button](issue-1355-signals.png)

- [x] Home, Reset layout: Escape and Cancel
    Before the fix, both left the focus at the top of the page. After it, both return to the button.
- [x] Marketplace, Remove inside an extension's window: Escape and Cancel
    Closing that window then returns to "Open Shipping". Nothing was removed.
- [x] Signals, "Why not?" from a ticket's ✕: Escape and the window's close button
    The demo has no sorted tickets, so one was put into the page's data for this look only.
- [x] Add interviews or notes, docs search and Sieve's panel: Escape
- [x] A new test for a question (Escape and Cancel) and for a window that starts in a text field
    Both fail without the fix and pass with it.
- [ ] The ✕ on a failed row on Signals, the button in the report
    It comes with #1281, which is not merged yet. It asks through the same shared question, so this fix should reach it.
- [ ] The menu on a phone

Different from the plan:

- Doodle's guess was partly right: the reported ✕ does use the shared yes-or-no question, on #1281's branch.
- The opener is remembered as the window is first drawn, not when the library says it opens. A window that starts in a text field would otherwise lose it.
- The agent panel's own workaround is gone.

After answering **yes**, if the button is gone or switched off, the focus still goes to the top. That was left out of this bug.
