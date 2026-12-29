# A card with an open merge question has no Merge of its own

While a card in Review waits on a question, you act on the question only. Its clash box and **Merge** are gone from the board, and **Merge** is gone from the opened card. The red border, the **Clash** sign, **Try it** and **Ask for a change** stay. Built as planned.

The cause was proven first: in the demo (`demo:case clashes`, Bolt on, **Merge**), the real Claude asked "2 days or 6 days?" and the card still offered **Merge**, on the board and opened.

Before, on the board:

![The clashing card with its own box and Merge while the question is open](issue-1402-before.png)

After:

![The same card with red border and Clash sign, without a box](issue-1402-after.png)

Before, opened:

![The opened card with the question and a Merge button below it](issue-1402-before-card.png)

After:

![The opened card with the question, Try it and Ask for a change, no Merge](issue-1402-after-card.png)

- [x] An asking card has no clash box, **Merge** or **Resolve** on the board.
  Seen in the running product with a clash. Without a clash, and with **Resolve**, covered by tests only.
- [x] The opened card shows the question and no **Merge**.
  Seen in the running product, and tested.
- [x] Once the question is answered, the button is back.
  Answered "2 days" in the demo: the box and **Merge** returned on the board. Opened card covered by a test. The restored **Merge** was not pressed again.
- [ ] A look at the built page.
  Looked at the page run from the sources only; the built one was made before the change.

Also:

- A line about this is in the design page on stops (`docs/design/patterns/stuck.md`).
- The Board gallery was not looked at: it holds Planning's cards, not Factory board cards.
- Asking Sprocket or `card merge` can still start the job again, as planned.
- Filed #1459: after a stopped **Resolve**, the question still says to press **Merge** again.
- In the demo, card #921 was made, #48 and #49 moved to Backlog, and Bolt switched off again. Claude usage: one merge's clash settling.
