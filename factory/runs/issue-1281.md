# A recording that could not be read can now be removed

Each red row on Signals has a quiet X. It asks once, then deletes Kobble's record, its copy of the file and its words. Your own file is not touched. Signals already taken from it stay.

Before, the row had no button and stayed after a reload:

![Before: a red row with no button](issue-1281-before.png)

Now:

![After: the red row has an X](issue-1281-after.png)

A failed text that already has signals says that they stay:

![The question for a pasted text with signals: they stay](issue-1281-text-with-signals.png)

![The question on a phone, with a very long file name](issue-1281-phone-ask.png)

Tried on the built page, in the demo project:

- [x] A damaged recording or document gives a red row with an X, also after a reload

  Added a broken .mp3 and a broken .docx with "Add interviews or notes". Pressing Add twice made one row.
- [x] X, then Cancel keeps the row
- [x] X, then Remove takes it away, and it stays away after a reload

  A double press on X opens one question. A double press on Remove sends one request. The file's folder was gone from disk. Removing in one tab also took the row and its open question out of a second tab, which stayed usable.
- [x] Only the factory's page can remove one

  A request without the page's key was refused (403) and nothing was deleted.
- [x] A failed pasted text with signals can be removed; its signal stays, and the next recording gets a new number

  I wrote this record into the demo project by hand, since it is hard to make fail for real.
- [~] One cut off by a restart can be removed

  The row said Kobble had started again and was removed. I wrote its stored state by hand; I did not restart Kobble during a real transcription. A test covers refusing one still being worked on.
- [x] German and Italian, on a phone-wide window

  The question and its buttons fit, also with a very long file name.

Differs from the plan:

- A removed number is also not reused until Kobble restarts, so a round of Sieve that was already running cannot mistake a new interview for the removed one.
- The popup is the page's usual yes-or-no one, which can now show an icon on its button.

Found beside this, each with its own card:

- #1339: on a phone, a long file name pushes the Add popup off the screen.
- #1341: a failed text that has words is marked read by the next round with nothing taken out (from reading the code; not run).
- #1354: on a phone in Italian, Sieve covers the end of the "Segnali" heading.
- #1355: after closing any yes-or-no question, the keyboard starts from the top of the page again.

The check of the built page failed once after it had passed: it deleted its temporary folder while its server was still stopping. It now waits for the server to end first. The builder ran it three times in a row; all passed.

For companies: nothing to do.

This card is a bug.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsignals%22%2C%22setUp%22%3A%22%22%7D -->
