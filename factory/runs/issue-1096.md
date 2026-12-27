# A long page can be moved again

The check that runs at each commit treated a moved file as a brand new one, so a page already over 1,200 words was refused as soon as it moved. It now compares the file with what it was at its old place.

I tried it in a throwaway copy of this repository. No page here is over the limit today, so I padded five real documentation pages to about 1,450 words. Then I moved each one folder deeper with `git mv` and fixed its links.

- [x] The problem happens without the fix

  The check as it is on main refused all five moved pages, for example:
  `docs/reference/deeper/kobolds.md: 1476 words, over 1200.`

- [x] With the fix, the same five moved pages pass, also in a real commit

  The size check passed inside the commit hook. That commit was still stopped by the **docs** check, because I had not updated the links *to* those pages from other pages. That is expected and has nothing to do with length.

- [x] Moving is not a way round the limit

  A copy of a long page is refused. The card's own test also shows that a moved page which grows is refused.

- [x] Other everyday cases work

  A moved page that got shorter but is still long passes, as do splitting a page in two, a file name with a space and an umlaut, and merging a branch that moved a long page. The 11 tests for this check pass.

**One limit to know about: a long page that is mostly links can still be refused.** After a move, fixing its links changes nearly every line, so git sees a new file. I saw this with a made-up index page. Of the 82 pages here over 700 words, only the decisions index would be affected (1,198 words, so it is not over the limit yet). Such a page would have to be split when it moves.

**One choice to look at:** the line of links at the top of a page (where the page sits) gets longer when the page moves a folder deeper. For moved pages only, that line is not counted.

**What happens after merging:** projects get the fix when they upgrade to the release that carries it, and have nothing to do. Until this repository upgrades itself, its own commit hook still runs the old check.

This change has no screen, so I did not use Kobble's page or its stand-ins.

This card is a bug.
