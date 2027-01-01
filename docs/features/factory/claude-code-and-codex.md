# The same on Claude Code and on Codex

[Knowledge base](../../index.md) · [Features](../index.md) · [Factory](index.md)

**Type:** Reference · Answers: what can an agent do, and what is held back from it, on each of the two programs?

Choosing Claude Code or Codex for a kobold changes how it thinks, not what it
can do. What Claude Code gives is what counts, and one list makes both
programs' settings (`packages/core/src/agents/rights.ts`).

## What each agent has

| Agent                                                                                       | Tools                                 | Writes                             |
| ------------------------------------------------------------------------------------------- | ------------------------------------- | ---------------------------------- |
| Sprocket                                                                                    | reads, a shell for looking            | the shared memory and design pages |
| Doodle, the Expert                                                                          | reads, the web, a shell, its own copy | its copy, its branches             |
| Bolt (also for Try it and fixes)                                                            | everything                            | its copy                           |
| Sieve sorting, trying out, private notes                                                    | reads, no shell                       | the shared memory                  |
| Parcel: how a project deploys                                                               | reads, no shell                       | nothing                            |
| Mimic as a persona                                                                          | the browser only                      | nothing                            |
| Looking back, matching posts, the version, a plan's check, the hand-off's text, house rules | none                                  | nothing                            |

The Expert has Doodle's access in a copy of its own
(`<project>-prototypes/<exploration>-expert`), made only when it needs one.

## How each program holds it

| What                                        | Claude Code                             | Codex                                                              |
| ------------------------------------------- | --------------------------------------- | ------------------------------------------------------------------ |
| Only the tools given                        | `--tools`                               | its shell, picture viewer, web search and helpers switched off     |
| Reading without a shell                     | its Read, Grep and Glob tools           | a shell that sees only the project, without `.env`, and no network |
| Internet and web search                     | its shell (judged) and web tools        | network in its sandbox, live web search                            |
| Refused commands (`gh`, `git push`, a rule) | permission rules and a hook             | a hook before each command, with the same rules                    |
| `.env` files and test keys                  | rules; in Doodle's shell, not there     | its sandbox: not there                                             |
| Kobble's tokens and connected keys          | rules; in Doodle's shell, not there     | its sandbox: not there                                             |
| Sign-ins for GitHub and SSH                 | in Doodle's shell, not there            | its sandbox: not there, for every agent                            |
| Writing only where given                    | a hook; in Doodle's shell, the computer | its sandbox                                                        |
| The note after writing in the memory        | a hook                                  | words put into the turn                                            |
| What was refused                            | the result's list                       | the hook's refusals                                                |
| What it does now                            | the file or command                     | the same words                                                     |

Codex's sandbox holds also inside a script. On Claude Code only Doodle's and
the Expert's own shell does (Linux with `bubblewrap`); elsewhere its rules
read the command's words and auto mode judges the rest, so a script can read
what a rule names and push.

Kobble's tokens and connected keys are `owner-token`, `app-token` and every
`.env` file in `factory/settings/`, of the project and of every other project
this Kobble serves. No agent reads them, and one that only reads does not run
`software-factory owner-token` or `app-token` either. A throwaway demo or
trial project that is not on the projects' list keeps its own readable, so
Bolt can try Kobble with it.

On Claude Code, outside a shell of its own, these rules and those for `.env`
files catch a command only when it names the file: `grep -r` over the folder
or `cat factory/settings/*` still prints it.

## What is different

- **Bolt's commands cannot start rootless containers on Codex** (Linux,
  Podman): the sandbox allows no new permissions. The choosing page says so.
  Docker's daemon and test databases work.
- A Codex Bolt cannot sign in to GitHub itself, so `software-factory card
list`, `show` and `new` run through Kobble (`server/src/cards/door.ts`).
- A commit in a copy prints that it cannot lock `packed-refs`; it is made.
- On Windows Bolt's Codex has no sandbox, as before; the hook still refuses.

## A Codex that cannot be started

A conversation then fails at once, with words that say whether Codex is not on
this computer, is there but does not start, or its folder is gone
(`codex-app-server.ts`). One that stops reading what it is sent is stopped, and
what was asked of it fails.

One that ends before it answers at all (a broken install) is told as not
running, with what to do and what it printed, or its exit code.

## A Codex that ends in the middle of an answer

The conversation fails at once: "Codex stopped in the middle of its answer",
with the exit code or the signal that ended it, under the last message, with
**Try again**. What it printed goes into Kobble's log, not into the chat, and
Kobble does not ask again by itself: Codex may already have changed something.
An answer it had finished stays. Stopped by a person, or by Kobble closing, it
is a stop, not a failure. Claude Code fails in the same way (`warm.ts`).

## A Codex that knows other settings

Codex ignores a setting it does not know. So each shape of settings is first
tried strictly, in an empty Codex home. A limit Codex says it leaves out, or a
hook it does not list, stops the run with words that say to update Codex.

When the strict try itself fails, the same is tried once more without the
strict mode, to find out why; no conversation starts either way
(`codex-check.ts`):

| Without the strict mode | What is said                                                            |
| ----------------------- | ----------------------------------------------------------------------- |
| works                   | update Codex, with the reason from the strict try                       |
| ends at once            | Codex does not run                                                      |
| answers with an error   | that error; update Codex only if it names something Codex does not know |

## For agents

| What                               | Where                                    |
| ---------------------------------- | ---------------------------------------- |
| The list                           | `packages/core/src/agents/rights.ts`     |
| Codex's sandbox, switches and hook | `codex-limits.ts`, `codex-hooks.ts`      |
| The test that compares the two     | `packages/core/test/same-rights.test.ts` |
