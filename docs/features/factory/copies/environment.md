# The real environment

[Knowledge base](../../../index.md) · [Features](../../index.md)

**Type:** Reference · Answers: what is a factory's real environment, how is it kept working, and how does a test use it?

Every factory keeps one real environment: a running copy of its product with
realistic data, the same one its prototypes start from. Tests that cross parts
run in it.

No team asks for it. Setup names it on the map as **The real environment**, and
the factory keeps it. A card that changes what the product keeps updates the
environment's data in the same card.

## Kobble's own: the Acme demo

| Part            | What is there                                                                  |
| --------------- | ------------------------------------------------------------------------------ |
| Shop, Orders    | Real products: the kit's starter under the files the demo has of its own       |
| Board           | On this computer, with cards in every column                                   |
| Signals         | From every source: app, usage, errors, test, feedback and the Backlog          |
| Explorations    | Exploring and done, the **Board gallery** (X-6), personas, persona tests, runs |
| Prototype setup | Starts the Shop's live prototype                                               |

The **Board gallery** holds every kind of board card in its hard states, such
as a long trade-off table, a sketch with open spots and a long plan. A change to
board cards is checked on it, on main and in the copy. A new kind of card or a
new limit adds its hard case.

`npm run acme` starts Kobble on the demo. Bolt is off, so nothing builds
its made-up cards unless you switch it on. Orders starts there without Docker or
a database.

## Trying a case in the demo

`npm run demo:case -- <name>` sets up a case while the demo runs. With no name
it lists them. It works only in a project made as a demo, with its code host
inside it.

| Case                                                      | What you get                                    |
| --------------------------------------------------------- | ----------------------------------------------- |
| `ready-to-merge`, `main-moved-on`, `clashes`, `red-tests` | A card in Review with real code                 |
| `old-review`, `unfinished-work`, `interrupted`            | An older card, unfinished work, a cut-off card  |
| `no-internet`, `full-disk`, `failing-step`                | A pretended failure, in the demo only           |
| `github-limit`, `github-limit-after-build`, `-after-try`  | GitHub's hourly limit used up, in the demo only |
| `real-github`                                             | The demo connected to a real GitHub project     |
| `end`                                                     | Ends the failures and the GitHub run            |

- `end` also takes away the cut-off cards of `interrupted`. Their numbers are
  not given out again, so the next run starts clean.
- A case that fails to set up takes back what it made.
- A card waiting for the full disk carries on at the time it names.
- A pretended GitHub limit opens again two minutes after it runs out. It does
  not ask the real GitHub, and git's pushes and fetches go through.
- In the two `after` cases it runs out as that step ends. Until `end`, a
  stand-in answers the agent's steps at once, so no AI is asked. They do not
  work on Windows, or with the demo's builder on Codex.
- `real-github` works with one private project, set up under **Needs setup** as
  [a key for trying](../factory-keys.md). Every other one is refused, and `end`
  takes away only what that run made. Nothing else in the demo reaches GitHub.

## For agents

| What               | Where                                                                     |
| ------------------ | ------------------------------------------------------------------------- |
| The demo           | `examples/acme/`, its Board gallery in `factory/kobble/explorations/X-6/` |
| Make, open, check  | `packages/server/src/app/environment/`                                    |
| The demo's project | `scripts/make-environment.ts`                                             |
| The cases          | `scripts/demo-case/`                                                      |
| For tests          | `packages/server/test/environment.ts`, `recorded/`                        |

- **`makeEnvironment(demo, into)`** copies the demo and lays each product's kit
  starter under it. `openEnvironment(project)` makes it a git project with its
  board on this computer.
- **A start never waits for the old demo.** `make-environment.ts` renames what
  an earlier start left (`<copy>-demo…-old-<time>`), and the start commands
  delete it in a process of their own, which says when that takes more than a
  minute or fails (`scripts/demo-case/old-demo.ts`). The prototype start moves
  the old demo and its home aside itself, also for a copy of an older code.
- **Both start commands say each step as it begins** (on the error output), so
  a slow one can be told from the others.
- **The demo server's project** also has the factory's skills and guides, so a
  card built there can reach Review.
- **In the demo, `npx software-factory` is the code of the checkout that made
  it**, also in its card and prototype copies, never a release.
- **`checkEnvironment(demo)`** fails when a demo file copies one of the
  starter's (but the theme, blueprint and world), the theme lacks a token of the
  kit's, the records do not hold, a column has no card or the prototype setup is
  missing. It runs in the tests, so `verify` fails.
- **In a test**, `inEnvironment(claude?)` makes a fresh copy and starts the real
  server on it, builder off. Only the AI and GitHub are faked. `replay("<name>")`
  plays a recording.
- **Recording:** start Kobble's own factory with `FACTORY_RECORD=<folder>`, let
  Doodle, the Expert or Sprocket do a turn, then
  `npm run record -- <folder> <name>`. Anything private is refused. The one
  recording today is written from the tool's shape, marked
  `"origin": "shape"`.
- **The demo's cases** have their files in a made-up product, `till`. Merge and
  Bolt treat such a card as any other.

Checked by tests: `environment*.test.ts`, `demo-case.test.ts` and
`demo-board-gallery.test.ts`. The Shop's start is skipped, and said so, where
packages cannot be installed. Not checked: Bolt building in the environment.

**Why:**
[a prototype setup](../../../decisions/0055-the-factory-keeps-a-prototype-setup.md),
[a real environment in every factory](../../../decisions/0083-every-factory-tests-in-a-real-environment-it-keeps-working.md).
