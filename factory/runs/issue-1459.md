# A question after a stopped Resolve now says to press Resolve

**Before you merge:** nobody on GitHub or This computer can hit this today, because Kobble can merge with both. It needs a code host that cannot merge, which only an app that brings its own code host would have. To make it happen, I changed This computer for a while so that it could not merge, then changed it back.

With that host, a clashing card's button is **Resolve**. The comment on the card now ends "Answer here, then press **Resolve** again." It used to say **Merge**, a button the card did not have. The note after you press **Stop** names the right button too. Where Kobble can merge, both still say **Merge**. Comments already written stay as they are.

Kobble's own page does not show that last sentence: it shows only the question and the answers. You read it in the comment on the card, for example on GitHub.

![Before the fix: Bolt's question on the board after pressing Resolve](issue-1459-before.png)

![After answering, the clashing cards offer Resolve and no Merge (#923 is the run with the fix)](issue-1459-after.png)

- [x] Seen in the running product before the fix
  Resolve on a clashing card, a question, then only **Resolve** on the card, while its comment said "press **Merge** again".
- [x] Same steps with the fix
  The comment says "press **Resolve** again".
- [x] Tests
  A question and a Stop without merging name Resolve; both tests fail without the fix. A Resolve where Kobble merges still says Merge. The near checks pass.
- [~] Stop on a running Resolve
  Covered by a test, not pressed in the product.

The real server and page were used. A scripted stand-in played Claude and asked the question, so no AI was used.
