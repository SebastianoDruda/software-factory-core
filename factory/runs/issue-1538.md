## An agent can read many cards with one command

`software-factory card show 12 15 18` now shows several cards, one after the other in the order given, with a line of `———` between them. One card read alone no longer reads the whole board. A company has nothing to do: `upgrade` brings it.

- [x] Several cards in one command, at most 30
  - Tried on the real board: 30 Backlog cards took 20 s, run from source.
- [x] A card that can't be read takes one line in its place, the others are shown, and the command ends with code 1
  - Tried with a number that doesn't exist. A pull request's number also gets such a line, in GitHub's own words.
- [x] More than 30 numbers are refused before anything is read (tested)
- [x] One card alone no longer reads the whole board
  - Before the change, reading #1506 took 15 s once the command had started: 12.7 s of it was 9 pages of the board. With the change, one run of the reading alone took 0.6 s.
- [!] "About a second or two" for one card: not reached in the timing
  - `software-factory time`, `node --experimental-strip-types bin/software-factory.ts card show 1506` in `packages/server`: before 25.07 s (21.40, 25.80, 25.07), with the card 9.85 s (9.85, 7.93, 10.02). **61% less time**, promised 75%.
  - What is left is mostly starting the command, which this card didn't change. It was timed from source on a busy computer. The installed release starts faster (about 2 s for `--version` once), so I expect about 3 s there. I could not time that with the new code.
  - A first timing with `npx software-factory` showed only 3%. It ran the released 0.16.18 installed in `node_modules` both times, so it says nothing about this change.
- [x] The guides agents read (the factory skill, the builder's first message, the lesson on reading the board) say to read several cards together
- [ ] A Codex builder reading several cards through Kobble: not tried. That path passes the words on unchanged.

### Different from the plan

- A card that GitHub puts on no board is still looked for in the whole board's list. Cards read together share that one reading, and one from the last few minutes is not repeated.
- A card archived on the board shows as "not on the board", as before, without reading the whole board.
- `docs/features/factory/cards/index.md` is unchanged: it only lists the pages about cards.
- One test now expects a card missing from the last reading to be asked about alone, not looked up on the whole board.
- The showing of cards moved to `cards/show.ts`, and the lone read to `extensions/github/card-alone.ts`, to keep files within their size limits.

No screens changed. No journey was added to "What must always work".
