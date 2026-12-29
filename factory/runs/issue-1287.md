# A prototype's history says what changed, with no internal marker

**What is different**

- When Doodle only asks a question and changes none of a prototype's files, nothing is committed and no version is added.
- Doodle's hidden step markers no longer reach the history, the commit message or what the Expert is told.
- Old entries saved with a marker are shown without it. If no words are left, they read "Changed in the chat". Saved data is not rewritten.

![Doodle started the prototype, edited nothing and asked a question: no version, no commit](issue-1287-question.png)

![Old entries that had markers, as the history shows them now (versions 2 and 3)](issue-1287-history.png)

**Tried in the demo project, with the real Doodle**

- [x] A turn that starts a prototype, changes nothing and ends on a question adds nothing

  New prototype A2: Doodle started it and asked what the button should say. Its branch had no new commit and its history stayed empty. The app still ran.

- [x] A turn that changes files and ends on a question adds one version, in words

  A2 got one version, "Add one small white button, Email me this basket. Keep it very small." The description and the commit message held no marker.

- [x] Old entries with markers are shown clean, in English, German and Italian

  "Changed in the chat", "Im Chat geändert", "Modificato in chat". Whole and cut-off markers were both hidden. I typed these old entries into the demo board myself.

- [~] The fault from the report is gone

  The situation from the report no longer leaves a marker or an empty commit. I did not run the old code to see the fault happen first. A test written for this card covers it.

- [ ] A question on a prototype that already has versions adds none

  Not tried with the real Doodle. A test covers it.

**Different from the plan**

- The plan only skipped the empty version. The empty commit is now skipped too, as the card asks.

**Worth knowing**

- A new prototype that is still the untouched app has no version until something changes, so there is no "go back" to the untouched app.
- Old empty entries stay in the history, so version numbers don't shift.

<!-- software-factory:try-it %7B%22open%22%3A%22%22%2C%22setUp%22%3A%22an%20exploration%20with%20the%20idea%20%5C%22Keep%20the%20basket%2C%20so%20people%20can%20fill%20it%20on%20their%20phone%20in%20the%20morning%20and%20pay%20in%20the%20evening%5C%22%22%7D -->
