# Mistakes that only show in the built Kobble are now found on the card

When a card changes Kobble's page or what is drawn in it, Try it now works on the built page, as in a release. Before Mimic looks, the factory opens that page without AI. If a page or card is broken, it goes back to Bolt, naming what broke.

**What is different**

- Publishing a release no longer runs the check.
- A card that only touches other things (the server, docs) waits for neither.
- A project can switch this on for its own product with `tryBuilt` in its `product.json`. Nobody has to do anything.
- The builder's and Mimic's instructions say to add new pages or kinds of drawing to the check.

![The page's own address serving the built page](issue-1133-built-page.png)

**Tried**

- [x] With the #1124 mistake put back on purpose, the check fails. It reports "the card with buttons: … drawNotes is not defined" and "the sketch with a control: Doodle's notes are not drawn". Without the mistake it passes.

- [x] The page's own address serves the built page. After a restart of the server it was built again and served.

  I tried this by switching the setting on by hand in this copy, then switched it back. Right after a restart the page says "not built yet" for about half a minute.

- [x] A failing check goes back to Bolt before Mimic is asked, and a card that doesn't touch the page skips it.

  Seen in tests with a pretend Bolt and Mimic.

- [x] All tests pass, and lint, types, format and unused code are clean.

  The full run is longer than one command allows here, so I ran it in parts.

- [ ] A real Try it round on a card, with the real Mimic.

  It needs the factory running with this change. On the next card that touches the page, the card's activity should show "Checking the built Kobble's page".

- [ ] Publishing a release (dry run) doesn't start the check.

  I didn't run it, because it reads GitHub. The call is removed from `scripts/publish-release.mjs`.

**How much longer Try it takes:** about a minute or a little more per round, on a card that changes the page. Building the page takes 32 to 38 seconds and the check about 30. One first run of the check took 69 seconds. I timed these on this computer, not on three real cards.

**Given up, as agreed:** two cards that only break together, and a file missing from the finished package, are not found.

**For you to know**

- The plan asked to correct "the decision from #1124", but there was no written one. I added decision 1133 and corrected the release guide.
- On a very busy computer the page may take over a minute to build. The factory then tries starting it a second time.
- The copy has no `packages/server/.env` or `packages/dashboard/.env`. Nothing needed them.
