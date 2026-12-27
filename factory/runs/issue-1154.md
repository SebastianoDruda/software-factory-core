# Doodle shows instead of explaining

**Why there were no circles:** a card on the board always hid Doodle's notes, and Doodle draws only cards now. Cards show the circle again, with Doodle's face in the card's bar to hide it.

## What is different
- **Five new example cards** replace the three that looked alike. Doodle gets only one line about each and opens one when it helps. A team's own cards work the same way.
- **Doodle's instructions are your wording.** On this project the whole prompt went from 30,681 to 19,959 characters, and `SKILL.md` is no longer than before.
- **Products are described briefly:** packages, the blueprint's opening, what must always work and the libraries. Other parts are named, to open when needed.
- **A new "Look here" mark** for something that is there already.
- **A tag no longer covers words.** With no room it shrinks to Doodle's face, or only the circle is drawn.
- A company has nothing to do.

![A card in the running page with both marks](issue-1154-card.png)
![The same on a phone, in German](issue-1154-phone-de.png)

## Choices I made
- The new mark is `data-here`, not `data-look`: your receipts example already uses `data-look` for something else.
- In the Expert's file, "One picture that says one thing" took the place of "Point at it".
- To make room in `SKILL.md` I tightened the shared-memory lines and dropped "They know their customers. You know what is possible."

## What the real AI did (demo shop, after the change only)
![Four cards it drew](issue-1154-real.png)

- **Tools:** it named the one in use in 5 of 6 talks, and the kit's suggestion in all 3 where no product had one. For a spring newsletter it put a new service (Brevo) before the email tool in use.
- **Good:** short titles, real choices side by side, four cards that look different, and one circle on the right part of the returns card.
- **Not yet as wanted:**
  - Small lines of text still stand under or inside the phones ("Then: pay", "8–9 is full.").
  - The three cards showing a choice of ways have no circle.
  - Asked to require an account before paying, it offered that without saying it breaks "pay without an account", though it recommended the way that keeps it. In two sign-in talks it did say so.

I did not change your agreed wording for these.

## Checks
- [x] Prompt clearly shorter, Doodle's files not longer
- [x] Tool in use named first (one exception, above; one of each set asked a question instead of naming a tool in chat)
- [ ] A wish touching a journey: Doodle knows it (yes in two talks, unsaid in one)
- [ ] Old against new, two rounds each: not run
- [ ] Ten topics side by side, with a whole new product: only five drawn, no new product
- [ ] A fresh reader can say what changes from the sketch alone
- [ ] A plan with a planted gap: Doodle asks before "ready"
- [x] Wide and phone, German seen in the page
  - Italian was not looked at; the examples themselves are in English.
- [x] Old explorations and a team's own Doodle files still work (tests)
- [x] Lint, types, format, unused code, copies and import borders pass; the tests for what changed pass
  - The full run took longer than my 10 minutes, so the whole test suite has not run here.
- [ ] Compared with main in the Board gallery (only this copy was available; it got a new card with both marks)
