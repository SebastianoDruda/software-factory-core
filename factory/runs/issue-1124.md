# Cards Doodle draws work again in the released Kobble

In the built Kobble, a drawn card runs again, looks as drawn and its buttons answer. The cause: the release shortens function names, and Doodle's notes called one by its old name.

![The built page: a card with buttons, a sketch with its notes, the app's frame, and a card broken on purpose that stops alone and keeps its look](issue-1124-board-built.png)

**What is different**

- A stopped or held card keeps its styles.
- If only Doodle's notes can't be drawn, the card still runs.
- Cards already marked as broken run again after the update, without being drawn anew. If one still stops, it is marked again.
- Doodle's `look` now also gives it a picture of the board and of one card. Its guide says to look before calling a drawing ready, and never to say "repaired" if it is still broken.
- Publishing a release first opens the built page in a real browser (about half a minute here). It needs Chrome, or downloads Chromium.
- The demo copy of Kobble serves the built page on its own address.
- Also fixed, found on the way: a factory answering on its own, without a list of projects, could rebuild its page over and over.

![What Doodle sees when a card has stopped](issue-1124-look-card.jpg)

**Checked**

- [x] The release check fails on the old code (`drawNotes is not defined`, both cards stopped) and passes on the new one.
- [x] A new test builds the notes with shortened names. It fails on the old code with the same error.
- [x] Real AI, broken card: 5 of 5 said it had stopped and repaired it. One more run after the last change did the same.
- [x] Real AI, cut-off card: 5 of 5 saw that only two of five orders showed, and fixed it.
- [x] Real AI, "fine" card: 5 of 5 found the time buttons touching or the card not laid out for a phone, and redrew it. The buttons in my test card did touch, so it was a weak "fine" case.
- [x] Looked for other places that put a function's text into a frame or worker: only the microphone, which already names it itself.
- [ ] One test fails on this computer, with and without this change: `sketch-notes-browser.test.ts`, "a chip right under a line of text".
- [ ] The full `verify` takes longer than one command may run here. I ran the tests in batches (the one failure above, plus one of mine that is fixed), and lint, types, format and docs separately. The coverage limits were not measured.
- [ ] A real publish was not run. The check was run on releases built here.

**For you to know**

- Kobble's server had no "What must always work" list. I drafted four journeys in `packages/server/BLUEPRINT.md`; please check them. To keep that page within its size limit, its table of plugs is now a link to the page that already lists them.
- In a few real runs Doodle tried to read a card's source with a command and was refused. It then rewrote the card from what it saw. This card does not change that.
- The made-up board stood in for GitHub. Doodle was the real AI. The trials left explorations X-90 and X-200 to X-230 in the demo project.
- The copy has no `packages/server/.env` or `packages/dashboard/.env`, and nothing needed them. An `.env.example` for each would help.
