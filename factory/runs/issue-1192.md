# A second start of Kobble's server no longer waits for the old demo

The start now renames the old demo's folders (`…-old-<time>`), starts the server, and deletes them in a separate process. The log says if that takes more than a minute or fails, naming the folder. The Portal demo and the prototype start work the same way. Nothing changes for companies.

I started the server from a throwaway copy of the code, with the stand-in board. Before each "large leftovers" start I put six copies of the installed packages (about 1.1 GB and 50,000 files each) into the old demo's folders.

| Second start with large leftovers | Server answered after |
| --- | --- |
| Before the fix (main) | 89.5 s |
| With the fix | 12.6 s |

A second start with little left over answered in 6.9 s. This is on a Mac: the old wait did finish here, unlike the one reported from Linux.

## Tried

- [x] A second start no longer waits for the old demo
      The old folders were gone about 11 s after the server answered, and the built page answered too.
- [x] Stopped while still deleting, the next start picks up what was left
      I stopped it with five old folders left. The next start answered in 9.3 s and they were gone at 15.8 s.
- [x] A folder that cannot be deleted is named in the log
      `Could not delete the old demo folder copy-demo-server-old-1 (EACCES). The next start tries again.` The server still answered, after 4.8 s.
- [x] The new demo is ready even if deleting never finishes, and slow or failed deleting writes its line (tests)
      I ran them with the prototype start's and the made-up board's tests: 14 passed.
- [~] A deletion that takes more than a minute says so
      Seen only in the test. No real deletion in my runs took that long.
- [~] The Portal demo and the prototype start work the same way
      The server start cleared the Portal demo's old folders. The prototype start I saw only in its test, with a stand-in server.
- [ ] Linux
      Not tried, no Linux computer was available. The cause of the 15-minute deletion is still unknown.

## Worth knowing

- On Linux, the background deleting may still take very long or stay stuck. The start no longer waits for it, and the log says so after a minute.
- Nothing stops programs that might still be writing into old folders from the first start. If they do, deleting fails and the next start tries again.
- Removing a finished card's folders still deletes inside the running Kobble. I saw no sign that it gets stuck.
