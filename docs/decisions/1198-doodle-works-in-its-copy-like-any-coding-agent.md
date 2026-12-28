---
status: accepted
date: 2026-12-28
decision-makers: the maintainer
---

# Doodle works in its copy like any coding agent, held by the computer's sandbox

[Knowledge base](../index.md) · [Decisions](index.md)

Supersedes the part of
[0080](0080-doodle-builds-the-prototype-itself.md) on Doodle's rights.

## Context and Problem Statement

Doodle could not time a slow command or read the project from its shell:
commands were allowed by name, the rest judged or refused. It planned cards
that had Bolt find out what it could have found out itself. How does Doodle do
whatever a coding agent would, while a hidden instruction on a web page or in
a customer's words still does no harm?

## Considered Options

- More commands on the list.
- Claude Code's own sandbox. It filters the network, needs `socat` on Linux,
  and a server started inside it cannot be opened from outside.
- No command judged, and the limits held around the shell by the computer:
  `bubblewrap` or `sandbox-exec` for Claude Code (through its shell prefix),
  the permission profile for Codex.

## Decision Outcome

Chosen: the last. Four things stay impossible:

1. **No push and no GitHub writing.** A push over the network is sent nowhere,
   no sign-in is there (`gh`, git's, SSH keys, the keyring), and the commands
   stay refused.
2. **No secret keys.** The `.env` files and the test accounts' keys are hidden.
3. **The real project is only read**, its branches and history too. Doodle
   writes its own copies and its own branches (`factory/<exploration>/`).
4. **An app it starts reaches the outside only as a prototype may**
   ([0993](0993-kobble-closes-the-copies-it-starts.md)). Doodle's own scripts
   start with `NODE_OPTIONS=` to reach out; `curl` and installs always can.

Everything else is free, waiting with `sleep` too.

### Consequences

- Good: a script cannot get round the limits, which a rule on a command's words
  could not stop.
- Bad: on Windows, and on Linux without `bubblewrap`, the computer cannot hold
  them: Doodle keeps the old list of commands there.
- Bad: what runs outside the shell's processes is not held, such as Docker.
- Bad: from a script, an app that is not a Node program can still reach out.
- A company has to do nothing. On Linux, installing `bubblewrap` gives Doodle
  the freedom.

### Confirmation

`packages/core/test/own-shell.test.ts`.
