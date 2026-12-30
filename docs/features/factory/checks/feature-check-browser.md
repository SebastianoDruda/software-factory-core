# Mimic's browser

[Knowledge base](../../../index.md) · [Features](../../index.md) · [Mimic tries it, the step](feature-check.md)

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

That limit is Kobble's only check on a browser that stays silent. The browser's own check that
the agent is still there is off: an answer more than 5 seconds late, as on a
busy computer, lost the session ("Session not found") and the page with it.

A kobold is told this before it starts, so it keeps each call short: the
browser tools that can run long (waiting, and running a script in the page) say
the limit, and Bolt's and Mimic's starting words say it too. The message after
a restart repeats it.

## When a call gets no answer

The agent is told why in plain words, whether its action may have happened, and
what to do. Kobble never repeats a call itself: a second click could send or
delete something twice.

| What Kobble knows                                                      | May it have happened?         | What the agent is told        |
| ---------------------------------------------------------------------- | ----------------------------- | ----------------------------- |
| The call was never sent: the browser could not be reached or started   | No                            | Try again                     |
| The connection broke after the call may have been sent                 | Perhaps                       | Look at the page first        |
| No answer within 2 minutes, browser restarted                          | Perhaps                       | Open the page again and check |
| Kobble restarted the browser for another call, or because it had ended | Perhaps, if the call was sent | Open the page again           |

After a failed call, a browser whose server has ended (it refuses a
connection) is started again the same way, and the page is lost. One that
still runs is left alone, with its page. Every restart leaves a line in
[Kobble's log](../../../built/kobble-log.md), with why and the exit code when
there is one.

## When something else connects to the browser

A second connection gets pages of its own and does not change the agent's.
A [wait](../cards/waiting.md) picks the connection that last used a browser
tool: merely connecting does not count, and one that has ended is forgotten.
So a second connection that uses the browser just before a wait begins, and
stays open, is the one read.

Claude Code and Codex were each seen to open one connection per session
([card 1458](../../../../factory/runs/issue-1458.md)).

## A picture is opened only once it is saved

An agent often asks for a screenshot and for the picture in one go. In every
turn with a browser, on Claude Code and on Codex, opening a picture therefore
waits until the browser has answered all its calls.

```mermaid
sequenceDiagram
  participant A as Agent
  participant H as Kobble's hook
  participant B as Browser, through Kobble
  A->>B: Take a screenshot
  A->>H: Open the picture
  H->>B: Still busy?
  B-->>H: Done, and saved
  H-->>A: Open it
```

- When a screenshot saves no new picture, its answer starts with that, followed
  by the browser's own reason. A screenshot that failed without a name says only
  "No picture was saved"; Bolt's and Mimic's browser also says the path it had
  given the picture.
- Opening that name is then refused: with "No picture was saved" when nothing is
  there, and with "There is no new picture" when an older one is, so it is not
  taken for the new one. Once a picture is saved there, it opens as usual.
- This holds for every kobold's browser. A picture an agent takes with a script
  of its own is not covered.
- A call that fails or passes its limit ends the wait.
- A Codex too old to run the hook works without the wait, and the turn's
  activity says so.

## Screenshots and local pages

These hold for Bolt and Mimic only:

- A page made on disk opens by its `file://` address, and a screenshot may be
  saved outside the copy. Doodle's browser, the personas' and Sieve's try-outs'
  do not get this.
- A picture given only a short name goes to the run's folder, and every
  screenshot's answer says its full path.

## For agents

| What                                | Where                                                     |
| ----------------------------------- | --------------------------------------------------------- |
| Starting it, Chrome or Chromium     | `packages/server/src/kobble/browser.ts` (`usableBrowser`) |
| The limit on a call                 | `kobble/browser-limit.ts`                                 |
| Restarting it                       | `kobble/browser-restart.ts`, `browser-server.ts`          |
| The words for a failed call         | `kobble/mcp-failed.ts`                                    |
| Screenshot names                    | `kobble/shot-names.ts`                                    |
| Waiting for a picture, "not saved"  | `kobble/picture-wait.ts`, the hook in `core` `agents/`    |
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
- The hook is `agents/picture-hold.ts`: `PreToolUse` on Claude Code's `Read`
  and Codex's `view_image`. Codex runs only a trusted hook, so each session
  trusts this one and no other (`agents/codex-run.ts`).
- Why a browser stops answering is not known.
- History: [card 606](../../../../factory/runs/issue-606-feature-check-needs-a-browser.md)
  (Mimic used to fall back to the shell and still say it was done).
