# #1303 While building, only what is near the change is checked

**What is different**

- `software-factory verify --near` now runs format, lint and types first. While one of them fails, no test starts, and it says so.
- The texts Bolt reads say the same: the Build guide, the rules file every project gets, Kobble's own `AGENTS.md` and conventions, the two web starters' READMEs, the shared product rules, and the guide for adding an extension.
- An upgrade adds two lines to a project's `factory/AGENTS.md`. A team's own "run everything before you finish" sentence is named under "Needs you", with its file and line. The `upgrade-factory` skill then rewrites it.
- The near check no longer picks tests in a folder installed on its own, such as a web starter. It names them as left out. They made the check red before (card #1306, fixed here). `npm run test:file` leaves them out too, because the factory building this card still picks them with its released version.
- One thing beyond the plan: it proposed only a step in the skill's text. I also added a small one-time upgrade step (0.16.16), because an automatic upgrade may never run the skill.

**Full test runs in this build: 0.**

- [x] No text that Bolt reads while building tells it to run all tests
  Searched the skills, templates, starters, product notes and conventions. With a reason, all tests can still be run (`verify --long`).
- [x] A lint fault near the change is reported without any test having run
  Tried with this copy's command and a planted unused constant: it ended with "No test ran". A test covers it too.
- [x] A project with "run `npm run verify` before you finish" has it corrected after an upgrade
  Tried on a copy of the example company: the upgrade named line 5, and a fresh agent following the skill rewrote only that sentence.
- [x] The hooks and the merge still run everything they ran before
  `verify`, `verify:all` and the git hooks are unchanged.

`verify --near` on this branch is green: 102 tests, with types, lint, format and the small checks. These three starter tests were not run here, and the full run never ran them either.

**Still open**

- The skills installed in this repository (`.claude/skills`, `.agents/skills`) keep the old wording until Kobble upgrades itself to 0.16.16.
- The build line's own Quick check still runs its checks in its own way; this card changed the command Bolt runs.
