# A step now ends with nothing left working on the card, and only checked code is delivered

**Seen before the fix, in the running demo:** I pressed **Merge**, and changed a file of the card while its tests ran. Kobble committed it and merged it without testing it: main got code whose own test expected 2 and got 99. Nobody had seen the problem before. I could not show which way the original session got away.

**What is different**

- When a step ends, what still works on the card is stopped, and History says what it was.
- No agent session starts on a step that has ended. Resume and Retry begin it again.
- Code that changes while the checks run is not pushed until they have run on it. A card's branch that moved since its checks is not merged.
- **A change you might notice:** when Mimic ends without writing what it tried, the step no longer passes. It is tried again, and then the card waits in Building. Before, the card went to Review.
- A check that rewrites a committed file every time it runs now runs once more. One that never stops rewriting stops the card and names the files.

![History of a merge job: the tests ran twice, and a program left working on the card was stopped](issue-1568-history.png)

**Tried** (the demo's GitHub and agents are stand-ins; no real AI ran)

- [x] A file changed while the tests ran: they ran a second time on the changed code.
  In that try the changed code was still merged, because of an older fault: main was already failing a test (from my first try), and the card's own red test was wrongly put down to main. That is card #1583.
- [x] A program left working in the card's copy was stopped, and History says so.
- [x] A card's branch that moved after its checks is not merged (automated test).
- [x] No agent session starts on an ended step; a step with nothing left says nothing more (automated tests).
- [x] Mimic writing no page: the card does not count as tried or merge (automated test).
- [~] After a cut-off, Kobble waits for old sessions to be gone before it starts a job. The waiting itself is tested; a restart in the middle of a job was not tried.
- [~] The History line in German and Italian: written, not looked at.
- [ ] A real Claude or Codex session still working when its step ends.
- [ ] Merging on real GitHub.
- [ ] All tests together. I ran the ones near the change; the full run is at Merge.

**Differs from the plan**

- On macOS the mark on a session's programs cannot be read for the system's own programs, such as a shell or `sleep`. So Kobble also stops what still works in the card's folder. Products the factory started keep running.
- On Windows neither works: there only what Kobble started itself is stopped.
- Cards tested together and **Run the checks** do not write the History line.

**For an add-on of your own that connects a code host:** `merge` now gets the checked commit and must refuse when the branch has moved.
