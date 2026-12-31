## An agent can read many cards with one command

`software-factory card show 12 15 18` shows several cards one after the other, in the order given, with a line of `———` between them. One card read alone no longer reads the whole board. A company has nothing to do: `upgrade` brings it. No screens changed.

**To decide:** reading many cards now works well. One card alone got faster, but not as fast as the plan hoped ("about a second or two").

I tried it from this card's code on the real GitHub board, reading only.

- [x] Several cards in one command

  30 Done cards came out in one command, and so did 30 Backlog cards. Pictures were saved for cards that have them. To try it: `card show 1506 '#1' 1500`.

- [x] A card that can't be read takes one line, the others are still shown

  With a good card, a number that doesn't exist and a pull request's number mixed in, the command ends with code 1 and prints:

  ```
  #999999: could not be read: There is no card #999999 on the board.
  ———
  #1564: could not be read: gh: Could not resolve to an Issue with the number of 1564.
  ```

- [x] More than 30 numbers are refused

  31 numbers gave "At most 30 cards at a time: show them in parts." A slip such as `1506,1500` or `abc` gives "Give the card's number."

- [x] One card reads the same as before

  I compared the released 0.16.18 with this card's code for #1, #3, #1500, #1506, #1538, a missing number and a pull request's number. The text was the same.

- [x] A Codex builder can read several cards through Kobble

  Tried through the same door a Codex builder uses, with a stand-in in place of Codex itself: two cards shown, one line for the missing one, code 1.

- [!] One card alone takes "about a second or two"

  Not reached. These are Build's figures from `software-factory time`, run from source: 25.07 s before, 9.85 s with the card. That is **61% less time**, where 75% was promised.

  According to Build, most of what is left is starting the command, which this card didn't change. The computer was very busy when I looked, and some single runs I watched finished well under 10 s. I didn't time them properly, so don't count on that.

  Build's other figure (20.74 s to 20.12 s) ran the released version both times, so it says nothing about this change.

- [ ] Kobble itself, while running, reads cards from GitHub as well as before

  Not seen: this copy's running Kobble uses a made-up board kept on this computer. From the code, when its last reading of the board is old, it now asks about each card alone instead of reading the whole board.

- [x] The guides agents read say to read several cards together

  Read in the change: the factory skill, the builder's first message and the lesson on reading the board.
