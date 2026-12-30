# A card's copy now keeps the settings files your project has in git

A committed `.env` stays in the copy as the project has it. Settings files that are not in git are still removed and made from the examples, as before. You have nothing to do after the upgrade: a copy that lacks the file gets it back the next time it is made ready.

- [x] **Committed settings files stay in a card's copy**

  Tried again in the running demo. A cut-off card's branch kept `shop/.env` (with an example beside it) and `till/.env` (without one), both different from any example. Bolt took the card and prepared its copy. Both files held exactly the committed text.

- [x] **A settings file that is not in git still goes, and examples are still used**

  In the same run, a stray `till/.env.local` was removed. `orders/.env` and `orders/.env.test` were there, made from their examples. Unfinished work in the copy was left as it was.

  Claude was pretended to be unreachable, so no AI ran. The copy is prepared before Claude starts.

- [x] **Seen happening before the fix**

  This is from Build, not seen again by me: with the old code, `till/.env` was gone and `shop/.env` held the example's text.

- [x] **Put back, merged and clashing cases**

  Seen in tests with real git, which I ran (all pass): a removed or changed file is put back, a change the card committed stays, the newest main is brought in, and during a merge a clashing file is left alone.

- [x] **The page on copy settings** says that a committed file wins over its example, and that matches what I saw.

As the plan decided: a change to a committed settings file that was never committed is put back the next time the copy is made ready.

In the demo project I made card #921 with one commit on its branch, and took the card away afterwards. Bolt is switched off again.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%22%2C%22setUp%22%3A%22%22%7D -->
