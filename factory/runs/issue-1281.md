# A recording that could not be read can now be removed

Each red row on Signals has a quiet X. It asks once, then deletes Kobble's record, its copy of the file and its words. Your own file is not touched.

Before, the row had no button and stayed after a reload:

![Before: a red row with no button](issue-1281-before.png)

Now:

![After: the red row has an X](issue-1281-after.png)

![The question on a phone, with a very long file name](issue-1281-phone-ask.png)

- [x] A damaged recording gives a red row that stays after a reload (seen before the fix)
- [x] X, then Cancel keeps the row (computer)
- [x] X, then Remove recording takes it away, and it stays away after a reload (computer and phone width)
- [x] The file's folder is deleted
- [x] One cut off by a restart can be removed; one still being worked on is refused (tests, not tried by hand)
- [x] Signals already taken from it stay, and a new interview does not get their number (test)
- [~] Failed pasted text and documents use the same row; only audio was tried in the app
- [ ] German and Italian words were not looked at in the app

Differs from the plan:

- A removed number is also not reused until Kobble restarts, so a round of Sieve that was already running cannot mistake a new interview for the removed one.
- The popup is the page's usual yes-or-no one, which can now show an icon on its button.

Found beside this, each with its own card:

- #1339: on a phone, a long file name pushes the Add popup off the screen.
- #1341: a failed text that has words is marked read by the next round with nothing taken out. This confirms Doodle's guess from reading the code; I did not run it.

The check of the built page failed once after it had passed: it deleted its temporary folder while its server was still stopping. It now waits for the server to end first. Three runs in a row passed and left no folder behind.

For companies: nothing to do.
