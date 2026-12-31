# A card on which nothing was built no longer passes as finished

**What is different**

- If Bolt says "ready" but changed nothing, Bolt is told once. If Bolt says it again, the card waits for you with a question that shows what Bolt wrote.
- If Bolt asks you something, the question stays. A later "ready" in the same session is turned down.
- "Nothing to do" still takes a card to Done.

**Tried again after the build, on the built page with the real builder** (demo project):

- [x] A card with nothing built waits for you, with no later step and no pull request
  Card #921: Bolt said "ready", was reminded, said "ready" again. The card went to Stuck with "Your decision".
  ![The question, with what the builder wrote](issue-1570-nothing-built.png)
- [x] Your answer starts Build again, and the card goes on as before
  I pressed "Send answer" twice. One answer arrived, Bolt added the line and #921 went to Review.
- [x] A question followed by "ready" stays on the card
  Card #926: Bolt asked, then said "ready". It was told that the question stands, and the card waits with Bolt's own question and its answers.
  ![The builder's own question is still there](issue-1570-question-stands.png)
- [x] After the reminder, "nothing to do" takes the card to Done
  Card #927: Bolt said "ready", was reminded, then said "nothing to do".

The new tests (`nothing-built.test.ts`) pass.

**Good to know**

- A card that already holds earlier work on its branch is not caught when a later round adds nothing. The plan meant it so, because such a round can be right.
- "The build step passed before the builder started", from the original report: not seen, and nothing was changed there. The original card's log is not in this copy, so what happened there is still a guess.
- A half-typed answer is lost if you close the question before sending. This is not from this card; I filed it as #1584.

**In the demo project:** trial cards #921, #926 and #927. I moved #48 and #49 to Backlog so Bolt took only mine. By mistake I also started two other demo cards (#922, #923); one now asks a question, the other went to Done. Bolt is switched off again.

Nothing for a company to do when upgrading.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%22%2C%22setUp%22%3A%22%22%7D -->
