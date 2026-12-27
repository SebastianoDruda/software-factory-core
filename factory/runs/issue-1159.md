# An update never cuts off work in another project, and Kobble only starts again for a new version

**What's different**

- Kobble waits until nothing is at work in **any** project before it starts again. Meanwhile the builders take no new card.
- It starts again only when the Kobble that runs gets a new version. An update of a project that only pins a newer Kobble installs, restarts that project's products, and nothing else.
- Every project's sidebar says what it waits for. Why it waits and why it restarts is written to `restarts.log` in Kobble's home folder before it ends.

![The sidebar while a new Kobble waits (project names and cards put in by hand for the picture)](issue-1159-waiting.png)

**What I tried**

I ran Kobble the way it is installed (its real supervisor, a version on disk) with two real git projects, shop and portal. A stand-in for Claude kept a chat with Sprocket in portal mid-answer.

- [x] An update in shop that only pins a newer Kobble: installed, no restart, nothing in the log
- [x] A real new version, Update pressed twice: it waited for portal's chat, and both projects were told what for

  The sidebar said "The new Kobble starts when the kobolds are done. Waiting for portal."

- [x] When the chat ended, Kobble restarted exactly once, both projects came back running, and `restarts.log` said why
- [x] Ctrl+C while a restart waits still stops at once (0.3 s)
- [x] German and Italian wording read well on a wide screen (waiting data put in by hand)
- [x] The same with a card building in the other project (replayed by Bolt while building, not by me again)

  On main's code, pressing Update in one project restarted Kobble while the other's card was building. On this branch it waited, and restarted once when the card's turn ended.

- [ ] With the real Claude, a real build and a real merge

  Claude was a stand-in. Merges, Sieve's try-out and Try it are covered by tests only.

- [ ] The waiting message on a phone

  I didn't open the menu at phone width.

**Also found and fixed**

- **No agent turn ever held a restart back.** The wrapper that picks the AI model didn't pass on "I'm working". So a talk with Doodle or a try-out could be cut off, in any project. My chat test above confirms it is noticed now.
- The log said an update "brought" the new version even when that project's automatic look only noticed it. It now says "found".

**The 26 Dec restart (#1106): not explained**

The card's checks run inside the builder's job, so the old code should have waited. One way a job could go unseen was found and fixed: connecting the board again made a new builder that didn't know about the old one's jobs. Whether that happened that night can't be told. Next time `restarts.log` shows which update asked, the versions, and that no project reported work.

**Good to know before merging**

- A card running in **Try it** now holds a restart until you decide or it has been unused for an hour.
- Sieve's try-out (also one waiting its turn), Mimic's tests and Kobble's own upgrade or install hold it too.
- The Update request stays open while Kobble waits. My script's request gave up after 5 minutes; Kobble carried on and restarted correctly. The request waited like this before too. I didn't see what the page shows if a browser gives up.
- Companies have nothing to do by hand. An app that embeds the factory also gets the reason as a second argument of `restartFactory`, and an extension may report its work with `atWork`.
- `packages/server` and `packages/dashboard` have no example settings file. The team could add one.

<!-- software-factory:try-it %7B%22open%22%3A%22%2F%22%2C%22setUp%22%3A%22%22%7D -->
