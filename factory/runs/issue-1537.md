## A busy computer now names the folder that holds a port

On a very busy computer, starting a part whose port another folder held could say only "used by another program". It now names the folder, and on Linux it says so much sooner.

![The Orders service says the port is used by a program from another folder](issue-1537-after.png)

**What I tried, in the running product** (demo project): Till held a port the Orders service needs, and Kobble's server shared one processor core with 24 busy loops.

- With the fix, 8 starts out of 8 named the folder, each in about half a second.
- On the old launcher, the same took 6 to 10 seconds.

**Making the old message happen:** I did **not** see "used by another program" myself on the old launcher, in the starts I measured with 24, 34 and 48 busy loops. Build reports seeing it on their first try in the running product, and that the failing lookups ran out of `lsof`'s 2 seconds. On the old code, the new test (an `lsof` that never answers) does fail with exactly the card's message.

- [x] On a busy computer the message names the folder that holds the port (Linux)

  Seen 8 of 8 times under load, and also with no load for a part's own address.

- [x] A part started by hand is still noticed

  A program run in the Orders folder showed "Running, started outside the factory", and went back to Start when it ended. One run from another folder on the same address showed the "another folder" message.

- [x] The port tests pass, and the new one fails on the old code

  Launcher start-problem and listener tests, 6 of 6; the server's browser-recognition tests, 14 of 14 (it now shares the piece that reads who holds a port). The 20 busy test runs are Build's; I didn't repeat them.

- [~] On a Mac the message names the folder too
  <!-- software-factory:needs mac -->

  No Mac here. Only the test with a stand-in slow `lsof` passed, on Linux. A Mac still asks `lsof`, now for up to 10 seconds.

**Still there, not part of this card (#1557):** with 48 or 64 busy loops on the old launcher, a held port sometimes read as free and the Orders service went on to "Installing packages". That check is unchanged here.

**Stand-ins:** the demo project's made-up board. I changed two products' descriptions in the throwaway demo project to set the case up, and put them back.

Nothing for a company to do.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsystem%22%2C%22setUp%22%3A%22%22%7D -->
