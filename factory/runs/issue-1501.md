# A double click on Take back takes back one ticket

Before, the next ticket moved up under the pointer and the second click took it back too. Now a second click at the same spot, within half a second, does nothing. Nothing is shown for it.

Before the double click:

![Three tickets under With Bolt](issue-1501-before.png)

After it: only the upper one was taken back.

![Two tickets still with Bolt, one back in the list](issue-1501-after.png)

I tried it in the built page on made-up tickets in the demo project, on a desktop-sized and a phone-sized window.

- [x] The fault really happens without the fix

  I switched the protection off for a moment and rebuilt: one double click (150 ms apart) sent two take-backs, both accepted (200, 200). Then I put the code back.
- [x] With the fix, a double click or a triple click on Take back takes back one ticket

  The server received one request each time. On a phone-sized window, two quick taps also took one ticket.
- [x] A second click after a pause still takes the next ticket
- [x] On the only ticket under With Bolt, the second click does not press the Fix button that moves up
- [x] Take back inside an opened ticket takes back once

  The second click does not press "Let Bolt fix it", which appears at that spot.
- [x] Take back and Put back under "Passed on and finished" act on one ticket
- [x] A double click on Fix sends one ticket to Bolt
- [x] The keyboard works as before (Enter on Take back takes the ticket back)

## Good to know

- If you mean to press the next ticket at the very same spot within half a second, that press is ignored too. Press again and it works.
- The plan only spoke of Take back and Put back. The Fix, Build and Explore buttons on a ticket are protected too.
- Build found that Explore did not have this fault. I did not try Explore again.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsignals%22%2C%22setUp%22%3A%22%22%7D -->
