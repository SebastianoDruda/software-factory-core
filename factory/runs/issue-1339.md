# A long file name no longer pushes the Add popup off the screen

On a phone, the popup now stays inside the screen. A long file name is cut off with “…”, and “Remove” and “Add and let Sieve read” are in reach.

![The popup at 390 px with a file name of about 100 characters](issue-1339-phone.png)

The popup's column grew to fit the longest text with no spaces. It is now limited to the popup's width, in all popups. The folder list under “Add project” got the same limit.

I tried it on the built page, in a demo project. Sieve's real AI read the interview I added.

- [x] At 390 px, a long file name stays inside the popup and is cut off
- [x] “Remove” works, and the file is added
  I removed it, chose it again and pressed “Add” twice quickly: one interview was added, and Sieve read it. The Signals page does not get wider from the long name.
- [x] German and Italian on a phone look right at 390 px
- [x] On a computer the popup looks as before
  ![The popup on a computer](issue-1339-computer.png)
- [x] A folder with a very long name under “Add project” is cut off, and the list does not scroll sideways
- [x] Other popups look normal
  Looked at on a phone and a computer: the menu, “Set it up”, a stuck card and “How it builds”. I did not open the diagram view or the enlarged picture.
- [x] The built page's check passes, including the new Add popup step

**Found beside this card:** on a very narrow phone (320 px) in German, the long “Add” button still sticks out about 6 px past the screen, with or without a file. It is in its own card, #1428.

The demo project now has one interview with a long name, added while trying.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsignals%22%2C%22setUp%22%3A%22%22%7D -->
