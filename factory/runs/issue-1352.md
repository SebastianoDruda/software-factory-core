# A finished card's copy goes, also with a deleted or changed settings file

**What is different:** when Kobble saves a card's work, a settings file the project keeps in git (such as `shop/.env`) is left as the project has it. Before, a deleted one stopped the saving and the folder stayed for good.

There is nothing new on screen. I tried it in the demo project with real git, on cards made by `demo:case` and then moved to Review.

- [x] The bug happens without the fix

  I put the old code back for a moment. A card in Review with unsaved work and `shop/.env` deleted in its copy logged the card's own error, and the folder stayed:

  `Could not take …/card-922 away: Error: git -C …/card-922 rm failed: fatal: pathspec 'shop/.env' did not match any files`

- [x] With the fix, the same stuck folder goes and its work is saved

  After a restart the folder of #922 was gone. The saved work holds the card's two changed files, and `shop/.env` is as the project has it.

- [x] A changed settings file is not saved, and a new one isn't either

  Card #923 had `shop/.env` changed and a new `till/.env`. Its folder went, and the saved work holds only the card's two files.

- [x] Nobody has to delete the file by hand

  A test shows that preparing a card's copy removes a tracked `.env` itself. The test passes.

- [x] While main is merged in, the settings files are as the merge has them

  Seen in its test with real git, not in the running product.

**Different from the plan:** during a merge, only the settings files *main changed* are set to main's version. Setting all of them would have undone a change the card committed on purpose.

**Good to know** (from reading the code, as the plan intends): if a card and main both changed the same settings file and the clash is solved while the merge is still open, Kobble's commit takes main's version.

**Already on its own card:** #1438, preparing a card's copy removes settings files the project keeps in git. This card does not change that.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%22%2C%22setUp%22%3A%22%22%7D -->
