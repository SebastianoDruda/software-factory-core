# Planning shows the right empty page

With only finished explorations, Planning now shows the box and the line that counts them. "Nothing explored yet" is gone. A project that never explored anything gets the shared empty page. I saw both on the running server with real data.

**Before** (only finished explorations)

![Before: "Nothing explored yet" although explorations are finished](issue-1368-before.png)

**Now, only finished**

![Now: the box and the counting line](issue-1368-finished.png)
![The same at a phone's width](issue-1368-finished-phone.png)

**Now, never explored anything**

![The empty page: Doodle with a small board, a title, text, Explore a signal](issue-1368-never.png)
![The same at a phone's width](issue-1368-never-phone.png)

- [x] Never explored: the shared empty page under the box, no dark button

  Seen at both widths, on a demo project with its explorations removed. **Explore a signal** opens Signals.

- [x] Only handed off or dropped: the box and the quiet line, nothing else

  I dropped all four open explorations in the demo by hand. The page then showed "1 handed off, 5 dropped", which opens to the list. A double press on **Drop** dropped only the one.

- [x] Some open: as before
- [x] Loading, or the list could not be read: neither empty state

  Seen in the automated test only; the five tests pass.

- [x] Title and text in English, Italian and German

  Each seen on the page.

- [~] The design page `patterns/empty.md` holds for every page and list, names the three kinds with live examples, and has no table

  I read it, and the docs check passes. I did not see its examples drawn on the Docs page.

**Other pages that don't follow the rule** (not changed, as agreed)

- Signals, "All quiet": it comes with a button (**See handled signals**) when the app is connected, and with a line offering to connect it when it is not.
- Home, **Open explorations** box: "No open exploration" comes with a **Start one** link.

**Also noticed:** if the window gets narrower after the page has loaded, the idea box cuts off its question. This has its own card, #1381.

The title "See your idea before it is built" is the one the plan proposed.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fplanning%22%2C%22setUp%22%3A%22%22%7D -->

<!-- software-factory:untried dashboard,server -->
## Changed, but not tried running

The card changes these, and they were never started while it was tried:

- Kobble's page
- Kobble's server
<!-- /software-factory:untried -->
