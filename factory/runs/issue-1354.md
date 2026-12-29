# On a phone, Sieve no longer covers the Signals heading

"Signals", "Segnali" and "Signale" can be read in full on a phone. What no longer fits beside the heading moves to the next line.

The cause was the one in Doodle's plan: the heading could shrink narrower than its own word. It was wider than the card says: at 390 px the German heading disappeared completely, and English was slightly covered too.

Before, Italian at 375 px:

![The last letter of Segnali is hidden under Sieve's face](issue-1354-before-it-375.png)

After:

![Segnali is readable in full, Sieve on the right, Add on the next line](issue-1354-after-it-375.png)

After, with the live app's sync line showing:

![Heading, sync line and buttons each on their own lines, nothing covered](issue-1354-after-it-375-synced.png)

- [x] At 375 and 390 px, in English, German and Italian, nothing lies on the heading and the page does not scroll sideways
  Measured in the browser, with and without the sync line. The live app was not really connected: the browser was told it was, with a last sync one hour ago.
- [x] The check that opens the built page now fails when this heading is covered on a phone, in any of the three languages
  It passed with the fix. With the old heading put back, it failed for German and Italian. It measures at 390 px, where English is covered by only 1 px and was not reported.
- [x] At computer width the header looks as before, except in one case
  German with the sync line showing: the line was 1 px too full, so the old heading was squeezed by that pixel. Now Sieve moves down to the second line, beside Add, which was already there.

  ![German at computer width: Sieve and Add on the second line](issue-1354-after-de-1280-synced.png)
- [x] Lint, format, types and the tests near the change pass
