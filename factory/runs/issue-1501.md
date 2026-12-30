# A double click on Take back takes back one ticket

A second click at the same spot, within half a second, no longer hits whatever moved up under the pointer. Nothing shows for the ignored click.

![Three "With Bolt" tickets before](issue-1501-before.png)

![After three quick clicks on the first Take back: only that one was taken back](issue-1501-after.png)

- [x] Seen in the running app before the fix: two clicks 150 ms apart took back two tickets (200, 200)
- [x] After the fix, three quick clicks take back one ticket; a click after a pause takes the next
- [x] Double-clicking Take back on the **only** "With Bolt" ticket no longer hands it straight back to Bolt
    Found while building: before this, the second click pressed **Fix**, which had moved under the pointer, and the ticket went back to Bolt.
- [x] Take back and Put back under "Passed on and finished" act on one ticket (automatic test)
- [x] A quick press on another ticket at another spot, and presses from the keyboard, work as before (automatic test)
- [ ] Take back inside an opened ticket: uses the same protection, not tried by hand

## Different from the plan

- **The Fix, Build and Explore buttons on a ticket's row are protected too**, because of the case above.
- **A third quick click** is also ignored. As the plan worded it, it would have gone through.
- **Explore did not have the fault** when tried in the app: Sprocket's window dims the page before the next row can move up.

## How it was tried

In the demo project, with made-up tickets written into its records. The chat requests were blocked while trying Explore, so no AI was used.
