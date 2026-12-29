# Trying out a card never changes the settings of the team's own Kobble

A Kobble that is given its own settings folder now saves everything for this computer there: the language, the AI models, how many prototypes stay running and the note of which projects run. Before, it kept only the list of projects there. Your own Kobble names no folder, so nothing changes for it.

**The cause is corrected.** A test Kobble with its own folder, started without `SOFTWARE_FACTORY_HOME`, saved into the user folder's `.software-factory`. The new tests fail with the old code and pass now. They use made-up folders only. Whether the two runs back then changed your language can't be proven. This card doesn't touch the language set now. If it looks wrong, change it under Settings › This computer › Language.

- [x] A Kobble with its own folder saves the language and an AI model there, and a second folder stays untouched
  I ran the test against the old code (it failed) and the new code (it passes).
- [x] A Kobble started by a script, with neither setting, writes nothing in the (made-up) user folder
  Same: failed with the old code, passes now.
- [x] A card's copy without the setting uses the folder beside the copy; with neither, the computer's usual one
  By test.
- [x] A real Doodle session has a settings folder among the exploration's own copies, and Kobble commands run there
  Asked Doodle on the demo's "Guests cannot tell if the order went through": it reported `…-prototypes/X-3/.kobble-home`. I did not have Doodle change a setting there.
- [x] The list of prototypes does not show that settings folder as a prototype
  It did: `X-3 .KOBBLE-HOME` was listed. Fixed while trying, with a test. The same list no longer shows installed packages (`node_modules`).
- [x] Picking a language in the page still works
  German on the copy's demo, with a double press. It was still set in a second tab and after a restart, then I set it back.
- [~] Doodle's trial session without the closed shell (such as on a Mac)
  <!-- software-factory:needs mac -->
  A test checks what the session is told. Not run on a Mac.

![The language set to Italian in the copy's page](issue-1332-language.png)

## Good to know

- Doodle's and the Expert's sessions now see default settings (language, AI models) if they run a Kobble command, not yours.
- Build also had Kobble look for an earlier Codex conversation in its own folder, so the new folder doesn't lose it. Covered by a test; not tried with a real Codex.

## What stays open

- A script that removes both settings and names no folder still reaches your folder.
- The demo still carries an old `real-github.json` name over from your folder, once, if you have that file. It only reads it.

## Tried with

- The demo's made-up board stood in for GitHub.
- The copy has no `packages/server/.env` or `packages/dashboard/.env`, and no example of them. Nothing here needed them; an example file in each product would help.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsettings%2Fthis-computer%22%2C%22setUp%22%3A%22%22%7D -->
