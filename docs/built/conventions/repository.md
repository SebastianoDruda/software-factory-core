# The repository's rules

[Knowledge base](../../index.md) · [How it's built](../index.md) · [Conventions](index.md)

**Type:** Reference · Answers: which rules hold for every change to Kobble's core, and why?

The rules stand in [AGENTS.md](../../../AGENTS.md); this page says where
each is checked.

| Rule                     | Checked by                                                                                |
| ------------------------ | ----------------------------------------------------------------------------------------- |
| Migrations               | `packages/server/test/upgrade.test.ts`                                                    |
| Standards first          | the libraries test (`packages/kits/test/libraries.test.ts`)                               |
| Built with its own kits  | the libraries test, dependency-cruiser                                                    |
| Words in three languages | `i18next/no-literal-string` (`eslint.config.mjs`), `packages/dashboard/test/i18n.test.ts` |
| Checks, git hooks        | lefthook (`lefthook.yml`)                                                                 |
| Pull requests only       | [decision 0006](../../decisions/0006-work-reaches-main-through-a-pull-request.md)         |
| Extensions plug in       | dependency-cruiser, the records test                                                      |
| The docs follow the code | `npm run check:docs-follow`, `npm run check:docs`                                         |

The other rules are checked by review.

## The commands

While building a card, run `npx software-factory verify --near`: lint, format
and types first, then the tests near the change. All tests run before the merge.

At the root: `npm install` once. `npm run verify` runs every check: the page's build,
format, lint, type check, unused code, copy-paste, the import rules of both
halves, all tests, the example company's records, the docs check,
and the docs following the code. The pre-push hook runs it; the pre-commit
hook checks what is staged: format, file size, the docs' pages and copies left
behind by a merge.

The full run (`npm test`, `npm run test:coverage`: `scripts/test.mjs`) runs
the test files side by side, each in a process of its own, as many at once as
the computer has [free cores](../../features/factory/checks/near-tests-and-cores.md),
shared with every other run on it. Test files therefore share
nothing on the computer. A test that names a port beforehand takes it from
`scripts/test-ports.ts`, which holds it for the test's process, so no other
file and no second run gets it; each process also has copy places of its own,
which a test run that one of its tests starts uses too.
A test never asks the system for a free port and lets go of it before using
it, and waits for a file's words, not only for the file.

Each test process has a temporary folder of its own (`os.tmpdir()`, set by
`scripts/test-setup.mjs`) and removes it when it ends, so a test need not
remove what it makes there. A path written by hand (`/tmp`) is outside it.
It is never inside a project with a factory, where a test would find that
factory above its files and start a real Kobble: a run whose temporary folder
is in one uses the computer's normal folder instead, and says so in one line
(`scripts/test-temp.ts`).

A run that did not pass says so in its last line, with why: programs left
running, failed tests, too little code tested, or the error above. Programs a
test leaves running fail the run, though Node alone may pass it: the setup
notes them for the run script, which decides (`scripts/test-verdict.ts`).

How a test is written so that the full run stays quick:
[tests that cost what they prove](../../lessons/testing/tests-that-cost-what-they-prove.md).

One test file:
`npm run test:file -- packages/core/test/some.test.ts` (it refuses to run
without a file, and a pattern leaves out `factory/scratch/`), with the same limits and
setup as the full run: a test is stopped after 2 minutes, and the run ends even
when something is left open. A test in a folder with
a lockfile of its own (a kit's starter) is left out, and named.

## Per part

- [The server's conventions](server.md)
- [The page's conventions](page.md)
