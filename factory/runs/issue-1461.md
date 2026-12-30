# A question at a merge clash now stops the merge

When Bolt asks which side of a clash is right, Kobble no longer tells it to carry on. The card waits in Review with the question, and nothing is merged before you answer.

**The cause was as the plan said:** the message "these files still clash, settle each one" was sent even after a question. Bolt could then pick a side itself, and its "done" replaced the question.

**Seen before the fix**, in the running product with the real Claude, on made-up cards in the demo:

- On #921 the second message went out after the question. Bolt asked again, so nothing went wrong that time.
- On #922 the card was merged. Main's 6 days became 2, and the card said the question "was not answered":

![Before: card #922 is merged without an answer](issue-1461-before.png)

**After the fix**, a new card (#923):

![After: the merge stopped on the question](issue-1461-after.png)

- [x] A question at a clash stops the merge
  On #923 Bolt was asked once, the question was on the card with its answers, and main still had 6 days.
- [x] The answered card still merges
  I picked "2 days" and pressed Merge again: the card went to Done and main has 2 days.
- [x] A clash without a question still gets one more try
  Checked by the test that was already there.
- [x] Tests
  The two tests from the plan failed before the fix and pass now. The near checks pass.

Good to know:

- Resolve, cards merged together and a clash during a build use the same code, so the fix covers them. I did not try these three in the running product.
- Not part of this card, and only read in the code: if Bolt asks after it has already cleared every clash in the files, its version stays on the card's branch, and the next Merge may not come back to your answer.
- In the demo I made cards #921, #922 and #923. #921 is still waiting with its question.
