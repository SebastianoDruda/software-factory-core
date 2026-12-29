# Trying out a card never changes the settings of the team's own Kobble

A Kobble that is given its own settings folder now saves everything for this computer there: the language, the AI models, how many prototypes stay running and the note of which projects run. Before, it kept only the list of projects there.

**Reproduced before the fix,** with a made-up user folder, never the real one: a Kobble started with its own folder, without `SOFTWARE_FACTORY_HOME`, saved the language into that user's `.software-factory`. With the settings a card's session gets, it saved into the session's folder, so that protection already worked. Whether the two runs back then changed your language can no longer be proven. The fix does not touch the language set now; if it looks wrong, change it under Settings › This computer › Language.

- A test or script Kobble with its own folder writes nothing outside it.
- In a card's copy without the setting, the folder beside the copy is used, never yours.
- Doodle's and the Expert's trial sessions have a settings folder among the exploration's own copies.
- Your own Kobble names no folder, so nothing changes for it.

- [x] A Kobble with its own folder saves the language and an AI model there, and a second folder stays untouched
  New test, failed before the fix.
- [x] A Kobble started by a script, with neither setting, writes nothing in the (made-up) user folder
  New test, failed before the fix.
- [x] A card's copy without the setting uses the folder beside the copy; with neither, the computer's usual one
- [x] Doodle's trial session, closed shell: Kobble commands run there and save into the exploration's copies
  Tried for real on this computer with a small made-up project.
- [~] Doodle's trial session without the closed shell (such as on a Mac)
  Covered by a test of what the session is told. Not run on a Mac.
- [x] Picking a language in the page still works
  Tried on the copy's demo Kobble, saved in the demo's own folder, then set back.

![The language set to Italian in the copy's page](issue-1332-language.png)

## Found while building, beyond the plan

- Kobble looked for a Codex conversation in the session's settings folder. With the new folder, Doodle's and the Expert's earlier Codex conversations would have been lost where there is no closed shell. It now also looks in its own folder.

## What stays open

- A script that removes both settings and names no folder still reaches your folder.
- One thing still writes to your folder from a copy on purpose: the demo carries an old `real-github.json` name over, once, if you have that file. I left it.
- A Kobble command run inside Doodle's session now sees default settings (language, models), not yours.
