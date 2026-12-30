## A busy computer now names the folder that holds a port

On a very busy computer, starting a part whose port another folder held often said only "used by another program". It now names the folder.

**Made to happen first, in the running product.** In the demo project, Till held a port that the Orders service needs, and pinned Kobble's server to one processor core shared with 24 busy loops. Before the fix, the first try showed "Address 43171 is used by another program" after 18 seconds. (I have no good picture of that one.)

With the fix, same steps: 5 tries out of 5 named the folder.

![After: the Orders service says the port is used by a program from another folder](issue-1537-after.png)

**Cause, now proven:** every failing lookup was `lsof` running out of its 2 seconds (`ETIMEDOUT`).

**The fix**
- On Linux the answer is read from the system's own files (`/proc`), with no other program and no time limit. The server already did this to recognise your browser; both now use one piece.
- On a Mac, `lsof` stays and gets 10 seconds, without holding up the rest of Kobble. Noticing a part started by hand keeps 2 seconds there.

**Checked**
- [x] The port test, 20 runs on one core shared with 24 busy loops: 20 passed (before: 1 of 4 passed)
- [x] A new test with an `lsof` that never answers: fails on the old code with the card's message, passes now
- [x] The existing port test expects exactly what it did before
- [x] Launcher, prototype address and near checks pass
- [~] Mac: its path was run on Linux with a stand-in `lsof` that takes 2.5 seconds
  No Mac was at hand, so nothing was checked on a real one.

**Noticed beside this:** once, on the old code under heavy load, a held port seemed to read as free and the part started anyway. It has its own card.

**Stand-ins:** the demo project's made-up board. I changed three products' descriptions in the throwaway demo project to set the case up.

No list of journeys changed. Nothing for a company to do.
