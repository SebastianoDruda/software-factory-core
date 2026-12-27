# An exploration is now a short talk

Doodle says a sentence or two and asks one question. Everything else is one press away, and the board stays calm.

![A talk: a short answer, the suggested choice, "Not sure?", a remembered note, the Expert's box](issue-1125-talk.png)

## What is different

- Nothing stands over the chat, and the Doodle and Expert buttons are gone. A press on a name opens the same panel.
- What Doodle remembered is one small grey note with **Forget it**.
- The Expert shows a short title. Opened: two sentences, **Do it**, **Leave it** and **Why?** with links.
- Every card has the same frame and is joined to the one before it. A new card from Doodle is shown large in the middle. What you add yourself does not move the board.

![A link in "Why?" moves the board to its card](issue-1125-card-link.png)

![A point from the real AI, opened](issue-1125-real-point.png)

![On a phone, in German](issue-1125-phone-de.png)

![Planning: the open question only, and lines in the small pictures](issue-1125-planning.png)

![Bigger: one white ground, Escape closes it](issue-1125-bigger.png)

![Board gallery: long reports and a very long word stay inside the card](issue-1125-gallery-heard.png)

![Before](issue-1125-before-exploration.png)

## Checked

- [x] All automatic tests and checks pass.
- [x] In the browser: the talk, Forget it, Not sure?, the Expert's why with its card link, Bigger with Escape, a new card arriving, an old exploration.
  The talk itself was made up by hand in the demo. The ticket and docs links were checked by where they point, not opened.
- [x] Real AI, five Expert points: a fresh reader said from the two sentences alone what goes wrong and what Do it changes.
  The reader did not know what "the board" is.
- [ ] Shorter first answers with the real AI: **not shown**.
  Five kinds of ideas, once each with the old and the new Doodle instructions: both were about equally short, and neither called the Expert.
  Doodle still sometimes adds a line under an answer that doesn't need one.
- [ ] The rest of the real AI check: three rounds per idea, ten Expert points, and a fresh reader for each drawing.
  I did less to save your Claude usage.
- [ ] **Do it** pressed with the real AI in the browser (the automatic tests cover it).
- [ ] The Board gallery side by side with main. I looked at it in this copy only.

## Where I'm unsure

- The Expert's answer has one field more than planned: the line that stays once it is done.
- "Remembered" compares the memory before and after Doodle answers. A line arriving from another computer just then would show too.
- Explorations from before don't get the new line from What we heard to the idea.
- A team that wrote its own Expert instructions has to move them to the new form, or the Expert's answers are not read.
- Five old example cards of Doodle's are deleted and replaced, as planned.
