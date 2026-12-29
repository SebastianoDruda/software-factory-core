# Closing "Add project" leaves the keyboard on the project switcher

After Escape or Close, the keyboard is back on the project switcher, so you can carry on from there. The cause was what the plan said: the "Add project" row disappears with its list, so the window had nothing to give the keyboard back to. The switcher now takes the keyboard just before the window opens.

![Computer, after Escape: the switcher is marked](issue-1364-computer-after-escape.png)

![Phone menu, after Escape: the switcher is marked and the menu stays open](issue-1364-phone-after-escape.png)

- [x] Computer: open the switcher, choose "Add project" and press Escape; the keyboard is on the switcher
- [x] Computer: the same with the window's Close button
- [x] Phone-sized window: the same with Escape and with Close; the menu stays open behind the window
- [x] While the window is open, Tab stays inside it
- [x] New test for Escape and Close; it failed without the fix
- [ ] The screen of a stopped project
  It uses the same switcher, but I did not open it in the browser.

Tried with the keyboard in this copy's own page, on the made-up demo project. The design page for dialogs now says what to do for a window opened from a list that closes with it.
