# A second demo start no longer waits for deleting, and says what it is doing

Most of this was already fixed by #1192. This card closes two gaps that were left:

- **`npm run acme` and live prototypes** now move the earlier demo and its home aside, and delete them after the server has started. This also works for copies with older code.
- **Both start commands say each step** as it begins.

Nothing changes for companies.

This is what you now see when the demo server starts:

```
Making the demo project (Acme).
Making the second demo project (Portal).
Filling the demo's board.
Building the page, while the server starts.
Starting the server.
```

## Times on this computer (Linux)

I ran both start commands from a throwaway copy of the code, with 4.5 GB or more of installed packages left in the old folders.

| Start | First | Second, with large leftovers |
| --- | --- | --- |
| Prototype start (`npm run acme`) | 3.2 s | 4.4 s |
| Demo server | 4.2 s | 4.9 s |
| Prototype start on a copy from before #1192 | 3.8 s | 4.2 s |

The old folders were deleted within a few seconds after the demo answered.

## Tried

- [x] A second start answers about as fast as the first

  Works with the prototype start and the demo server.

- [x] A copy with older code starts a second time without waiting for deleting

  Works: tried with a real older version of the code.

- [x] A start that was interrupted can simply be started again

  Stopped while making the demo, and again while old folders were still being deleted. The next start answered in 3 to 5 s and removed what was left.

- [x] Each step is said, and the demo's address is still read

  Seen in the real runs. The four tests of the prototype start pass.

- [~] The 14 minutes from the report

  Not seen here, and the cause is not proven. It was most likely a copy that still had the code from before #1192. No demo start waits for deleting now, except in the case below.

## Worth knowing

- If an old folder cannot be renamed (for example on Windows, with a program still in it), it is still deleted first. The log then says so. I did not try this on Windows.
- A step line says what began, not how long it has taken. A slow start shows as the last line said.
- Removing a finished card's folders still deletes inside the running Kobble. No report says it gets stuck.
- The demo server's made-up board stood in for a real one.
- The settings files (`packages/server/.env`, `packages/dashboard/.env`) have no example in the repository. Nothing here needed them; the team could add one.
