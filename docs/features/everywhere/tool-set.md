# One set of tools

[Knowledge base](../../index.md) · [Features](../index.md)

**Type:** Reference · Answers: which version of a shared tool do a project's products use, where are its browsers, and how does a new version reach them?

Each Kobble release names one version of the tools every app shares. Kobble uses
it itself, its starters start with it, and an upgrade brings your products to
it. Nobody installs a browser by hand.

```mermaid
flowchart LR
  release["Kobble release"] --> upgrade["Upgrade sets the version"]
  upgrade --> checks{"Your checks pass?"}
  checks -->|yes| merged["Your project uses it"]
  checks -->|no| stays["Your project stays as it is"]
```

## What is in it

| Tool       | How it reaches a product                                                          |
| ---------- | --------------------------------------------------------------------------------- |
| Playwright | The upgrade writes the version in each `package.json` that names it, and installs |
| Chromium   | Fetched with the packages: the build that Playwright names                        |

Node is not in it: a product runs on the Node of the computer. A product's other
packages stay the team's own.

A product that needs a newer Playwright gets it with the next Kobble release. A
version the team writes itself is set back by the next upgrade.

## Where the browsers are

In `browsers`, in Kobble's home folder. In the usual folder, any program that
installs Playwright's browsers takes away the ones it thinks nobody uses, and a
card then stopped with a browser missing.

- Everything Kobble starts uses that folder: agents, checks, products and
  prototypes. So does each `software-factory` command.
- Two versions can be there for a while, when one project has taken an upgrade
  and another has not. A browser a copy misses is fetched again.
- A folder you name in `PLAYWRIGHT_BROWSERS_PATH` is used instead.
- Playwright started by hand, without Kobble, uses its usual folder.

## For agents

| What                        | Where                                          |
| --------------------------- | ---------------------------------------------- |
| The versions and the folder | `packages/server/src/tool-set.ts`              |
| Fetching a tests' browser   | `packages/server/src/test-browser.ts`          |
| The upgrade's part          | `packages/server/src/upgrade/tool-versions.ts` |

A new version is one line in `tool-set.ts`, with Kobble's own `package.json` and
the starters; `tool-set.test.ts` fails when they differ. Why:
[decision 1577](../../decisions/1577-one-contract-and-one-set-of-tools.md).
