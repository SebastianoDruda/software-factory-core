# #1303 While building, only what is near the change is checked

**What is different**

- `software-factory verify --near` runs format, lint and types first. While one of them fails, no test starts, and it says so.
- The texts Bolt reads say the same: the Build guide, the rules file every project gets, Kobble's own `AGENTS.md` and conventions, the two web starters' READMEs, the shared product rules, and the guide for adding an extension.
- An upgrade adds two lines to a project's `factory/AGENTS.md`. A team's own "run everything before you finish" sentence is named under "Needs you", with its file and line, and the `upgrade-factory` skill rewrites it.
- The near check and `npm run test:file` leave out tests in a folder installed on its own, such as a web starter, and name them.
- One thing beyond the plan: it proposed only a step in the skill's text. There is also a small one-time upgrade step (0.16.16), because an automatic upgrade may never run the skill.

**Full test runs in this build:** 0, as Bolt reported it.

**What I tried**

- [x] A lint fault near the change is reported without any test having run

  I planted an unused constant and ran this copy's own command. Lint failed, no test started, and it ended with "No test ran: fix these first". A badly formatted line did the same. Without a fault: 102 tests, all green.

- [x] A project with "run `npm run verify` before you finish" has it corrected after an upgrade

  On a copy of the example company, with that sentence planted and the old rules file. The upgrade step added the two lines, named line 3 of `AGENTS.md`, and added nothing twice on a second run. A fresh agent following the skill then turned the line into:

  > While you build, run lint, format and types first, then only the tests near your change (`npx software-factory verify --near`); one test file with the project's own command. All tests run before the merge, by the factory.

  The sentence after it stayed as it was. I ran the upgrade step on its own, not the whole `software-factory upgrade` command, which installs a release.

- [x] No text that Bolt reads while building tells it to run all tests

  I searched the skills, templates, starters, product notes, conventions and the builder's own prompts. With a reason, all tests can still be run.

- [x] The hooks and the merge still run everything they ran before

  The git hooks, `verify` and `verify:all` are not touched by this card.

**Fixed while trying:** when the only test named was one that is left out, `test:file` went on to ask you to name a test file. It now only says the file was left out.

**Good to know**

- In this repository, `npx software-factory` runs the released 0.16.15. Kobble's own builds get the new order only once Kobble upgrades to 0.16.16. The installed skills (`.claude/skills`, `.agents/skills`) keep the old wording until then.
- The line's own Quick check still runs its checks its own way. This card changed the command Bolt runs.
- No screen changed, so there are no pictures.
