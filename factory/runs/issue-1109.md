## A project that already deploys can connect that to Ship with one answer

**What is different**

- Before the first version, Shipping is an empty page with **Start**, and **Go to the first version** under it.
- After a press, Parcel reads the project for a way to deploy and asks **Yes** or **No** under the next version. It only reads.
- **Yes** makes a card in To do that connects the script to `release.after`. **No** leaves everything as it is.
- If there is nothing, one line says so, with **Copy a starting text**.
- A project with `release.after`, or a workflow for a release or a pushed tag, is never asked.
- Shipping itself (number, notes, GitHub release, Run again) works as before. No company has to do anything.

Before:

![Shipping before this change](issue-1109-before.png)

The empty page, the looking and the question:

![The empty page with Start](issue-1109-empty.png)
![Parcel is looking](issue-1109-looking.png)
![Parcel asks about the script it found](issue-1109-question.png)

After Yes, after No, and when nothing is there:

![The line that names the card](issue-1109-yes.png)
![Connect a script under What happens when you ship](issue-1109-connect-button.png)
![Nothing found, with a text to copy](issue-1109-nothing.png)

German and Italian on a phone:

![The question in German](issue-1109-question-de-phone.png)
![Could not look, in Italian](issue-1109-failed.png)

**Checked**

- [x] With the real AI, three made-up projects, three runs each
  It asked in 3 of 3 runs for the real deploy script, and in 0 of 6 for the look-alike script and the project with none.
- [x] A trial deploy script, built from the Yes card by the real AI
  With the place switched off it said it failed. Run again with the place on said done.
  The place was a stand-in `ssh`, so nothing real was released. I ran the step that Ship runs after a release, at a local tag, not the Ship button. The card was built by a single AI run, not the factory's build line.
- [x] Build, lint, types, format, unused code, copy-paste, borders and docs checks
- [x] The 106 tests that touch this change
- [x] The one test that failed in the whole run, fixed
  It was Doodle's notes, not Shipping: with this computer's fallback font, a tag covered the line above a chip by a hair. The tag may now also sit beside the part, level with its bottom or top. The 57 drawing and sketch tests pass.
- [ ] The whole test run again, after that fix
  Kobble runs it next.
- [ ] Pressing Ship on real GitHub with the connected script

**Worth knowing**

- **Connect a script** sits under **What happens when you ship**, as planned, so it only shows while there is something to ship.
- The answer is in the shared memory (`factory/memory/taste/ship-and-deploy.md`), so another computer does not ask again. What a look found stays on this computer.
- **Nothing found** and **Could not look** go away after the next release.
- The server's blueprint had no **What must always work** list. I drafted five journeys from the product; please check them.
- One new library on the server, `yaml`, to read GitHub's workflow files.
- In the demo project I pressed Yes once, which made its card #921.
