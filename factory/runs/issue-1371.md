# A failing test says so at once

Nothing changes for a person using Kobble: only tests changed, plus one short lesson. A check in these tests now hands `assert` a number or a yes/no, never a page element, so a failure can no longer fill the computer's memory.

- [x] The three test files the card names pass, and so does the fourth one changed.
  18 tests pass; lint, format, types and the small checks too.
- [x] Each changed check, made to fail on purpose, says so within seconds with a short message.
  11 trials, one at a time: 2 to 5 seconds each, 1,600 to 3,200 characters of output, at most 384 MB of memory. All files were put back afterwards.
  In 6 of them the element really was on the page (or the focus elsewhere). In the other 5 (`nothingYet()`) I turned the expected yes/no round.
- [x] Each check tests what it tested before.

**More than the card listed:** the same shape was also in five checks using `nothingYet()` in `signals-empty.test.ts`, and two in `testing-access.test.ts`. They are put right the same way. A search of the page's tests found no others.

**Written down:** the trap and how to write the check are now in `docs/lessons/working-on-kobble/testing-a-component.md`.

Not tried: what an old-shape check does when it fails, which would have meant filling this computer's memory. No screens to look at.
