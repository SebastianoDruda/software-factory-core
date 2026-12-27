# An exploration is now a short talk

It does what you asked. With the real AI, a vague wish got one question and three answers, and the Expert stayed away until I asked for it.

![Real AI: one question, a drawing with a line to the idea, and the remembered note opened](issue-1125-real-talk.png)

## What is different

- Nothing stands over the chat, and the Doodle and Expert buttons are gone.
- What Doodle remembered is one small grey note with **Forget it**.
- The Expert shows a short title. Opened: two sentences, **Do it**, **Leave it** and **Why?**.
- Cards look alike, are joined by lines, and the board shows a new one large.

![The Expert opened](issue-1125-real-two-sentences.png)

![After Do it: one line with a tick, and the drawing changed](issue-1125-real-done.png)

## Worth a look before you merge

- **"Why?" can be long.** One real answer had a table and about five paragraphs. It only shows when pressed, and you agreed "as long as the case needs".

  ![The end of a long "Why?", with a link to a card](issue-1125-real-why.png)

- **The Expert's drawings were wordy.** The one after **Do it** had five paragraphs under it. I added a "few words" line to its instructions, and have not seen a new drawing since.
- Its "two sentences" can be long ones.

## What I fixed

- A double press on **Do it** showed a red "already decided" error.
- After **Do it** the box stayed fully open, instead of folding to one line.
- Opened, it began with "You asked:" and words I had not typed (Doodle had written them). They are now under **Why?**.

## Checked

- [x] A first answer with the real AI is short, and the Expert does not come by itself

  One vague wish, typed in a new exploration.

- [x] A double press on an answer sends it once
- [x] **Not sure?** opens the two helpers, and **Forget it** takes a remembered line back
- [x] The Expert when asked: title, **Why?**, a link that moves the board, **Do it**
- [x] On a phone the board shows the newest card

  ![On a phone, in German](issue-1125-phone-de.png)

- [x] Planning shows the open question and lines in the small pictures

  ![Planning](issue-1125-planning.png)

- [x] **Bigger** opens on one white ground and closes with Escape

  Seen while it was built.

  ![Bigger](issue-1125-bigger.png)

- [x] Long reports and very long words stay inside their card

  Seen while it was built, in the Board gallery.

  ![Board gallery](issue-1125-gallery-heard.png)

- [ ] Shorter first answers than before, across five kinds of ideas

  Not shown. Once each, old and new instructions were about equally short. To compare, start a few ideas of your own.

- [ ] The full real AI check from the plan

  Three rounds per idea, ten Expert points and a fresh reader for each drawing were not done, to save your Claude usage.

- [ ] The Board gallery side by side with main

  Only this version was looked at.

- [ ] All checks after my three fixes

  The parts they touch pass. The full run takes longer than I can wait for here.

## Still unsure (from the build)

- The Expert's answer has one field more than planned: the line that stays once it is done.
- A team that wrote its own Expert instructions has to move them to the new form, or the Expert's answers are not read.
- Explorations from before don't get the new line from What we heard to the idea.

The AI was the real one. The demo project now has an exploration called "Calmer busy Saturdays" from this try.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fplanning%22%2C%22setUp%22%3A%22an%20exploration%20with%20the%20idea%20%5C%22Make%20ordering%20on%20a%20busy%20Saturday%20nicer%5C%22%2C%20real%20AI%22%7D -->
