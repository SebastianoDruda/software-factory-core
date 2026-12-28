# Lessons on looking at the page

[Knowledge base](../../index.md) · [Lessons](../index.md) · [Building the page](building-the-page.md)

**Type:** Reference · Answers: how do we look at Kobble's page, its hard states too, and what misleads?

- **A mocked board read shows the hard states.** The demo board has no Hint
  sent, Clash or Waiting card. Keep: in the browser, answer
  `/api/kobble/factory?*` from a `page.route` that edits the real answer
  (more cards, `builder.now`, `stuck`), and match requests with a regular
  expression: the page adds `?project=acme`, so `**/api/builder` matched
  nothing and the click reached the demo's real builder, which started a
  made-up card. Mock the switch's post too, or turn it off again.
- **The Board gallery (X-6) is the explorations board's cards**, not the
  Factory board's. A change to the Factory's cards is looked at with a mocked
  read, as above ([environment](../../features/factory/copies/environment.md)).
- **The builder's shell can look at the page.** One command that starts the
  demo server and Vite (`nohup`, the copy's own ports) and waits with `curl
--retry` leaves them up for the browser tools; see
  [trying Kobble in a copy](trying-kobble-in-a-copy.md).
- **A newer Chrome can hide a frame from Playwright.** With Chrome 159 the
  built page's check timed out on a button inside a drawn card, plainly on
  screen: a sandboxed frame ran in a process of its own and the frame inside it
  was not seen. Keep: `--disable-features=IsolateSandboxedIframes` in a check's
  browser ([card 1186](../../../factory/runs/issue-1186.md)).
- **A test browser's microphone can never answer.** On one computer,
  opening a microphone hung in a test browser, also a pretended one on an
  empty page. Keep: a check that needs sound gives the page a generated tone
  in place of `getUserMedia` (`scripts/check-built-page/pages.mjs`).
