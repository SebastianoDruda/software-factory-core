# A second start of Kobble's server no longer waits for the old demo

The start now renames the old demo's folders (`…-old-<time>`), starts the server, and deletes them in a separate process. The log says if that takes more than a minute or fails, naming the folder. Stopping the server stops the deleting, and the next start carries on. The Portal demo and the prototype start work the same way. Nothing changes for companies.

## What I saw before the fix

On this Mac the deletion finished, so there was no hang. With one 1.1 GB card copy left (about 50,000 files), making the demo again took 4.0 s instead of 1.6 s, and printed nothing about deleting. The wait grows with what was left there.

## Tried

- [x] A second start with three large card copies left (made by copying installed packages, not by a real builder) answered in 14.6 s; the first start answered in 32 s
      The old folders were gone about 16 s after the second start. These times include building the page, so they vary from run to run. Run on a throwaway copy of the code, with the stand-in board.
- [x] Stopped while still deleting, the next start picked up what was left and removed it
- [x] Making the demo twice moves all three old folders aside and the new demo is ready with nothing deleted yet (test)
- [x] A deletion that fails or is slow writes its line, and holds up no other folder (test)
- [x] The prototype start deletes an earlier demo's folder (test, with a stand-in server)
      A real prototype start would not come up in my throwaway copy, with or without this change.
- [x] The copy's server restarted and its page answers
- [ ] Linux: not tried, no Linux computer was available
      The cause of the 15-minute deletion is still unknown.

## What I'm unsure about

- On Linux, the deletion in the background may still take very long or stay stuck. The start no longer waits for it, and the log will say so after a minute.
- I did not look for programs from the first start still writing into the old folders, so nothing stops them.
- If a folder cannot be renamed (likely only on Windows, with a program still in it), it is deleted first, as before, and the log says so.
- Removing a finished card's folders still deletes inside the running Kobble. I saw no sign that it gets stuck, so I made no separate ticket.
