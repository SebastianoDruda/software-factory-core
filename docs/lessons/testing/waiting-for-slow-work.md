# Lessons on waiting for slow work

[Knowledge base](../../index.md) · [Lessons](../index.md)

**Type:** Reference · Answers: how does an agent wait for slow work without losing time?

- **A guessed wait is mostly lost time.** Waits for words that could no longer
  come, and fixed pauses, took hours in a week of sessions. The factory's
  `wait_for` now ends once the page and the apps' lines have been still for 90
  seconds. Tried with Doodle: while answering, the page was still for 14
  seconds at most. A page or log that changes on its own in another
  way than a clock or a time passed (a poll that writes a line each time)
  waits the full time ([card 1302](../../../factory/runs/issue-1302.md)).
- **A waiting round that ends with nothing looks like a failure.** Agents wait
  for slow work with `browser_wait_for` in
  rounds of 30 seconds, and a round
  that times out shows on the card and its Live tab as "A tool failed: …
  TimeoutError". It means not yet: do not chase it as a broken tool
  ([card 775](../../../factory/runs/issue-775-waiting-without-sleep.md)).
