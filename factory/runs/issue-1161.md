# The Marketplace no longer scrolls sideways on a German phone

On a phone, the three tabs (Erweiterungen, Verbindungen, Produkt-Kits) now fit in one row, so the page only scrolls up and down. To make room, the tabs have no icons on phones and a little less space at their sides. Wider screens look as before. You have nothing to do.

Before, the tabs stuck out past the right edge:

![Before: the third tab runs off the screen](issue-1161-before.png)

After:

![After: the three tabs fit on a 390px German phone](issue-1161-german.png)

- [x] No sideways scrolling at 390px and 360px wide, in German, Italian and English
- [x] On a very narrow phone (320px) the tabs move onto a second row instead of pushing the page wider
- [x] The white marker stays on the chosen tab when you switch tabs or change the window's width
- [x] The check of the built page now opens the Marketplace on a phone in all three languages. Without the fix it fails with "scrolls sideways by 8px"

I saw the fault in the running page before fixing it: it was 7px too wide in German. No test files cover this screen; types, lint and the built page's check pass.
