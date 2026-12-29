# A long file name no longer pushes the Add popup off the screen

On a phone, the popup now stays inside the screen. A long file name is cut off with “…”, and “Remove” and “Add and let Sieve read” are in reach.

![The popup at 390 px with a long file name](issue-1339-phone.png)

The cause was what Doodle's plan said: the popup's column grew to fit the longest unbroken text. The column is now limited to the popup's width, in all popups. The folder list under “Add project” had the same fault (it scrolled sideways), so it got the same limit.

- [x] At 390 px, a long file name stays inside the popup, “Remove” works and the file is added
- [x] German, Italian and English on a phone: the popup is not too wide
  Checked by measuring, in the built page. I did not look at pictures of the German and Italian popups.
- [x] On a computer the popup looks as before
  ![The popup on a computer](issue-1339-computer.png)
- [x] A folder with a very long name under “Add project” no longer scrolls the list sideways
- [x] The enlarged picture, the diagram and the “How it builds” popup look normal
- [x] The built page's check now opens the Add popup with a long file name on a phone
  Without the fix it failed in all three languages (about 500 px too wide); with it, it passed.

The demo project now has one test interview with a long name, added while trying.
