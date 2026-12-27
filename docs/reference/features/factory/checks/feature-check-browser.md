# Mimic's browser

[Knowledge base](../../../../index.md) · [Reference](../../../index.md) · [Features](../../index.md) · [Mimic tries it, the step](feature-check.md)

**Type:** Reference · Answers: where does a turn's browser come from, and what happens to Mimic when there is none?

Every turn that looks at an app gets a headless browser of its own. When none
starts, Build goes on without screenshots, but Mimic is not run for a product
with a screen.

```mermaid
flowchart TD
  A[A turn needs a browser] --> B{Starts, in two tries?}
  B -->|yes| C[The turn uses it]
  B -->|no| D["Build goes on without<br>screenshots. Mimic is<br>tried again later"]
```

## When the computer has no Chrome

Google Chrome is used when the computer has it. Otherwise Kobble installs
Playwright's Chromium, a plain download that needs no administrator rights. When
that fails, the reason says so in plain words, with the command to run by hand.

## When no browser starts

The card's activity says why.

- **Build** goes on. It is told to describe what it saw in words, to build no
  screenshot tool of its own, and to say on the card's page that screenshots are
  missing.
- **Mimic** is not run when the copy has a product with a screen. It is
  [tried again](../cards/stuck-and-paused-cards.md#something-went-wrong), and the
  third time the card asks a person, with the reason.

## When the browser stops answering

A call that is not answered ends after 2 minutes, for every kobold's browser.
The browser is restarted. The kobold keeps its conversation and opens the page
again; what was on it is lost.

A kobold is told this before it starts, so it keeps each call short: the
browser tools that can run long (waiting, and running a script in the page) say
the limit, and Bolt's and Mimic's starting words say it too. The message after
a restart repeats it.

## Screenshots and local pages

These hold for Bolt and Mimic only:

- A page made on disk opens by its `file://` address, and a screenshot may be
  saved outside the copy. Doodle's browser, the personas' and Sieve's try-outs'
  do not get this.
- A picture given only a short name goes to the run's folder, and every
  screenshot's answer says its full path.
- A screenshot that saved no new picture answers with an error that says so, so
  the agent does not open a missing or old one.

## For agents

| What                                | Where                                                     |
| ----------------------------------- | --------------------------------------------------------- |
| Starting it, Chrome or Chromium     | `packages/server/src/kobble/browser.ts` (`usableBrowser`) |
| The limit on a call                 | `kobble/browser-limit.ts`                                 |
| Screenshot names and checks         | `kobble/shot-names.ts`                                    |
| The second try, what a turn is told | `extensions/factory/builder/copy-products.ts`             |

- The browser is Playwright's MCP server. It listens on `127.0.0.1`, like the
  factory's servers, so it never takes a server's port number and answers for it
  at `localhost`.
- Bolt's and Mimic's is started with `--allow-unrestricted-file-access`; their
  agents read files anyway.
- The install command is
  `npx @playwright/mcp install-browser chromium`, and the server then starts
  with `--browser chromium`.
- Unnamed pictures go to `factory/scratch/browser/` in the copy.
- Why a browser stops answering is not known, nor why some screenshots asked for
  by full path went missing.
- History: [card 606](../../../../../factory/runs/issue-606-feature-check-needs-a-browser.md)
  (Mimic used to fall back to the shell and still say it was done).
