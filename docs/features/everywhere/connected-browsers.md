# Connected browsers

[Knowledge base](../../index.md) · [Features](../index.md)

**Type:** Reference · Answers: which browsers may press the page's buttons, and how is one let in?

Everything on the page can be read by any program on this computer. Its
buttons work at once in the owner's own browser, and in no other program. Why:
[decision 1221](../../decisions/1221-only-a-browser-let-in-presses.md) and
[decision 1268](../../decisions/1268-the-owners-own-browser-needs-no-letting-in.md).

## The owner's own browser

The first time a browser opens the page, Kobble asks the computer which program
is connected. An installed browser (Chrome, Safari, Firefox, Brave, Edge and the
like, or the one inside another Mac app) is let in by itself. Not one that an
agent started, or that another program steers. On Windows, for a Flatpak or Snap on Linux, and where the
computer cannot say, the browser is let in by hand.

## Letting another browser in

- **Starting Kobble** opens the owner's browser, which is let in with it
  (not with `--no-open`).
- **A browser that is not let in** says so at the top of the page: "This
  browser can look at Kobble, but not press its buttons yet.", with
  **Connect**. That opens Kobble in the computer's default browser, let in.
  Other tabs of the same browser work from then on, without a reload.
- **Another browser than the default one, or a computer without a screen**:
  `software-factory kobble page`, in the project, prints a link. It works
  once, for two minutes.
- **A phone or an iPad** that came in with the network's address is let in by
  itself.

A browser stays let in after a restart and an update. One that forgets what
pages keep (a private window) is asked again. `localhost` and `127.0.0.1` are
two pages for a browser: each is let in for itself.

## How it works

The page key is in `~/.kobble/page-key`, readable by its owner only. An
address with a ticket (`/#let-in=…`) is traded for the key once; the page
keeps the key in its own storage and sends it with each press
(`x-software-factory`). A press without it gets 403, and so do the two reads
that give something away: the network's address (`/api/lan`) and the builder's
history. The owner's assistant presses with [its own
token](../../built/owner-token.md) instead.

To make every browser ask again, delete the file and start Kobble again.

A Kobble that is only tried (`KOBBLE_TRIAL`: a demo copy, a prototype) lets
every page press.

## Where it is

`packages/server/src/app/page-door.ts` (the key and the tickets),
`own-browser.ts` (whether the owner's own browser asks), `presser.ts` (who may press) and `hub/door-routes.ts` (`/api/page/…`); in the
page `packages/dashboard/src/api/page-key.ts` and `src/app/connect-notice.tsx`.

## Checked

`packages/server/test/own-browser.test.ts` (which programs are the owner's
browser), `packages/server/test/page-door.test.ts` (the header alone presses nothing, a
ticket works once, the browser is only opened at Kobble's own port) and
`packages/dashboard/test/page-key.test.ts`.
