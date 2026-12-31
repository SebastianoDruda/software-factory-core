# A step now ends with nothing left working on the card, and only checked code is delivered

**The fault nobody had seen yet was found before the fix:** a file changed while a card's tests ran was committed and merged without being tested.

**What is different**

- When a step ends, what still works on the card is stopped, and History says what it was. You find it under **How it builds → History** (or **Step times** on the card's Activity tab), not in the Activity list itself.
- No agent session starts on a step that has ended. Resume and Retry begin it again.
- Code that changes while the checks run is not pushed until they have run on it. A branch that moved since its checks is not merged.
- **A change you might notice:** when Mimic ends without writing what it tried, the step no longer passes. It is tried again, and then the card waits in Building.
- A check that rewrites a committed file every time now runs once more. One that never stops rewriting stops the card and names the files.

![History of a card after Kobble restarted in the middle of its build: the old session was stopped and named](issue-1568-restart.png)

The first line under "Take the card" in this picture comes from my real restart. I recorded that run before correcting the wording, so I rewrote its stored record into the form the new code writes.

**Tried** in the demo, with real Claude sessions and a made-up board and code host

- [x] A step ends with a program still running: it is stopped and History names it

  I gave Bolt a small card that asks for a program to be left running. Bolt and Mimic each left one, both were gone afterwards, and both steps say so. Steps with nothing left say nothing.
- [x] Kobble restarts in the middle of a build: the old session is stopped before the card goes on

  The old `claude` session had outlived the restart. The new Kobble stopped it, and the card then reached Review.
- [x] A file changed while the tests run: they run again on the changed code before it is merged
- [x] A branch that moved after its checks is not merged

  Automated test only.
- [x] No agent session starts on an ended step

  Automated test only.
- [x] Mimic writes no page: the card does not count as tried

  Automated test only.
- [x] The new History lines in German and Italian

  Looked at both. The "last seen doing" text itself stays in English, as activity lines are.
- [~] Merging only the checked commit on real GitHub

  Not tried for real: connecting the demo to the trial GitHub project answered "Not Found", so please check how `KOBBLE_TRY_GITHUB` is set up. Merging a group of cards already uses the same GitHub option.
- [ ] A real Codex session still working when its step ends

  Only Claude was tried. Build a small card with Codex that leaves a program running, then look at History.

**Two faults I found and fixed**

- History gave Kobble's own cleanup message ("Stopped 5 programs…") as what the agent was last doing.
- After a restart, the old session's programs appeared as if the new run's "Take the card" step had run them. They now have their own sentence, "Left running from before Kobble restarted".

**Differs from the plan**

- After a restart, History names the programs that were stopped, but not which agent or step had run them, or how far it got.
- On macOS a session's mark cannot be read for the system's own programs, such as a shell. So Kobble also stops what still works in the card's folder. Products the factory started keep running.
- On Windows neither works: there only what Kobble started itself is stopped.
- Cards tested together and **Run the checks** do not write the History line.

**For an add-on of your own that connects a code host:** `merge` now gets the checked commit and must refuse when the branch has moved.

**Made in the demo project:** cards #921 and #927 (small README changes) and #926 (slow tests, now merged). Bolt is switched off again.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%2Fflow%3Fcard%3D927%26show%3Dhistory%22%2C%22setUp%22%3A%22%22%7D -->
