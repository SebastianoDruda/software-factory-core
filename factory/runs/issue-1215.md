# The feature check gets its own test data

Before, the check could leave something untried because it had no starting state to try it in. Now each check of Kobble gets a test project of its own beside the card's copy, sets it up, and it is removed afterwards. Nothing changes on screen.

**What I started from:** this copy's demo project, with a made-up board as a stand-in for GitHub. The permission trials also used the real `claude`.

- [x] The check can make the test data it needs in its test project

  A real Claude session made a card in this copy's demo with the new tool and listed it. When it asked to use a file from outside the copy, it was refused.

- [x] The test project is removed after the check

  Seen in a test with a small made-up product, not in a whole real check.

- [~] A whole feature check starts from its test data and says so on the card's page

  The check is told where its test project is, how to set it up and to write one line about what it started from. I did not run a whole check with these new instructions, so I have not seen that line written.

- [~] When no GitHub project for trying is set up, the card says where to set it up and waits for you if the change needs it

  This is an instruction to the check, covered by a test. On this computer the project is set up now, so I did not see the missing case in a real check.

## What turned out differently from the plan

- **The refused commands.** I took them to be the ones behind #1297 (a second folder for a demo) and #1002 (a trial script refused as "undermining oversight"). Neither report keeps the exact command.
- **Allowing them.** A permission rule cannot do it: Claude Code does not check a command that runs in another folder, and refused it with or without a rule for it. So the check now has a tool that runs only the setup commands the product names, only in the test project.
- **Scripts (#1002).** The factory's permission instructions now also cover setting up test data in those folders. I could not reproduce that refusal, so it may still happen.
- **No new words to translate.** The line on the card's page is written by the check itself.
- **The time limit is unchanged,** as decided.

## For other companies

A product can name a test project in `product.json` (`testProject`, optional). Nobody has to change anything.

## Not tried

- Codex running the new tool.
- A command on real GitHub: this card does not change merging.
