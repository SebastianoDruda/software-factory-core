# A second demo start no longer waits for deleting, and says what it is doing

Most of this was already fixed by #1192. I could not make the 14 minutes happen here. This card closes the two gaps Doodle found:

- **`npm run acme` and live prototypes** now move the earlier demo and its home aside instead of deleting them first. This also works for copies with older code.
- **Both start scripts say each step** as it begins: installing packages, making the demo project (and the second one), filling the board, building the page, starting the server. The page build also says when it is done or has failed.

Nothing changes for companies.

## Times on this computer (Linux)

Leftovers were six or more copies of the installed packages, about 2 GB or more, put into the old demo's folders.

| Start | Answered after |
| --- | --- |
| Demo server, first start | 8.9 s |
| Demo server, second start, today's main before this card | 5.3 s |
| Demo server, second start, code from before #1192 | 10.3 s |
| Demo server, second start, with this card | 5.7 s |
| Prototype start, first | 4.7 s |
| Prototype start, second, with this card | 4.5 s |

## Tried

- [x] A second start answers about as fast as the first, with large leftovers
      Both start scripts, run for real from a throwaway copy of the code. The old folders were gone a few seconds after the answer.
- [x] An older copy starts a second time without deleting first
      Tested with a file in the old folders that cannot be deleted: the start still answers and the log names the folder.
- [x] Each step is said, and the demo's address is still read
      Seen in the real runs and in my copy's server log. Covered by tests.
- [~] The 14 minutes from the report
      Not seen here: even the code from before #1192 took only 10 s. The report has a lower number than #1192's pull request (#1347), so I infer it was filed before that fix was merged and that copy still had the old code.

## Worth knowing

- Why deleting once took more than 15 minutes is still unknown. It may still be slow on that computer, but no demo start waits for it now.
- Removing a finished card's folders still deletes inside the running Kobble. I saw no sign that it gets stuck.
- The product's settings files (`packages/server/.env`, `packages/dashboard/.env`) have no example in the repository. Nothing here needed them.
