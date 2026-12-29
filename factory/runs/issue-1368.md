# Planning shows the right empty page

With only finished explorations, Planning now shows the box and the line that counts them. "Nothing explored yet" shows no more. A project that never explored anything gets the shared empty page.

**Before** (only finished explorations)

![Before: "Nothing explored yet" although explorations are finished](issue-1368-before.png)

**Now, only finished**

![Now: the box and the counting line](issue-1368-finished.png)
![The same at a phone's width](issue-1368-finished-phone.png)

**Now, never explored anything**

![The empty page: Doodle with a small board, a title, text, Explore a signal](issue-1368-never.png)
![The same at a phone's width](issue-1368-never-phone.png)

**Some open:** as before

![Four open explorations](issue-1368-open.png)

- [x] Never explored: empty page, no dark button, "Explore a signal" quietly under the text (seen at both widths)
- [x] Only handed off or dropped: the box and the quiet line, nothing else (seen at both widths)
- [x] Some open: as before
- [x] Loading, or the list could not be read: neither empty state (automated test)
- [x] Title and text in English, Italian and German; the old words are gone
- [~] The design page `patterns/empty.md` holds for every page and list, names the three kinds with live examples, and has no table
      Its examples pass the automated check. I did not see the page drawn: the demo project has its own docs.

After main was brought in, the near checks passed again and both states were seen again.

In the screen pictures, the server's list of explorations was replaced in the browser to make the two states.

**Other pages that don't follow the rule** (not changed, as agreed)

- Signals, "All quiet": it comes with a button (**See handled signals**) when the app is connected, and with a line offering to connect it when it is not.
- Home, **Open explorations** box: "No open exploration" comes with a **Start one** link.

**Also noticed:** if the window gets narrower after the page has loaded, the idea box cuts off its question. This has its own card, #1381.

The title "See your idea before it is built" is the one the plan proposed.
