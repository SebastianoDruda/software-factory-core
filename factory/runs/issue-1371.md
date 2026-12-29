# A failing test says so at once

Nothing changes for a person using Kobble: only tests changed, plus one short lesson. These checks now hand `assert` a number or a yes/no, never a page element, so a failure can no longer fill the computer's memory.

- [x] The three test files the card names pass, and so does the fourth one changed

  18 tests pass. Lint, format, types and the small checks pass too.

- [x] A changed check that fails says so at once, with a short message

  I broke one of each kind on purpose and put it back afterwards:

  | What I broke | Failed after | It said |
  | --- | --- | --- |
  | A key press that no longer moves the focus to the field | 1 s | "the field has the focus" |
  | A link that should be missing is there | 2 s | `1 !== 0` |
  | A dialog that should be closed stays open | 3 s | `1 !== 0` |

  The whole output was 1,600 to 3,300 characters each time. I did not break each of the other changed lines one by one.

- [x] No check of this shape is left in any test file

  I searched the types of what every equality check is given. On the old versions of the four files it finds 11 checks handed a page element. On all test files as they are now it finds none.

**More than the card listed:** the same shape was also in five checks using `nothingYet()` in `signals-empty.test.ts`, and two in `testing-access.test.ts`. They are put right the same way, and each still checks the same thing.

**Written down:** the trap and how to write the check are now in `docs/lessons/working-on-kobble/testing-a-component.md`.

I did not run an old-style check to failure, since that would have filled this computer's memory. There are no screens to look at.
