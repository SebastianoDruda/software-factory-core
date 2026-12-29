# A card with an open merge question has no Merge of its own

While a card in Review waits on a question, you now act on the question only. Its clash box and **Merge** are gone from the board, and **Merge** is gone from the opened card. The red border, the **Clash** sign, **Try it** and **Ask for a change** stay.

I tried it in the built page, in the demo, with a real clash and the real Claude asking "2 days or 6?".

Before, on the board:

![The clashing card with its own box and Merge while the question is open](issue-1402-before.png)

Now, at the same moment:

![The same card with red border and Clash sign, without a box](issue-1402-built-board.png)

Before, opened:

![The opened card with the question and a Merge button below it](issue-1402-before-card.png)

Now:

![The opened card with the question, Try it and Ask for a change, no Merge](issue-1402-built-card.png)

- [x] An asking card has no clash box and no **Merge** on the board.
  Seen with a clash. A card without a clash, and **Resolve** where Kobble doesn't merge, are covered by tests, which pass.
- [x] The opened card shows the question and no **Merge**.
  Seen on a wide and a narrow screen.
- [x] Once the question is answered, **Merge** is back and works.
  Picked "2 days". The box and **Merge** came back on the board, pressing it merged the card, and it went to Done.

**Please know, not caused by this card (filed as #1461):** on my first try the AI asked the question, Kobble told it a second later to settle the clash anyway, and it merged with 2 days without your answer. The question never appeared. A second try stopped on the question as it should. This card changes only what the page shows, not that.

Also:

- Asking Sprocket or `card merge` can still start the job again, as planned.
- After a stopped **Resolve**, the question still says to press **Merge** again (#1459).
- In the demo I merged cards #921 and #922, moved #48 and #49 to Backlog, and switched Bolt off again. This used the owner's Claude for two merges.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%22%2C%22setUp%22%3A%22%22%7D -->
