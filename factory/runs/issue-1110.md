# Testing gets ready with one press

A new project's Testing page is now an empty page with **Start**. Mimic then starts each app, tries to get in, and suggests who could use it. Only what is missing is left to you.

![The empty page with Start](issue-1110-empty.png)

![Mimic looking whether it can get in](issue-1110-looking.png)

![Suggested people, one for each kind of user, beside an app that does not open](issue-1110-people.png)

![The app's sign-in taken away: the box is back with Add one](issue-1110-broken-again.png)

![All there: one quiet line with Check again](issue-1110-ready.png)

![German at phone width, after Add one made a card](issue-1110-phone-de.png)

- [x] Opening the page starts nothing; Start and Check again do, and **Plan a run right away** passes it
- [x] Each app says how it went, and each gap has one button
- [x] With the real AI, from an empty Testing page: Start, sign-in, add the person, plan, and a finished run
- [x] Sign-in taken away, then Check again: the box comes back
- [x] Suggested people, three times with the real AI: one customer, one driver and one dispatcher each time, no two alike
- [x] A test signs in with the same made-up sign-in, and one that cannot get in brings the box back
- [x] German and Italian, computer and phone width
- [ ] The phone simulator row, seen on a real page
  Only its test ran: there is no phone app in the demo project.
- [ ] Waiting for a card being built, and working without the AI, seen on a real page
  Both are covered by tests only.
- [ ] One complete run of all checks, with coverage
  It takes longer than one command may run here. Lint, types, format, the docs check and the other checks passed. The tests ran in batches: two browser tests of sketch notes (`sketch-notes-browser.test.ts`, which this card does not touch) failed; coverage was not measured.

**Good to know**
- The example company was used with stand-ins for its made-up board. The AI was the real one.
- To try signing in, I added a small app with a sign-in to the demo project and removed it again. Card #921 on the demo's made-up board came from trying **Add one**.
- The demo's Shop does not open as the factory starts it (its data address answers 404). Mimic reported exactly that.
- What Mimic saw ("The page only shows…") stays in the language it was written in, so switching the page's language leaves it as it was.
- Nothing to do by hand after an upgrade. The last try is kept in `factory/kobble/testing-access.json`, outside git.
