# Testing gets ready with one press

A new project's Testing page is now an empty page with **Start**. Mimic then starts each app, tries to get in, and suggests who could use it. Only what is missing is left to you.

![The empty page with Start](issue-1110-empty.png)

![Mimic looking whether it can get in](issue-1110-looking.png)

![Each app says how it went, with one button for each gap, and the suggested people](issue-1110-missing.png)

![All there: one quiet line with Check again](issue-1110-ready.png)

![The sign-in taken away and a test run: the box is back](issue-1110-broken-again.png)

![A phone app without a simulator gets its own row](issue-1110-phone-row.png)

![Italian at phone width](issue-1110-phone-it.png)

- [x] Opening the page starts nothing; pressing **Start** twice starts one check
  A project that already has people or tests keeps today's page. **Plan a run** stays usable while something is missing.
- [x] Each app says how it went: signed in, does not open, or nobody to sign in as
  This was seen with the real AI. "Opens without signing in" was not seen on a page; a test covers it.
- [x] Suggested people: one for each kind of user, and nobody added before the press
  "The shop", which is another program, was rightly nobody. Leaving the only person out leaves "Add 0 people", greyed out; reloading the page brings them back.
- [x] **Add one** pressed in two tabs made one card
- [x] Leaving in the middle of a check and coming back shows the result
- [x] From an empty Testing page to a finished run, signed in with the made-up sign-in
- [x] A test that cannot get in brings the box back
- [x] The phone simulator row, with **Set it up** and **Not on this computer**
- [x] German and Italian, computer and phone width
- [ ] Waiting for a card being built, and working without the AI, seen on a real page
  Both are covered by tests only. To see the first, press **Check again** while Bolt is building a card.

**Fixed while trying it**
- Two presses at the same moment could make two cards for one gap.
- Once that card was done and the app still failed, the row had no button. It offers a new card now.
- A test run could report "nobody to sign in as" although the person had got in, and said the same for an app that did not open at all.

The last fix changes what Mimic is told during a run. The box was seen coming back for a refused sign-in before and after it; the "does not open" case from a run was not tried.

**Good to know**
- The demo project stood in for a real one, with its made-up board. The AI was the real one.
- For signing in and for the phone row I added small pretend apps to the demo, and removed them afterwards.
- What Mimic saw stays in the language it was written in. An app's own start problem ("did not start…") is shown in English.
- The demo's Shop does not open as the factory starts it (its data answers 404). Mimic reported exactly that.
- The demo's Shop and Orders service may still be running on this computer: a restart left them outside the factory, and I did not force them to stop.
- Nothing to do by hand after an upgrade.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ftesting%22%2C%22setUp%22%3A%22real%20AI%22%7D -->
