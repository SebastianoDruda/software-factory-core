# A prototype's history says what changed, with no internal marker

**What is different**

- When Doodle only asks a question and changes none of a prototype's files, nothing is committed and no version is added.
- Doodle's hidden step markers no longer reach the history, the commit message or what the Expert is told.
- Old entries saved with a marker are shown without it. If no words are left, they read "Changed in the chat" (English, German, Italian). Saved data is not rewritten.

![The history with old entries that had markers: each now reads in words](issue-1287-history.png)

![After the two talks: prototype B, where nothing changed, has no version; the changed one runs beside it](issue-1287-after.png)

**Seen in the running product** (demo project, real Doodle, two talks)

- [x] Asked Doodle to start prototype B, change nothing and ask which colour the button should be. They asked, using the `team_cards` step from the report. B got no version and no commit, and still runs.
- [x] Answered "Green". Doodle changed files, on a new card "A2". It got one version, and its description and commit message read in words.
- [x] Old entries with markers, whole or cut off, are shown clean. I typed these into the demo board myself, after three made-up versions on prototype B.
- [ ] The old fault was not reproduced in the running product with the old code. The new tests do show it: without the fix, the history reads `<!-- step: teamcards --`.
- [ ] German and Italian wording not looked at on screen.

**Checks**

- [x] New tests for a question with nothing changed (also a brand new prototype, and newer main merged in), for a change followed by a question, and for old entries.
- [x] Near checks, and the 49 prototype, exploration, Expert and Doodle test files.

**Different from the plan**

- The plan only skipped the empty version. The empty commit is now skipped too, as the card asks.

**Worth knowing**

- A new prototype that is still the untouched app has no version until something changes, so there is no "go back" to the untouched app.
- Old empty entries stay in the history, so version numbers don't shift.
