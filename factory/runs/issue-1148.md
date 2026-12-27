# A failed download no longer stops a merge, and a stop says why in one sentence

## What is different

- A download that doesn't come through is tried again by itself: three tries in all, waiting 3 and then 7 minutes. Meanwhile the card is paused, in grey, and is not in the top bar.
- If it still fails, you read one sentence, which server did not answer, **Merge again** and **Show details**. There is no answer box.
- Other stops that ask you nothing look the same, in merge, Resolve, the build and Try it. A real question keeps its answer box.
- A lock file that doesn't fit is not retried. Bolt gets everything npm said.
- Kobble's own repo no longer makes the large download that started this. Nothing for a company to do.
- #1139 is closed with this card.

## Pictures

The board is made up and a pretend AI stood in. The server names are invented.

The stopped merge, with its details open:

![The stopped merge with npm's words in a box](issue-1148-details-en.png)

The same on a phone, in German:

![German on a phone](issue-1148-de-phone.png)

A stuck card that asks nothing:

![Stuck box with Try again and no answer box](issue-1148-stuck-en.png)

The grey pause on a merge and a Try it that didn't start. Both were made by feeding the page a made-up answer:

![Grey pause on card 908](issue-1148-paused.png)
![Try it didn't start, on a phone](issue-1148-try.png)

## Checked

- [x] The stopped merge looks like your picture, on a computer and a phone, in English, German and Italian
- [x] A stuck card that asks nothing has **Try again** and no answer box
  Pressed twice in a hurry: the card went back to To do.
- [x] A real question still has its answer box
  Opened "Pay by bank transfer" on the demo board.
- [x] A normal merge still goes through
  A real merge of a demo card with code. No download was blocked in it.
- [x] Real npm's timeout and "503" are recognised as a failed download, and a lock file that doesn't fit is not
  Run against blocked and failing test addresses.
- [x] With the new setting, installing that library leaves out the 300 MB of NVIDIA files
  Installed it twice in an empty folder: 513 MB without the setting, 211 MB with it.
- [x] Paused, tried again and merged once the server is back; blocked for good ends in the box
  Seen in the tests with a pretend npm, not in the running app.
- [ ] A real merge in the running app with a server really blocked
  I could not block a server for the demo without pushing into its git, which I'm not allowed to do. To try it: merge a card whose new package comes from a server you have blocked.
- [ ] Voice still works, tried with a microphone
  No microphone here. The page uses the browser's version of that library, which the setting does not touch.

On the made-up card #908, **Merge again** only answers that it has no pull request. That is the made-up board.

I fixed one thing: the Italian sentence for a Try it that didn't start read oddly.

## What I'm unsure about

- **Two kinds of network trouble are not retried:** "server name not found" and "connection refused". The plan's list does not name them, but a blocked or offline server can show up as either. The card would then say the packages don't install, and Bolt would be asked to fix something that isn't broken. Adding them is a small change if you want it.
- Home's "waiting for you" no longer lists a stopped merge. The card is still in Review with its box above the board.
- Tests still red after Bolt's fix, or a clash Bolt can't settle without asking, now show as a stop with no answer box. Before, they asked how to go on.
- The server name comes from npm's log. When the log has only a number address, you see the number or just "a server".
- npm now warns on every command that it will stop knowing the new setting in its next major version.
- A test clone and my test installs are left in `factory/scratch` in this card's copy. Git ignores them.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%22%2C%22setUp%22%3A%22%22%7D -->
