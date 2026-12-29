# A language that could not be saved is no longer shown as chosen

**What is different** on Settings, This computer:

- A new language shows only once it is saved. If saving fails, the page and the card stay as they were, and a red **Not saved** box says why.
- When the factory cannot be reached, the box says "The factory did not answer. Is its window still open?"
- While saving, the pressed choice spins and all choices are locked.

Before (saving fails, the page turns German and says nothing):

![Before: a failed save leaves German chosen, with no message](issue-1319-before.png)

After:

![Saving refused: still English, with Not saved and the reason](issue-1319-refused.png)
![Factory really stopped: still English, with Not saved](issue-1319-no-connection.png)
![On a phone, in German: the failed pick of Italiano leaves Deutsch, and says why](issue-1319-phone.png)
![While saving: the pressed choice spins, all are locked](issue-1319-saving.png)

## Tried

In a demo copy of Kobble, built as in a release. Refusals were stood in for in the browser. The lost connection was also tried with the server really stopped.

- [x] A failed save is said, and the card and page keep the saved language

  Deutsch refused (browser not let in), English pressed on an English page and refused, Italiano with the connection cut and with the server stopped, and an error from the server while in German. Each showed **Not saved** with the reason and left the language as it was. After a reload the choice was unchanged.

- [x] A save that works changes the language, and it stays after a reload

  Pressing Deutsch twice quickly sent one save. Retrying after a failure worked and cleared the box.

- [x] It works at phone width

  No sideways scrolling, the box fits.

- [x] The new tests for a refusal, a lost connection and a successful save pass

## Good to know

- A reason the server gives is shown as the server wrote it, so it can be English on a German or Italian page (as in the phone picture, where the reason was made up).
- With the keyboard, the focus is no longer on the pressed choice after saving or after a failure, because the choices are locked for a moment.
- Not changed: if the saved language cannot be *read* when the page opens, it still shows "As the browser" without saying so. That is card #1414.

This card is a bug.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsettings%2Fthis-computer%22%2C%22setUp%22%3A%22Settings%2C%20This%20computer%2C%20with%20%5C%22As%20the%20browser%5C%22%20chosen%20under%20Language%22%7D -->

<!-- software-factory:untried dashboard,server -->
## Changed, but not tried running

The card changes these, and they were never started while it was tried:

- Kobble's page
- Kobble's server
<!-- /software-factory:untried -->
