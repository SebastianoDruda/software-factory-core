# Not ready: Doodle can switch its own protections off

**What happens:** on Claude Code, every command Doodle runs goes through a small script that holds the limits. The script lies in `/tmp`, and Doodle can write there. One ordinary command replaces it, and every command after that runs with no limits at all.

I tried it with the shell your code builds, around a throwaway project. The first try to change the project was refused (`Read-only file system`). Then one command inside the sandbox rewrote the script, and the next one changed the file and committed to the project's repository:

```
c79d851 by doodle
04a136c one
CHANGED-BY-DOODLE
```

So a hidden instruction on a web page could get all four protections out of the way. The script is written again at the next turn, but one turn is enough.

**What should happen:** nothing Doodle runs can change what holds its limits.

## Also found

- **A script can use your SSH key to sign in.** With `SSH_AUTH_SOCK` set to the agent's address, which is easy to find under `/run/user`, `ssh-add -l` inside the sandbox listed the key. That makes a push to GitHub over SSH possible. I did not try a push. The earlier page said this was blocked from scripts too.
- **It can talk to your system manager.** `systemctl --user` answers from inside, and `~/.config/systemd` is writable, so a service it writes could be started outside the sandbox. I did not go that far.
- **On Claude Code your whole home folder is writable**, apart from the project and the copies: `~/.claude`, `~/.bashrc`, `~/.gitconfig`, `~/.software-factory`. What is put there runs or counts outside the sandbox. On Codex only temporary folders, package caches and Doodle's own places are writable.

## For Build

1. Keep the folder `kobble-shells` read-only inside the sandbox, on both Claude Code and Codex (a Codex Doodle can write `/tmp` too).
2. Hide all of `/run/user/<id>`, and the SSH agent's address if it lies elsewhere.
3. Make Claude Code's sandbox like Codex's: read the computer, write only temporary folders, caches and Doodle's own places.
4. Test each one from inside the sandbox.

## What I tried

- [x] A direct command that changes the project's file is refused (Claude Code's shell)
- [ ] The four protections hold

  They don't, as above.
- [ ] Codex's sandbox against the same tries

  I did not run it. Items 2 and 1 should be tried there after the fix.
- [ ] Doodle in the app with the real AI: measuring a slow command, a card on the board, no card for a one-sentence answer

  I stopped at the holes above. Look at it again after the fix.
- [ ] macOS

  There is no Mac here.
