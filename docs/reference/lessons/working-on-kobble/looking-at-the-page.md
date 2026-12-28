# Lessons on looking at the page

[Knowledge base](../../../index.md) · [Reference](../../index.md) · [Lessons](../index.md) · [Building the page](building-the-page.md)

**Type:** Reference · Answers: how do we look at Kobble's page, its hard states too, and what misleads?

- **A mocked board read shows the hard states.** The demo board has no Hint
  sent, Clash or Waiting card. Keep: in the browser, answer
  `/api/kobble/factory?*` from a `page.route` that edits the real answer
  (more cards, `builder.now`, `stuck`), and match requests with a regular
  expression: the page adds `?project=acme`, so `**/api/builder` matched
  nothing and the click reached the demo's real builder, which started a
  made-up card. Mock the switch's post too, or turn it off again.
- **A card's sketch may be out of a test browser's reach.** The computer's
  Chrome (159) runs a sandboxed frame in a process of its own, and
  Playwright then finds nothing in the frame inside it, though the screen
  shows it and a tap works. Start that browser with
  `--disable-features=IsolateSandboxedIframes`, as the built page's check does.
- **The Board gallery (X-6) is the explorations board's cards**, not the
  Factory board's. A change to the Factory's cards is looked at with a mocked
  read, as above ([environment](../../features/factory/copies/environment.md)).
- **The builder's shell can look at the page.** One command that starts the
  demo server and Vite (`nohup`, the copy's own ports) and waits with `curl
--retry` leaves them up for the browser tools; see
  [trying Kobble in a copy](trying-kobble-in-a-copy.md).
