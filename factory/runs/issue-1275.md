# Kobble no longer says your browser can't press

The bar at the top and its **Connect** button are gone. A press that is refused because a tab lost its permission now asks again and sends itself once more, and you see nothing.

**Please check one thing:** my first two test runs picked a language and may have left your own Kobble set to **Deutsch**. If so, change it back under Settings › This computer › Language. I did not write outside my copy to undo it.

A browser Kobble does not know sees this only after a press:

![The line, shown after a press in a browser Kobble does not know](issue-1275-unknown.png)

The same press once the tab is allowed again, without reloading:

![The press works at the first try and nothing about browsers is shown](issue-1275-pressed.png)

## The cause of your case
- A tab asked only once, when it loaded, so one "no" stayed until a reload.
- Your other guess (Connect writing the same key again, so the tab never hears of it) follows from how browsers work. I did not replay it: Connect is removed.

## What was tried
Tried on Linux with a real locked Kobble, the built page and a test browser. "The owner's browser" was stood in by a switch, because no real desktop browser can be opened here.

- [x] An unknown browser shows nothing on load, and the line only after a press
- [x] The permission gone and the tab not reloaded: the press works at the first try
- [x] Allowed through the command's link in a second tab: the first tab's line goes
- [x] Kobble started again while the tab is open: it asks again by itself
- [x] Two presses at once share one asking; another refusal is not sent again
- [x] The test browser is really refused by the computer's check
- [x] Steered, headless, own data folder and agent-started browsers are refused by the rule (tests)
- [ ] Brave, Safari, Chrome and cmux on a Mac, at `localhost` and `127.0.0.1`: this computer has none of them
- [ ] The Mac's new list of browsers and the signature check: written, not run on a Mac
- [ ] Windows: written, not tried on a computer with Windows
- [ ] A phone let in by the network's address: none at hand

## Choices I made
- **Flatpak and Snap browsers on Linux** still need the command. Kobble cannot surely tell yours from one an agent started; why is written in decision 1275.
- **Where the line appears** is wherever that page already shows a failed press. On Signals that bubble has its own OK button.
- **The line going away:** the page reloads once the browser is allowed, unless something is typed in a field. Then the line stays until your next press.

## What I'm unsure about
- On a Mac, first try after the upgrade: open Kobble as usual and press something. If it says it can't, the new list of browsers is the first place to look.
- On Windows, a browser an agent started, whose parent program has already ended, can't be told apart from yours.
- The Settings language buttons lose the message of a refused press (#1319, already so before).
- A Mac gap that was there before, where a script might pass for a browser, is card #1318.
