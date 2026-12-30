# After Pause, the card shows Held by itself

An open card now changes on its own once Bolt has stopped: Held, with **Resume** and **Back to To do** instead of Pause. No reload needed.

![The open card and the board after Pause](issue-1526-after-pause.png)

- [x] Pause from the Live tab, built page, computer width: Resume appeared in the open card 3 s after the press, and the card on the board showed Held.
- [x] Resume in the open card: it went back to Building, with the Live tab and Pause.
- [x] Pause again at phone width, then switched to the Card tab: Resume appeared after 2 s, and no Pause was left.
  - ![Phone width, browser offline](issue-1526-after-pause-phone-offline.png)
- [~] With no internet: tried by telling the page the browser is offline, not by cutting the computer's connection.
  - The reads from Kobble's own server went through.
- [x] A board reading that changes nothing about the card does not read it again (automated test), so no extra questions to GitHub.
- [x] The tests for the open card (both tabs), the offline read and the late sign with Bolt on failed before the fix and pass now.

## The causes, checked

- **Open card:** confirmed. Nothing read it again when its sign changed.
- **Board:** confirmed, but only with Bolt switched on. With Bolt off the page was already told correctly, so nothing was changed there. No slow tracker was needed to show it.
- **Offline:** confirmed in a test. The same exception the language setting had is now the rule for every read, and the separate one is gone.

## Also changed

- The same fix covers a card that starts asking, gets stuck, waits for a limit or moves to Review while it is open.
- A Pause button no longer keeps saying it is pausing after the card was resumed from another window.
- Two pages say how this works now: the status sign's and the board reading's.

## For the reviewer

- A company has nothing to do.
- In the demo I moved card #49 to Backlog, let Bolt start #48 twice (real Claude, paused each time) and left it Held. Bolt is switched off again.
- Lint, format, types and the small checks pass. I ran the test files near the change, not the whole suite.
