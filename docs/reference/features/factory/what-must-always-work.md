# Kits, and what must always work

[Knowledge base](../../../index.md) · [Reference](../../index.md) · [Features](../index.md)

**Type:** Reference · Answers: what is Bolt told about a product, and what keeps working?

Bolt and Mimic are told how each product is built: its kit, and where its list
of what must always work is. A product's own blueprint, and your team's
conventions, win over its kit.

## Where each thing stands

| Where                     | What it holds                                                                   |
| ------------------------- | ------------------------------------------------------------------------------- |
| Skills and guides         | how the factory works                                                           |
| The kit                   | an idea of how this kind of product is built and tested, with recommended tools |
| The conversation          | what this product needs, such as who signs in and where it runs                 |
| The product's blueprint   | what was decided for this product, and what must always work in it              |
| The card's plan           | what this card has to prove                                                     |
| The project's agent rules | what the project is, its products, its rules, and where the rest is             |

## What Bolt and Mimic are given

The first message of **Build** and of **Mimic tries it** holds, for each product
in the copy:

- its kit's page, in full, once per kit;
- where its blueprint's list is, or that there is none yet.

A blueprint is `BLUEPRINT.md` and the pages of the product's folder it links
to: its list, or its libraries table, may sit on one of them.

The kit's known traps and the page every kit shares are there to open when
needed.

## What must always work

It is a list in each product's blueprint, under **What must always work**:
three to seven journeys, one plain sentence each. For a product without screens,
it is what the products using it rely on.

- Each journey has a test that fails when it breaks. A browser test for one
  always runs in `verify`.
- Doodle suggests a journey when a plan adds something this important. Bolt adds
  it.
- A product without a list gets a draft from the first card Bolt builds in it,
  and the card's page says so.
- A journey is changed or taken out only when a person agreed.
- Mimic tries the journeys a card touches.

## Recommended tools

A kit names a tool for what many products need later, such as sign-in, long
lists or going live. Doodle gets those tables, with each product's packages and
blueprint. It suggests first what the project already uses, and brings a tool up
only when a plan needs it.

## For agents

| What                                    | Where                                                                                 |
| --------------------------------------- | ------------------------------------------------------------------------------------- |
| The kits                                | `packages/kits/rules/<kit>/`: `KIT.md`, `lessons.md`; `rules/shared/every-product.md` |
| What the first message says             | `packages/server/src/extensions/factory/builder/products-built.ts`                    |
| What Doodle gets                        | `packages/server/src/extensions/explorations/doodle-files.ts`                         |
| The rule for the list                   | `packages/skills/skills/build/SKILL.md`                                               |
| Taking the old rules out of `AGENTS.md` | `packages/server/src/upgrade/product-rules-moved.ts`                                  |

- **A kit an app brings** as a plain list of files works too: the first file is
  its page.
- **No check reads the journeys.** The build guide asks for them.
- **The starters' blueprints** begin with one journey. The web app starter's
  `verify` runs its browser tests, fetching Chromium's headless shell when it is
  missing. An upgrade does not change an existing product's `verify`.
- **Doodle** reads a kit's `## What many products need later` table, and each
  blueprint, with its linked pages, up to 12,000 characters. Left to look for itself, it named a kit's
  tool without reading the product.
- **The upgrade** takes "How every product is built" out of a project's
  `AGENTS.md`, where its lines are still word for word the template's, and names
  what a team wrote or changed.
