# #1573 Kobble goes on answering while it checks a part's port

**What is different:** on a Mac, Kobble no longer stands still while it asks `lsof` who is on a port. That happens every few seconds, at each start, when a prototype starts or is removed, and when Doodle sets a prototype's address.

## Seen before the fix

It happened in this copy's running server, with nothing made slow on purpose. I asked it one small thing every 20 ms for 30 seconds and logged each `lsof` call with a temporary line, taken out again afterwards.

| Same 30 seconds, same 60 `lsof` calls | Before | After |
| --- | --- | --- |
| Answers slower than 60 ms | 40, all during an `lsof` call | 0 |
| Slowest answer | 793 ms | 44 ms |
| 99 of 100 answers within | 247 ms | 15 ms |

## What works

- [x] Kobble keeps answering while the check runs
      Measured above, on the running server.
- [x] A port held by another folder's program is still named
      Pressing Start on the demo's Orders service said its port 3000 is used by a program from another folder. That program really was running on this computer; I left it alone.
- [x] A slow `lsof` holds nothing up, for single ports and for "what runs in this folder"
      Test with a slow stand-in `lsof`.
- [x] A part started while the regular look was waiting stays running
      New test. Without the new check it fails: the part shows as stopped.
- [x] Leftover programs are ended, and prototype addresses accepted or refused as before
      The existing tests, now waiting for the answer. Lint, types and the near tests pass.
- [~] Starting a part that ends up running, on the page
      Not tried on the page: the demo's Orders service could not start (port 3000 is taken). Tests cover it.
- [ ] Doodle setting a prototype's address, with the real AI
      Not tried: tests cover the address and the tool's answer.

## What differs from the plan

- Setting an address now waits its turn behind a start or stop of the same prototype. Without that, a stop during the check could be overwritten with "running".
- Parts are still checked one after another, as planned. With a hanging `lsof`, lights update later (up to 10 seconds per call), and nothing else waits.
- Linux reads single ports from `/proc` as before. Its "what runs in this folder" question no longer blocks either. I did not try on Linux.
