# Maintaining the knowledge base

[Knowledge base](../index.md) · [Guides](index.md)

**Type:** How-to · Answers: where does a fact go, and how is a page written?

Kobble's knowledge base has [every factory's shape](../features/everywhere/knowledge-base.md): its
folders are named like the parts of the Docs page. Decisions are
[MADR](https://adr.github.io/madr/) records. A page says what is true **now**,
one topic per page, each fact in one place; the runs are the diary. Follow
these steps for every page, then run the docs check.

## 1. Choose the kind

The folder says what a page is about, its `**Type:**` line what kind of page
it is ([Diátaxis](https://diataxis.fr)'s four). Ask what the reader is doing
when they open it:

| The reader wants to…                       | Type        | Folders                                      |
| ------------------------------------------ | ----------- | -------------------------------------------- |
| learn by doing a whole task once           | Tutorial    | `guides/`                                    |
| get one task done, step by step            | How-to      | `guides/`                                    |
| look up a fact or a rule                   | Reference   | `design/`, `features/`, `built/`, `lessons/` |
| understand why things are the way they are | Explanation | `built/`                                     |

Keep the kinds apart, and link from one to the other.

## 2. Find where the fact goes

| The fact is…                                                            | It goes in…                                        |
| ----------------------------------------------------------------------- | -------------------------------------------------- |
| How the page looks, and its parts                                       | `design/<page>.md`                                 |
| What an area of Kobble does, its rules, where it lives, what is checked | `features/<area>/<feature>.md`                     |
| How Kobble is put together: plugs, slots, the extension module, kobolds | `built/<topic>.md`                                 |
| How a part of Kobble is built, beyond its kit's rules                   | `built/conventions/<part>.md`                      |
| The steps for a task someone will repeat                                | `guides/<task>.md`                                 |
| Why Kobble is the way it is, how its parts fit together                 | `built/<topic>.md`                                 |
| A trap someone met, and how to avoid it                                 | `lessons/<area>/<topic>.md`                        |
| A choice that was accepted, with the options and why                    | `decisions/NNNN-<choice>.md`                       |
| What must stay true in the server or the page (ask before changing it)  | its `BLUEPRINT.md`                                 |
| A rule for everyone working in the repository                           | `AGENTS.md`, and its row in the repository's rules |
| What a company sees first                                               | the `README.md`                                    |
| What happened in a piece of work, and when                              | a run, `runs/issue-N-name.md`                      |

A fact that seems to belong in two places goes on the more specific page.

### Which folder

Features and lessons sit in a folder for each area of Kobble's sidebar:
`signals/`, `planning/`, `factory/`, `testing/`, `shipping/` and `everywhere/`
(what every page or area has). Lessons also have `working-on-kobble/`, for
traps of changing Kobble itself. Inside an area, put a page with its
neighbours: a folder such as `factory/checks/` or `planning/prototypes/`
when one holds its topic.

## 3. Write the page

### The header

The title, a line of links back up to the index, and
`**Type:** <Tutorial | How-to | Reference | Explanation | Index> · Answers: <the question this page answers>`.
The type must be one its folder holds (step 1). Agents use the answers line to decide whether
to read on.

### The order

A reference page about something a product does goes like this. Other pages
take what fits.

1. **The answer first,** in one to three sentences.
2. **A small diagram when there is a flow,** in
   [Mermaid](https://mermaid.js.org), so agents read it as text. At most about
   six boxes.
3. **Short sections** named after what a person does or sees: "When you press
   Merge", "When it stops".
4. **"For agents":** where it is in the code, as a table, and details only
   somebody changing the code needs. What was checked, and what was not, goes
   here.
5. **"Why" last:** links to the decisions.

### The words

- **No paragraph over 70 words.** Lists for conditions, numbered steps for an
  order, tables for "this means that".
- **No file names in sentences above "For agents".** A command or a setting a
  person types is fine.
- **The words the screen uses** for its buttons, columns and states.
- **Name who does it.** An agent goes by its name, not by its job.
- **Plain words.** Say what a thing is before naming it.

### What a page holds

- **One topic, present tense.** Write what is true now. Never tell a run's
  story in a heading; link the run instead.
- **One fact, one page.** Pages that say the same are joined, and the others
  link there.
- **Leave out what the code says better,** such as lists of a component's
  properties, message keys and sizes of things. Leave out when something was
  checked; the runs hold that.
- **Short.** About a screen or two. When a page grows past that, split it by
  topic and add the parts to the section's index page.
- **Name the place in the code** under "For agents": the folder or file, not
  line numbers.

### A decision record

A decision record has MADR front matter (`status`, `date`,
`decision-makers`) and the sections Context and Problem Statement, Considered
Options, Decision Outcome (with Consequences) and More Information.

A decision takes its card's number: card 962 records `0962-title.md`. A second one,
or one whose number an older decision has, is `0962b`, then `0962c`. Without a
card, take the pull request's number, or make a card first. The list in
`decisions/index.md` is written by `npx software-factory check-docs --write`,
never by hand.

## 4. Link it

1. Add a one-line entry to the section's index page. The decisions' list and
   the features' and lessons' overviews are written by
   `check-docs --write`, from each page's heading and `Answers:` line; only
   the order is yours. Every page must be linked from somewhere; the
   check reports orphans.
2. Remove or replace any older text that said the same thing, so the fact
   stays in one place.
3. Run the docs check: `npm run check:docs` at the root. It checks the whole
   repository's links and paths, and `docs/` as a knowledge base. What git ignores is left out.

A branch that changes code brings these pages in line in the same branch, or
says why none need to change in a commit line `Docs: none, because …`;
`npm run check:docs-follow` fails it otherwise. Write paths from the
repository's root (`packages/server/src/…`), so the check can find them.

## What the check proves, and what it does not

The docs check proves that:

- every local link and `#anchor` points at a file or heading that exists;
- every file or folder path written in backticks exists (outside history:
  runs, change logs and sources);
- every page sits in one of the folders, with a type that folder holds and an
  `Answers:` question;
- decision records have the MADR name, fields and sections, no two have the
  same number, and their list is the one written from them;
- every page is linked, and pages and blueprints carry no run-diary headings.

It gives a hint, not a failure, for a page over 1,200 words and for a
paragraph over 70 words. It cannot tell whether a statement is still true or
said twice: reviewing that is part of every run.
