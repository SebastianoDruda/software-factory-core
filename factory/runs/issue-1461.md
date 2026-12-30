# A question at a merge clash now stops the merge

When Bolt asks which side of a clash is right, Kobble no longer tells it to carry on. The card waits in Review with the question, and nothing is merged before you answer.

**The cause:** the message "these files still clash, settle each one" was sent even after a question. Bolt could then pick a side itself, and its "done" replaced the question.

**Before the fix** (seen while it was built, in the demo with the real Claude): a card was merged, main's 6 days became 2, and the card only said the question "was not answered".

![Before: the card is merged without an answer](issue-1461-before.png)

**After the fix** (tried again on a new made-up card, with the real Claude): the merge stops and the question waits for you.

![After: the question waits under "Waiting for you"](issue-1461-after.png)

- [x] A question at a clash stops the merge
  I pressed Merge twice in a hurry. It ran once, with one conversation with Claude, and stopped on the question. Main still said 6 days, also after I reloaded the page.
- [x] The answered card still merges
  I picked "2 days" and pressed Merge again. The card went to Done and main says 2 days.
- [x] A clash without a question still gets one more try
  Checked by the test that was already there, not in the running product.
- [x] The new tests catch the bug
  Both fail when the fix is taken out and pass with it.

Good to know:

- Resolve, cards merged together and a clash during a build use the same code, so the fix covers them. These three were not tried in the running product.
- Not part of this card, and only read in the code: if Bolt asks after it has already cleared every clash in the files, its version stays on the card's branch, and the next Merge may not come back to your answer.
