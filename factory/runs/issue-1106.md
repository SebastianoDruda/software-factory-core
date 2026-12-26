# What a change makes untrue is seen, and nothing left over is lost

**What's different:** Bolt and Mimic are now told which pages name the files a card changed. Code that a prototype only pretended with stops All tests. A card with parts left stays open. A fault noticed on the side becomes its own card.

**I fixed one gap:** a card's history said "What is still to do" and then nothing. It now says what is left.

![The history of a demo card, now with the text of what is left](issue-1106-history-en.png)

The same line in German:

![The history line in German, taken before the fix](issue-1106-history-de.png)

The demo card in these pictures got its "part left" note from me by hand, written the way Bolt's is. A real Bolt run was started, but Claude could not be reached from the demo.

- [x] The pages that name what changed can be listed

  On this branch, `npx software-factory check-docs --changed` answered in under 2 seconds with 10 pages, among them the new feature page and the command's page.

- [x] Something a prototype made up is caught in product code

  I put the `prototype-only` marker into a file of a demo copy's shop and into its prototype folder. Only the product file was reported, with its line. I ran the check by itself, not as part of a whole All tests run.

- [x] A noticed fault becomes a card from inside a card's copy

  `card new … --found-while 921`, run in the copy, made #922 in the real project's Backlog, with "Found while working on #921". Nothing was written in the copy.

- [x] The history says what is still to do

  Seen in English and German with the label, and with the text after the fix. The Italian label showed too.

- [x] The Docs page has no new badge, date or warning

  Its code did not change.

  ![The Docs page on the demo](issue-1106-docs-page.png)

- [ ] A partly built card goes through Review and Merge into the Backlog, and is finished later

  Claude could not be reached from the demo, so Bolt never got further than "Getting started". An earlier try of this card did see it work. To see it: give the demo a two-part card with one part that must wait, let Bolt build it and press Merge.

- [ ] A real Bolt or Mimic makes the card for a fault by itself

  Same reason. I ran the command myself. The limit of three per card is only an instruction to them.

- [ ] The new instructions change what Bolt and Mimic do

  Build's own measurement found every small made-up mistake caught with and without them. What surely differs is what the code does: the page list, the marker check, keeping the card open and the noticed cards.

- [ ] "Part of #…" keeps a card open on real GitHub

  Not tried against GitHub.

**Good to know before merging**

- A card in Review shows "part left" only in its Activity tab (and in the pull request). The card's face and first tab don't say it, as the plan asked for no new state.
- Bolt reads about 120 more words, a little over the plan's "about 100".
- A page that names no file is never listed, as the plan expected.
- The demo project was used: I added the cards #921 and #922 and a note on #44, and moved #48 and #49 to Backlog. Bolt is switched off again. The real AI stood switched on only for the failed run.
- `packages/server` and `packages/dashboard` have no example settings file. The team could add one.
