# Setup

[Knowledge base](../../../index.md) · [Reference](../../index.md) · [Features](../index.md)

**Type:** Reference · Answers: how is a factory set up in a project, step by step with the setup coach?

## What it does

`npx software-factory`, run anywhere in the project, opens Kobble at
<http://localhost:4300>. Where the project has no factory yet, it starts
with setting up, one step at a time. The **setup coach** (Claude Code on
this computer, signed in with the owner's own account) hears what the owner
wants, explores the code with its own tools (never `.env` files) and fills
in the steps: Your product, Who it's for, Team and board, How Kobble works,
Bring over (only when there is something to bring) and, unseen, what each
product must keep.

Each step holds a few small cards, each a guess until the owner agrees;
behind them is one map the coach draws with its tool `draw`, an area per
step. The owner confirms a card, corrects its words in place, takes it
off, adds people, and answers the coach's questions, which wait as cards on
their step. The owner can talk instead of typing (see [voice](voice.md)).

## How it looks

Setting up sits in Kobble's own frame: the same sidebar, with the
project's name at the top and the steps as its rows (a step's number in its
tile, a check once it is behind; a step not reached yet cannot be opened);
each step's title and one line under it, with its buttons on the right
(Back, and Let's go, Continue, Set up Kobble or Open it); and Sprocket's
bar at the bottom. The setup coach is Sprocket: while it works, the bar
says what it does in plain words (Reading your project, Changing the
cards, Setting up Kobble); opened, it holds what the owner and Sprocket
said, with a box to answer in or Talk. The step is in the address
(`#step-3`), so a reload stays there.

When the owner presses **Set up Kobble**, the coach builds the factory with
its other tool, `configure`: the factory folder, products, tracker,
extensions, settings and tools to install, only as the owner agreed, each
checked as it is saved; then the blueprints, the knowledge base and the
theme, until the factory's checks find nothing. The people in
Who it's for become personas and the starting points become explorations
waiting, each through its extension's plug. The last step offers one to
start with (**Open it**), or **Look around first**. Right after, the page
guides connecting where work is tracked: a GitHub board through the GitHub
CLI, Jira Cloud with an API token, or this computer only (no account;
the code's home is made beside the project), each checked before it is
saved.

What the coach hears about the boards there, and connecting one while it
builds, comes through the **setup plug**: each tracker add-on brings its
own setup (`setup` on its module, a `TrackerSetup` in
`packages/server/src/connect/tracker-setup.ts`), and the app hands the
coach every one it finds (`setupsOf`). GitHub's is
`packages/server/src/extensions/github/board-setup.ts`; the core names no
tracker ([decision 0032](../../../decisions/0032-setup-plug-and-code-host-only.md)).

## Two kinds of start

- **Start something new:** the coach interviews the owner and writes the
  first knowledge pages; the first product comes from its kit's starter, or
  the framework's own generator. `software-factory new <name>` starts a new
  project.
- **Bring an existing codebase:** each kit recognises its kind of product and
  the commands that already exist, and the owner confirms each product
  found. Nothing in the code is changed: the coach drafts each product's
  blueprint and the knowledge pages from the code as it is, and the
  product's own ways become its rules where they differ from the kit's.

## How a new product is made

On its own page: [new products](new-products.md).

The files setup writes at the top of the project:
[the project files the core owns](project-files.md).

## Where it lives

| Part                | Where                                                                                                                                           |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| The coach           | `packages/server/src/coach/` (`setup-coach.ts`, `configure.ts`, `map.ts`, `setup-records.ts`)                                                   |
| What it may install | `packages/server/src/installables.ts`                                                                                                           |
| Making products     | `packages/server/src/create-products.ts`, `packages/server/src/write-factory.ts`                                                                |
| The project's files | `packages/server/src/project-files.ts`, `packages/server/src/verify-command.ts`                                                                 |
| Finding products    | `packages/core/src/setup/detect.ts`, each kit's `detect`                                                                                        |
| Its guide           | `packages/skills/guides/setup-coach.md`                                                                                                         |
| The page            | `packages/dashboard/src/features/setup/`, connecting in `packages/dashboard/src/features/connect/`                                              |
| Its frame           | `packages/dashboard/src/components/layout/` (`shell.tsx`, `sidebar.tsx`, `page-head.tsx`, `sprocket-dock.tsx`), shared with the factory's pages |
| The files           | `factory/setup.json` (the setup conversation and its map)                                                                                       |

## Checked and not checked

Checked by tests: the coach's steps, map and records, setting up and
connecting (`setup-coach.test.ts`, `setup.test.ts`, `connect.test.ts`);
making products, from `configure` to the product made from its starter and
described (`setup-makes-products.test.ts`, `create-products.test.ts`); the
project files the core owns, their upgrade and the commands they run
(`project-files.test.ts`).
Not checked by a test: what the coach says about a real codebase.
