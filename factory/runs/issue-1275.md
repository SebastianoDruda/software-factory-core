# Kobble no longer says your browser can't press

The bar at the top and its **Connect** button are gone. If a tab has lost its permission, the next press gets it back and goes through, and you see nothing.

**Please check one thing:** the builder's first two test runs picked a language and may have left your own Kobble set to **Deutsch**. If so, change it back under Settings › This computer › Language.

A browser Kobble does not know sees this, and only after a press:

![The line, shown after a press in a browser Kobble does not know](issue-1275-unknown.png)

The same button once the tab has lost its permission, in a browser Kobble does know. It works at the first try:

![The press works and nothing about browsers is shown](issue-1275-pressed.png)

## What was tried
On Linux, with a locked Kobble, the built page and a test browser. A switch stood in for "this is the owner's browser", because no desktop browser can be opened here. The copy's own Kobble lets every browser press, so it only showed that the page opens without the bar and without errors.

- [x] Nothing about browsers is shown when you only look

  Checked on Signals, Settings, Planning, Docs, Factory and Shipping.

- [x] A tab that lost its permission: the press works at the first try

  Also with a double click: it was sent once more, not twice.

- [x] Kobble started again while the tab is open: the tab gets its permission back by itself

- [x] An unknown browser gets the line only after a press, and it goes once the browser is let in

  I fixed one case: on Signals, if something was typed when the browser was let in, the line stayed even after a press that worked. It now goes.

- [x] Text typed in "Add interviews or notes" survives the refusal and being let in, and is then sent

- [x] A script and the test browser are refused by the real check on this computer

- [x] Steered, headless, own-data-folder and agent-started browsers are refused; Edge, Chrome, Firefox and Brave paths are recognised on all three systems (tests)

- [ ] Brave, Safari, Chrome and cmux on a Mac, at `localhost` and `127.0.0.1`

  This computer has none of them. The Mac's new list of browsers and its signature check have never run on a Mac. After the upgrade, open Kobble as usual and press something.

- [ ] Windows: not tried on a computer with Windows

- [ ] A phone let in by the network's address: none at hand

## Choices the builder made
- **Flatpak and Snap browsers on Linux** still need the command, because Kobble cannot surely tell yours from one an agent started.
- **The line** appears wherever that page already shows a failed press. On Signals it has its own OK button.
- **After you let a browser in**, the page reloads to clear the line, unless something is typed.

## Worth knowing
- On Windows, a browser an agent started, whose parent program has already ended, can't be told apart from yours.
- The language buttons in Settings show nothing when a press is refused (#1319, already so before).
- A question sent in the support chat is lost when it is refused (#1320, the chat was not changed here).
- A Mac gap from before, where a script might pass for a browser, is #1318.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsignals%22%2C%22setUp%22%3A%22%22%7D -->
