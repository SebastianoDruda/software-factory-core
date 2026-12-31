# Starting a copy's products

[Knowledge base](../../../index.md) · [Features](../../index.md) · [Mimic tries it, the step](../checks/feature-check.md)

**Type:** Reference · Answers: on which ports do a copy's products run, and what happens when they do not start?

The factory starts a copy's products on ports of the copy's own, so they never
meet your app or another card's. When one does not start, it tries once more,
then says what the product wrote.

It starts the products that have a screen (and what those need) for **Build**,
**Mimic tries it**, Sieve's try-out and your **Try it**. It stops them
afterwards; **Try it** keeps running until you decide or an hour passes unused.
Bolt and Mimic can ask for another product of the copy to be
[started](../checks/step-products.md).

## Ports of each copy's own

- **Every product with a port moves** to one of the copy's, also one of another
  kind.
- **Products find each other:** one can point at another's moved port, and
  the usual local address of another in a
  [settings file](copy-settings.md) becomes the copy's.
- **Your own run** keeps the ports your settings say.
- **A second port must be declared.** One that is not declared cannot be moved,
  so two copies can meet on it.

## When the products do not start

The product is started once more, since a slow first start often works the
second time. Then:

| Who               | What happens                                                                 |
| ----------------- | ---------------------------------------------------------------------------- |
| Bolt              | Is told why, goes on building, and leaves open what only a running app shows |
| Mimic             | Is told why and still looks; when a person has to look, it ends `needs you`  |
| **Try it**, Sieve | Say that the product did not start, and why                                  |

- The reason is what went wrong for each product, with up to 15 lines it wrote
  (Sieve leaves the lines out). A start that took too long also says whether its port ever opened.
- A port held by another program is named, with that program's folder when it is
  another one. The factory never stops a program in another folder.
- A port that cannot be told (no clear answer for about ten seconds, on a very
  busy computer) stops the start too: "Could not tell whether address 9100 is
  free", with **Try again**. A port is only taken as free when it refuses.

## For agents

| What               | Where (in `packages/server/src/extensions/factory/builder/` unless said) |
| ------------------ | ------------------------------------------------------------------------ |
| Start and stop     | `copy-servers.ts`                                                        |
| Places and ports   | `copy-env.ts` (`placeOf`), `copy-ports.ts`                               |
| What did not start | `screens-failed.ts`; `packages/launcher/src/start-part.ts`               |
| Build and Mimic    | `implement-products.ts`, `try-turn.ts`                                   |

- **Places:** 120 on the computer, a hundred ports each. A place whose copy is
  gone is free again. A real copy takes back a place held by a copy in the
  temporary folder, where tests' leftovers once held all 120.
- **Another kind of product** gets its port as `PORT` too, which its start
  command reads.
- **`copyEnv`** of a product is added in the copy, so `"{port:<id>}"` or
  `"{address:<id>}"` points at another product's moved port. `checkEnv` takes
  the same.
- **A second port** is named in `product.json` under `extraPorts`, with the
  usual number: `{ "METRICS_PORT": 9100 }`. In a copy it gets its own number,
  given in that setting and written over the usual one in commands and
  settings. Another product points at it with `"{port:<id>:METRICS_PORT}"`.
- **A health path:** a product of another kind may declare `health` in
  `product.json`. The launcher waits for it to answer, also after a restart.
- **`{data}`** is made by the factory first, so a product can make its folders
  inside it.

Checked by tests: `copy-servers.test.ts`, `copy-ports.test.ts`,
`copy-env.test.ts`, `copy-start-again.test.ts`.
