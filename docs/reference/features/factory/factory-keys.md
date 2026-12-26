# Keys a product needs

[Knowledge base](../../../index.md) · [Reference](../../index.md) · [Features](../index.md) · [The Factory](factory.md)

**Type:** Reference · Answers: what happens when a product needs a key or a test account only its owner can get, where the owner sets it, and who gets it?

The work does not stop for it. Bolt builds with a stand-in or a made-up twin,
and the factory asks you for the key under **Needs setup**, above the columns.
No agent gets it.

```mermaid
flowchart TD
  need["Product needs a key"] --> named["Bolt names it and goes on"]
  named --> ask["Needs setup"]
  ask --> set["You press Set it up"]
  set --> app["For the app: your app gets it"]
  set --> trial["For trying: a trial copy gets it"]
```

## Who gets a key

| For                 | Kept in                                       | Given to            | Without it                                                |
| ------------------- | --------------------------------------------- | ------------------- | --------------------------------------------------------- |
| **For the app**     | the product's own settings file, never in git | your app            | that feature doesn't work for real people                 |
| **Only for trying** | Kobble's home folder, outside the project     | a card's trial copy | the made-up twin stands in; what it can't show stays open |

A trial copy with a key for trying can reach that entry's service and nothing
else outside ([closed copies](copies/closed-copies.md)). A prototype never gets
it.

## When you set it up

**Set it up** opens a window with what the key is for, the steps, the page where
it is made and a field. No agent takes part.

- A running app starts again with a new key.
- A trial copy gets its value at its next start.
- A key for trying may require a test key: any other is refused.
- **Not now** puts an entry for trying away. Nothing waits for it.

An entry for trying shows already while its card is open, before it is merged.
**Settings › Connections › Product keys** lists every entry, and
**Change** replaces a value. The page never gets one back.

**Needs setup** also holds a missing
[phone simulator](checks/phone-simulator.md).

## For agents

An entry is under `setup` in the product's `product.json`:

| Field           | What it holds                                                                          |
| --------------- | -------------------------------------------------------------------------------------- |
| `key`           | the setting the product reads                                                          |
| `name`, `why`   | what people call it, and what it is for                                                |
| `steps`, `link` | the owner's steps, and the page where it is made                                       |
| `card`          | the card that needed it                                                                |
| `for`           | `app` (the default) or `trying`                                                        |
| `secret`        | `false` for what is no secret, such as a project's name                                |
| `testKey`       | how a test key starts                                                                  |
| `reaches`       | the service's hosts, for `trying` only; a copy reaches only those shown when you saved |

| What                     | Where                                                                                                |
| ------------------------ | ---------------------------------------------------------------------------------------------------- |
| The schema               | `packages/core/src/products/product.ts`                                                              |
| Saving a key             | `packages/server/src/product-keys.ts`                                                                |
| Values for trying        | `packages/server/src/trial-values.ts`, `trial-added.ts`, `extensions/factory/builder/copy-trying.ts` |
| The page                 | `packages/dashboard/src/extensions/factory/setup-keys.tsx`, `setup-dialog.tsx`                       |
| What agents may not read | `DISALLOWED` in `packages/core/src/agents/claude.ts`                                                 |

A working copy never gets your settings files ([copy settings](copies/copy-settings.md)),
and agents' Read tool is refused the folder for trying.

Checked by tests: `product-keys.test.ts`, `trial-values.test.ts`,
`trial-reach.test.ts`.

**Why:** [the factory asks for a product's keys](../../../decisions/0047-the-factory-asks-for-a-products-keys.md).
