# A language that could not be saved is no longer shown as chosen

**What is different** on Settings, This computer:

- A new language shows only once it is saved. If saving fails, the page and the card stay as they were, and a red **Not saved** box says why.
- When the factory cannot be reached, the box says "The factory did not answer. Is its window still open?" in place of the browser's own wording.
- While saving, the pressed choice spins and all choices are locked.

The cause was as Doodle's plan said: the choice was shown before it was saved, and the message was lost because the card is built anew when the page changes language.

Before (saving fails, the page turns German and says nothing):

![Before: a failed save leaves German chosen, with no message](issue-1319-before.png)

After:

![Saving refused: still English, with Not saved and the reason](issue-1319-refused.png)
![Factory out of reach: still English, with Not saved](issue-1319-no-connection.png)
![The same on a phone](issue-1319-phone.png)
![While saving: the pressed choice spins, all are locked](issue-1319-saving.png)

## Tried

In this copy's page, with the browser standing in for the failures (it refused the save, or cut the connection).

- [x] Deutsch refused, Italiano with the connection cut, English refused: each shows **Not saved**, and the page stays English with "As the browser" chosen
- [x] The same refusal at phone width
- [x] After a reload, the choice is the same as before the failed presses
- [x] A slow save: spinner and locked choices, then German, still German after a reload. I set the demo project back to "As the browser"
- [x] New test for a refusal, a lost connection and a successful save (`packages/dashboard/test/language-card.test.ts`); it failed on the old code
- [x] Lint, types and the near checks

## Good to know

- The choices are now the page's usual button, which brings the spinner. They look as before.
- Not changed: if the saved language cannot be *read* when the page opens, it still shows "As the browser" without saying so. I made card #1414 for it.
