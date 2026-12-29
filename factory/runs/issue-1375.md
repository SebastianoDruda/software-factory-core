## Stop on Signals now ends try-outs started by hand

**What is different**
- **Stop** on the line on top now ends everything being tried out and takes waiting bugs out of the line, however they were started. Each bug shows what it showed before.
- A bug that waits for Bolt is let go at once, also with **Stop trying it out** on the bug.
- Switching **Sort and plan** off, and the AI's usage limit, still end only what Signals started itself.
- Also fixed, found on the way: switching off could end a try-out started by hand, if Signals had tried that bug before.

The cause was the one in Doodle's plan. The two docs pages about Sieve now say this.

**Checked**
- [x] One bug tried out by hand, one waiting: Stop ends both and the second never starts (test, failed before the fix)
- [x] Bugs waiting for Bolt are free at once, and asked again are tried once (test, failed before the fix)
- [x] Switching off leaves a try-out started by hand running (test, failed before the fix)
- [x] Stop still ends a try-out Signals started itself (test)
- [x] Lint, types and the tests near the change
- [ ] The card's steps on the running page
  The copy's server did not start: its port was in use by another copy. The tests use a pretend AI, so how quickly a real try-out ends after Stop is not seen. One that is still opening its copy of the product may take a moment.
