# A finished card's copy goes, also with a deleted or changed settings file

**What is different:** when Kobble saves a card's work, a settings file the project keeps in git (such as `shop/.env`) is left as the project has it. Before, a deleted one stopped the saving and the folder stayed for good. A changed one was saved as deleted.

- [x] Made it happen in the running product first
  Demo project: card #921 in Review, unsaved work, `shop/.env` deleted in its copy by hand. The server logged `git … card-921 rm failed: fatal: pathspec 'shop/.env' did not match any files`, and the folder stayed.
- [x] The same stuck folder goes with the fix
  Server restarted on the fixed code: folder gone, work saved, `shop/.env` in the saved work as the project has it.
- [x] Nobody has to delete the file by hand
  A test shows that preparing a card's copy removes a tracked `.env` itself.
- [x] A changed settings file is no longer saved as deleted (test with real git)
- [x] While main is merged in, the settings files are as the merge has them (test with real git)

**Different from the plan:** during a merge, only the settings files *main changed* are set to main's version. Setting all of them to main's would have undone a change the card committed on purpose.

The tests failed before the fix. Lint, types and the 20 near tests pass; all tests run before the merge.

**Found beside it:** #1438, preparing a card's copy removes settings files the project keeps in git. This card does not change that.
