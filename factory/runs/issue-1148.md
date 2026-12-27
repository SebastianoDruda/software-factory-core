# A failed download no longer stops a merge, and a stop says why in one sentence

## What is different

- A download that doesn't come through is tried again by itself: three tries in all, waiting 3 and then 7 minutes. The card shows a grey "A download didn't come through. Tries again by itself." and is not in the top bar.
- If it still fails, you read one sentence, which server did not answer, **Merge again** and **Show details**. There is no answer box.
- Other stops that ask you nothing look the same, in merge, Resolve, the build and Try it. A real question keeps its answer box.
- A lock file that doesn't fit is said at once, and Bolt gets everything npm said.
- Kobble's own repo no longer makes the large download that started this. Nothing for a company to do.
- #1139 is closed with this card.
- The newest main is brought in. The only clash was the description of the demo board, and it keeps both sides.

## Pictures

The board is made up and a pretend AI stood in. The grey pause and the Try it screen were made by feeding the page a made-up answer. The pictures were taken before main was brought in.

![Grey pause on card 908](issue-1148-paused.png)
![The stopped merge with its details open](issue-1148-details-en.png)
![A stuck card with no answer box](issue-1148-stuck-en.png)
![The same box on a phone](issue-1148-en-phone.png)
![German on a phone](issue-1148-de-phone.png)
![Italian on a computer](issue-1148-it-desk.png)
![Try it didn't start, on a phone](issue-1148-try.png)

## Checked

- [x] Server blocked: paused, tried again, merged once it is back (in tests, with a pretend npm)
- [x] Blocked for good: the box as in your picture, and Merge again works (in tests)
  On the made-up board, Merge again only answers that #908 has no pull request.
- [x] A lock file that doesn't fit is said in a sentence, with no waiting (tests)
- [x] A real question still has its answer box (tests)
- [x] A copy installs with the download server blocked, and is about 300 MB smaller
- [ ] Voice still works, tried with a microphone
  Not tried. The page uses the browser's version of that library, which the setting does not touch.
- [ ] A real merge in the running app with a server really blocked
- [x] With the newest main in: all 2863 tests, lint, types and the other checks pass

## What I'm unsure about

- The server name comes from npm's log. When the log has only a number address, you see the number.
- Tests still red after Bolt's fix, or a clash Bolt can't settle without asking, now show as a stop with no answer box. Before, they asked how to go on.
- Home's "waiting for you" no longer lists a stopped merge. The card is still in Review and shows its box above the board.
- npm warns that it will stop knowing the new setting in its next major version.
- A test clone is left in `factory/scratch/origin-try` in this card's copy, because deleting it was refused. Git ignores it and you can delete it.
