# A mistake that shows only in the built Kobble is now caught on its card

Kobble's page is "built" (packed and shortened) for a release, and that can break things that work before. Now, when a card changes the page or what is drawn in it:

- Mimic tries the built page, from the first look to the last.
- Before that, the factory opens the built page without AI. If a page or card is broken, it goes back to Bolt, saying which.
- Publishing a release no longer runs this check.

A card that changes only the server waits for neither.

![The built page, served at the page's own address](issue-1133-built-page.png)

**Tried**

- [x] The check passes on this version (30 seconds)

  I ran it through the same code the factory uses, with the real commands.

- [x] The old mistake, put back on purpose, is caught

  It said: "the board: … drawNotes is not defined", the same for "the card with buttons", and "the sketch with a control: Doodle's notes are not drawn". I took the mistake out again.

- [x] The right cards set it off

  A change to the dashboard, the core or the package versions does. A change to only the server or only other docs does not.

- [x] The page's own address serves the built page

  I opened it with the setting on: the board loaded, a reload of its address worked, no script errors. After a restart it was built again, and was ready in about 40 seconds. Until then it says the page is not built yet.

- [x] A failing check goes back to Bolt before Mimic is asked

  Seen only in the tests, with a pretend Bolt and Mimic.

- [ ] A whole Try it round on a real card, with the real Mimic

  It needs the factory running with this change. On the next card that touches the page, its activity should show "Checking the built Kobble's page". After a repair, Mimic should see the repaired page.

- [ ] Publishing a release (dry run) doesn't start the check

  I didn't run it, because it reads GitHub. The call is gone from the publishing script, and nothing else refers to it.

**How much longer Try it takes:** about 1 to 1½ minutes per round on a card that changes the page (building about 40 seconds, the check 30). The plan said about a minute at most. It was timed on this computer, not on three cards.

**Fixed while trying:** the examples from the design guide are built into the page too, so a card that changes them now also gets the built page. The automatic check doesn't open those examples.

**Good to know**

- Given up, as agreed: two cards that only break together, and a file missing from the finished package, are not found.
- Your own **Try it** button on a card still shows the page as before, not the built one. The plan was about Mimic's look.
- If the check can't run at all (for example, no browser on the computer), the card also goes back to Bolt.
- The plan asked to correct "the decision from #1124". There was none written, so a new one (1133) records this.
- The copy has no `.env` for the dashboard or the server. Nothing needed them.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%22%2C%22setUp%22%3A%22%22%7D -->
