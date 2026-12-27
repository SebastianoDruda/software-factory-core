# An update never cuts off work in another project, and Kobble only starts again for a new version

**What's different**

- Kobble waits until nothing is at work in **any** project before it starts again. Meanwhile the builders take no new card.
- It starts again only when the Kobble that runs gets a new version. An update of a project that only pins a newer Kobble installs, restarts that project's products, and nothing else.
- Every project's sidebar says what it waits for. Why it waits and why it restarts is written to `restarts.log` in Kobble's home folder before it ends.

![The sidebar while a new Kobble waits (project names and cards put in by hand for the picture)](issue-1159-waiting.png)

- [x] The 27 Dec case, replayed with the real supervisor and two real git projects (Claude replaced by a stand-in that keeps a card building)

  On main's code: pressing Update in one project restarted Kobble while the other project's card was building.
  On this branch: no restart. After the running folder got version 99.0.0 both projects' pages named the waiting card. Kobble restarted once, when the card's turn ended.

- [x] Ctrl+C while a restart waits still stops at once (under 0.1 s, same real setup)
- [x] Two projects in one Kobble, both ways round: cards, and a kobold in mid-turn, hold the restart
- [x] A build, a merge, a try-out of Sieve's and Try it each report themselves as at work (one test each, or through the hub)
- [x] Only a few named files may end or restart the process (a test)
- [x] On main's code, the file check fails, and so does the test that a running agent turn is noticed

  The other new tests use new functions, so they can't run on main as written. The replay above shows the two main faults there.

- [ ] All checks in one run

  The computer was busy with other cards, so `verify:all` didn't finish within my 10-minute limit. All tests passed in one full run, before I moved one file and added one test. After that, the failures in batched runs all passed file by file. Types, lint, borders, format and docs passed.

**Also found and fixed**

- **No agent turn ever held a restart back.** The wrapper that picks the AI model didn't pass on "I'm working". So a talk with Doodle or a try-out could be cut off, in any project.

**The 26 Dec restart (#1106): not explained**

The card's checks run inside the builder's job, so the old code should have waited. I found one way a job can go unseen: connecting the board again made a new builder that didn't know about the old one's jobs. That is fixed, but I can't tell whether it happened that night. Next time `restarts.log` shows which update asked, the versions, and that no project reported work.

**Good to know before merging**

- A card running in **Try it** now holds a restart until you decide or it has been unused for an hour.
- Sieve's try-out, also one still waiting its turn, Mimic's tests and Kobble's own upgrade or install hold it too.
- The Factory page of a project with no running card says "Waiting for the kobolds". The sidebar names the project and cards.
- Companies have nothing to do by hand. An app that embeds the factory now also gets the reason as a second argument of `restartFactory`, and an extension may report its work with `atWork`.
- I didn't add this to "What must always work" for the server: that list already has seven journeys.
- The German and Italian wording wasn't looked at on screen.
- The sidebar picture was made with made-up waiting data in this copy. The AI was a stand-in throughout.
- `packages/server` and `packages/dashboard` have no example settings file. The team could add one.
