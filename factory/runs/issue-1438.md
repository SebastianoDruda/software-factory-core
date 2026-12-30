# A card's copy now keeps the settings files your project has in git

A committed `.env` stays in the copy as the project has it. Settings files that are not in git are still removed and made from the examples, as before. You have nothing to do after the upgrade: a copy that lacks the file gets it back the next time it is made ready.

- [x] **Seen happening before the fix.** In a demo project, a card's branch kept `shop/.env` (with an example beside it) and `till/.env` (without one) in git. After Bolt made the copy ready, `till/.env` was gone and `shop/.env` held the example's text.
- [x] **Gone after the fix.** The same steps on the restarted server: both files were as committed, and git saw no change to them.
  - Claude was pretended to be unreachable for both runs, so no AI ran. The copy is made ready before Claude starts.
- [x] **Covered by tests** (`copy-kept-settings.test.ts`). Four of its five tests failed before the fix:
  - With and without an example, the project's content is there.
  - A removed or changed file is put back, and a change the card committed stays.
  - The newest main is brought in.
  - While a merge is open, the file is as the merge has it, and a clashing one is left alone.
  - Somebody's own `.env` never reaches the copy (this one passed before too).
- [x] Lint, types, format and the tests near the change pass. The page on copy settings says that a committed file wins over its example.

As the plan decided: a change to a committed settings file that was never committed is put back the next time the copy is made ready.
