# Lessons on tests that fail by chance

[Knowledge base](../../index.md) · [Lessons](../index.md) · [Testing](index.md)

**Type:** Reference · Answers: how is a test written so that it also passes on a busy computer?

- **Wait until it happened, never for a time.** `await sleep(300)` and then a
  check fails when another program, the disk or the network takes longer. Use
  `until` (`packages/server/test/waiting.ts`): it looks again and again for up
  to 90 seconds.
- **A short timer is safe only within one program.** Node fires its timers in
  order, also after a stall. Anything another program does is not in that order.
- **A started program needs no wait.** Node's `spawn` returns once the program
  runs under its own name, in its own folder.
- **Never check how long something took by the clock.** Measure the test's own
  processor time (`process.cpuUsage()`), or take the quickest of many readings.
- **Give a limit under test room.** A limit of milliseconds is hit by chance;
  only a test of the limit itself has a short one.
- **A program the test writes is slow the first time on a Mac:** macOS checks it
  first. Run it once before it has a time limit.
- **Look for them on a busy computer:** run the file several times while every
  core has other work. A quiet computer hides them.
