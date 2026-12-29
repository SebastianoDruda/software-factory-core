# Closing "Add project" leaves the keyboard on the project switcher

After Escape or Close, the keyboard is back on the project switcher, so you can carry on from there. The cause was what the plan said: the "Add project" row disappears with its list, so the window had nothing to give the keyboard back to. The switcher now takes the keyboard just before the window opens.

![Computer, after Escape: the switcher is marked](issue-1364-computer-after-escape.png)

![Phone menu, after Escape: the switcher is marked and the menu stays open](issue-1364-phone-after-escape.png)

![A stopped project's screen, after Escape](issue-1364-stopped-after-escape.png)

- [x] Computer: open the switcher, choose "Add project" and press Escape; the keyboard is on the switcher

  The next Tab goes to Home, the row below it.

- [x] Computer: the same with the window's Close button

  Also after a click beside the window, and when Escape is pressed right away. With the mouse, Close leaves no ring on the switcher.

- [x] Phone-sized window: the same with Escape and with Close; the menu stays open behind the window

  Escape once more closes the menu, and the keyboard is on its button.

- [x] The screen of a stopped project: the same with Escape and with Close

- [x] While the window is open, Tab stays inside it

- [x] A double click on "Add project" opens one window

  Right after the double click nothing is marked; the next Tab goes into the window, and Escape returns to the switcher.

- [x] New test for Escape and Close

  It passes, and fails with the fix taken out.

Tried in this copy's built page on the made-up demo projects, in Chromium. The design page for dialogs now says what to do for a window opened from a list that closes with it.

<!-- software-factory:try-it %7B%22open%22%3A%22%2F%22%2C%22setUp%22%3A%22%22%7D -->
