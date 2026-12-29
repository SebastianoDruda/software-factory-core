# Home

[Knowledge base](../../index.md) · [Features](../index.md)

**Type:** Reference · Answers: what does Home show, where do its widgets come from, and how does the team arrange it?

## What it does

Home (`/home`) is the first page: what waits for the team, what is being
explored, what the factory produced in the last week and what came in last.
It is made of widgets, each a **block** an installed extension brings
(`brings.blocks`). A widget shows only while its extension is installed.

From the start Home shows, in this order: **Needs you** and **Open
explorations** side by side, then **Factory, last 7 days** and **Last
signals**, both full width. **New idea**, beside the title, opens the
Planning page with the cursor in its box; nothing is made until something is
sent ([the Planning page](../planning/explorations-page.md)).

| Widget               | Block id    | Brought by   | From the start |
| -------------------- | ----------- | ------------ | -------------- |
| Needs you            | `waiting`   | Factory      | on, half       |
| Open explorations    | `exploring` | Explorations | on, half       |
| Factory              | `factory`   | Factory      | on, full       |
| Last signals         | `signals`   | Signals      | on, full       |
| Being built          | `building`  | Factory      | to add         |
| Next in To do        | `todo`      | Factory      | to add         |
| Merged per day       | `per-day`   | Factory      | to add         |
| Recently merged      | `merged`    | Factory      | to add         |
| Next version         | `version`   | Shipping     | to add         |
| Not all seen working | `untried`   | Testing      | to add         |
| Most reported        | `reported`  | Signals      | to add         |
| System               | `system`    | the core     | to add         |
| The loop             | `loop`      | Factory      | to add         |

A team's own extension adds blocks of text and lists.

## Needs you

One row per thing that waits for a person, with the face of the kobold who
asks and one button. In this order:

| Row                                     | Button    | What it does                              |
| --------------------------------------- | --------- | ----------------------------------------- |
| Bolt is off while cards wait            | Switch on | switches the builder on                   |
| a question of Bolt's, or a stuck card   | Decide    | opens the question in a window over Home  |
| an exploration with a question          | Answer    | opens it; only when its tile is not shown |
| a card in Review that needs a person    | Look      | opens the card                            |
| a hand-off that stopped part-way        | Finish    | runs what **Hand off again** runs         |
| a key or test account a product needs   | Add       | opens the field for it                    |
| signals and tickets waiting for someone | Sort      | opens Signals; one row with a count       |

More than six rows end in "and N more", which opens in place. With nothing to
do it says **All clear**. When Finish stops because Doodle has something to
say first, the exploration opens.

A stuck card's row says in a few words why (Your decision, Needs something,
Could not finish, Out of sessions) and since when; the window says the rest.

A board that cannot be read is said at the top of Home, whatever the team
arranged. When the explorations or the signals cannot be read, their widget
says so instead of saying there are none.

## The numbers

Factory, Merged per day and Recently merged are counted by the server from
the code host's merged pull requests and releases, per day in the computer's
time zone, for the last 14 days:

- **Merged**: pull requests merged into the main branch, without version
  bumps and Kobble's own upgrades.
- **Versions**: releases published. Left out where the code host makes none.
- **Bugs fixed**: merged cards of type bug.
- **Card to merged**: the median time from a card's creation to its merge.

The numbers are read once and kept, and read again when something merged, a
new day began, or the board is read ten minutes or more after the last time.
Home never waits for them. When they cannot be read the widget says so, and
numbers read before stay.

## Arranging it

**Arrange** lets the team drag widgets or move them one place up or down,
make each **Half** or **Full** width, take one off, **Add a widget** (each
shown as a small preview) and **Reset layout**. Two halves share a row and a
half alone fills it; on a phone everything is one below the other. The
arrangement is kept for everybody in `factory/home.json` (`order`, `hidden`,
`half`). With no file Home is as above. A file from before widths keeps its
order and what it hid, and widgets that are new since stay off Home. A widget
whose extension is removed leaves and comes back in its place with it.

## Rules that must hold

- Home never imports an extension: the page's app hands it what each
  installed extension's module brings (`packages/dashboard/src/app/extensions.ts`):
  its blocks, the rows it adds to Needs you (`waits`) and a button beside the
  title (`homeAction`).
- A row's one-line preview of what a kobold, the builder or the live app said
  is shown as Markdown in one line (`<Markdown inline />`), never with its
  stars and marks; a table in it is its cells as words.

## Where it lives

| Part               | Where                                                                                        |
| ------------------ | -------------------------------------------------------------------------------------------- |
| The page           | `packages/dashboard/src/features/home/`                                                      |
| What widgets share | `packages/dashboard/src/components/home/`, `packages/dashboard/src/lib/home-view.ts`         |
| Each widget        | `packages/dashboard/src/extensions/<id>/` (`home-*.tsx`, `home-block.tsx`)                   |
| The layout         | `packages/server/src/home-layout.ts` (`GET` and `POST /api/home-layout`)                     |
| The blocks' data   | `packages/server/src/plugs/home.ts`, `packages/server/src/app/assemble.ts` (`GET /api/home`) |
| The numbers        | `packages/server/src/extensions/factory/week.ts`, `week-kept.ts`                             |

## Checked and not checked

Checked by tests: the layout (`home-layout.test.ts`, on the page and the
server), the rows of Needs you (`home-view.test.ts`), the blocks' data
(`home.test.ts`), and the numbers, what GitHub is asked for them and how they
are kept (`home-numbers.test.ts`).

Not checked by tests: how the widgets look, and the numbers against a real
GitHub project.
