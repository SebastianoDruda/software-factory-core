# On a phone, Sieve no longer covers the Signals heading

"Signals", "Segnali" and "Signale" can be read in full on a phone. What no longer fits beside the heading moves to the next line.

The cause was the one in Doodle's plan: the heading could shrink narrower than its own word. It was wider than the card says: with the old heading, German was covered almost completely at 390 px, and narrow computer windows covered it too.

Before, Italian at 375 px:

![The last letter of Segnali is hidden under Sieve's face](issue-1354-before-it-375.png)

After:

![Segnali is readable in full, Sieve on the right, Add on the next line](issue-1354-after-it-375.png)

After, with the live app's sync line showing:

![Heading, sync line and buttons each on their own lines, nothing covered](issue-1354-after-it-375-synced.png)

- [x] In English, German and Italian, on a phone, nothing lies on the heading and the page does not scroll sideways
  Tried in the built page at 320, 375, 390 and 430 px, and also at 768 and 1280. The language came from the browser's language. To try it yourself, open Signals on a narrow window.
- [x] The same holds with the live app's sync line showing
  Tried at 320, 375, 390 and 1280 px. The live app was not really connected: the page was given made-up sync data, with a last sync one hour ago.
- [x] Sieve and Add still work
  A double click on Sieve opened its panel once, and Add opened its popup (Italian, 375 px).
- [x] At computer width the header differs from before only where the old heading was squeezed
  I compared old and new every 5 px from 320 to 1440 px. Without the sync line, nothing changes from 920 px up. With it, German at about 1005 px and wider was 1 px too full, so Sieve now moves down to the second line, beside Add, which was already there. If you would rather keep Sieve on the first line there, the sync line or a label would have to be shorter.

  ![German at computer width with the sync line: Sieve and Add on the second line](issue-1354-after-de-1280-synced.png)
- [x] The check that opens the built page now fails when this heading is covered on a phone
  It passes with the fix. With the old heading put back for a moment, it failed for German (77 px) and Italian (12 px). It did not report English, which the old heading covered by only about 1 px.

This card is a bug.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsignals%22%2C%22setUp%22%3A%22%22%7D -->
