# A question after a stopped Resolve now says to press Resolve

**Before you merge:** nobody using GitHub or This computer can run into this today, because Kobble can merge with both. It only affects a code host that cannot merge. To see it, This computer was made unable to merge for a while, then changed back.

With such a host, a clashing card's only button is **Resolve**. The comment on the card after a question, or after **Stop**, now says **Resolve** too. It used to say **Merge**, a button that card did not have. Where Kobble can merge, the words still say **Merge**. Comments already written stay as they are.

You read these sentences in the card's comments, for example on GitHub. Kobble's board shows the question and its answers, not that last sentence.

![After answering Bolt's question, the card offers Resolve and no Merge](issue-1459-resolve.png)

- [x] A question after a stopped Resolve says to press Resolve
  On a clashing card I pressed **Resolve** (twice in a row). The real Claude asked "2 days or 6?", and the comment ended "Answer here, then press **Resolve** again."
- [x] Following those words carries the card on
  I picked an answer and pressed **Resolve**. It brought in main, all tests passed, and the clash went away. The **Clash** sign was still on the card more than a minute later, and was gone after I reloaded the board.
- [x] After Stop on a running Resolve, the note names Resolve
  I pressed **Stop** while it was settling the file. The comment said "**Resolve** carries on from there."
- [x] Where Kobble can merge, a question still says Merge
  With This computer as it normally is, the card had **Merge**, and the comment ended "press **Merge** again."

That the old wording really showed up in the running product was seen by Build before the fix; I did not repeat it.

The real server, board and Claude were used, in the demo project (three short Claude runs). I made cards #921 and #922 there, moved #48 and #49 to Backlog, and switched Bolt off again.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%22%2C%22setUp%22%3A%22%22%7D -->
