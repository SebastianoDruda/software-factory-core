# Settings now says when Codex does not run, instead of asking to sign in

With a Codex that stops at once, Settings › AI models said "Sign in on this computer with codex login". Signing in could not help. It now says what is wrong and what to do.

**Before**, made to happen in the running product before any fix:

![Before: the Codex tile and the line under the models ask to sign in, although Codex does not run](issue-1480-before.png)

**After:**

![After: the tiles say Codex does not run, and the line says what to do](issue-1480-after.png)

![After, on a phone](issue-1480-phone.png)

| Codex | On the tile | Under the models |
|---|---|---|
| there, does not run | On this computer, but does not run | Codex does not run. Run codex --version in a terminal to see why. If it fails there too, install Codex again. Then reopen Settings. |
| not on this computer | Not on this computer | Install Codex and sign in, then reopen Settings. |
| not signed in | as before | as before |
| answers with an error | Sign-in status is unavailable | No Codex models were returned. Reopen Settings to try again. |

- [x] The fault happened in the running product before the fix
      A stand-in Codex that ends at once: both places asked to sign in.
- [x] A Codex that does not run says so, on a computer and a phone, in English, German and Italian
- [x] Not on this computer, signed out, and answering with an error each show the words in the table
      Tried on the computer view, in English.
- [x] After a repair, going back to the tab shows it at once
      I swapped in a working stand-in, switched to Updates and back: "Signed in on this computer", with its model.
- [x] Each of these failures leaves a line in Kobble's log
      Seen in the server's log, without anything Codex printed.
- [ ] A really broken Codex installation
      A stand-in program took its place, through a temporary line in the demo's start script that I took out again. The real Codex on this computer still answers, signed in.

**What turned out different from the plan**

- The plan's cause was right.
- #1475 was merged while I built this. It is brought in, and both fixes pass their tests together.
- Any answer without Codex models is looked up again on reopening, also "signed out" and "error". Both say to reopen Settings, so that has to work.
- The line for the docs went to the Settings page (`docs/features/everywhere/settings-and-updates.md`). The kobolds page is at its size limit.

**For companies:** new words in Settings, nothing to do. The core now also exports `CodexOutOfReach`, which the server uses to tell "missing" from "does not run".
