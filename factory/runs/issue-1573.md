# #1573 Kobble goes on answering while it checks a part's port

**What is different:** on a Mac, Kobble no longer stands still while it asks which program is on a port. It asks that every few seconds, at each start, when a prototype starts or is removed, and when Doodle sets a prototype's address.

- [x] Kobble keeps answering while it checks ports

  Ten parts and a port lookup made 0.3 seconds slower on purpose, once with the old code and once with the new. The same computer, busy with other work.

  | Longest standstill | Before | After |
  | --- | --- | --- |
  | Watching ten stopped parts | 519 ms | 29 ms |
  | The whole run | 786 ms | 29 ms |

  Bolt also saw it before the fix in the running server, with nothing made slow: 40 answers slower than 60 ms in 30 seconds, and none after. That is Bolt's measurement, I did not repeat it.

- [x] Kobble still notices a part that was started or stopped outside it

  Real little servers, Kobble's real part watcher, run from a script and not on the page. A part started outside showed as running and a stopped one as stopped, each within about 6 seconds. Start pressed twice on an already running part left one running part. While the computer was very busy, one update took longer than 9 seconds.

- [x] A port held by another folder's program is still named

  On the System page I pressed Start all twice. The demo's Orders service said port 3000 is used by a program from another folder (a real program of yours, left alone), and the Shop said it waits for Orders.

- [x] A prototype starts and shows, and dropping its exploration ends it and removes its copy

  Done on the demo's basket exploration. After Drop, neither prototype address answered and the copies were gone.

- [x] Doodle can set a prototype's address, and a wrong address is still refused

  With the real Claude. Kobble's own address was refused because it is not served from the prototype's copy. The prototype's real address was accepted.

  ![Doodle quotes the refusal for the wrong address and the new address for the right one](issue-1573-address.png)

- [x] A part started while the regular look was still waiting stays running

  Covered by a new test, which passed here with the other port, leftover-program and address tests.

- [ ] The same on Linux
  <!-- software-factory:needs linux -->

  Not tried: only a Mac here. Linux checks a single port another way, which did not change. Only its search for what runs in a prototype's folder now waits without standing still.

## Good to know

- Parts are still checked one after another. If the port lookup hangs, the lights update later, and nothing else waits.
- In the demo I sent Doodle two messages on the basket exploration, had it make one new prototype card, then dropped that exploration.
