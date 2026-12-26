# When a prototype runs

[Knowledge base](../../../../index.md) · [Reference](../../../index.md) · [Features](../../index.md) · [Prototypes](prototypes.md)

**Type:** Reference · Answers: when does a prototype run, stop and start again, and what does a failed start say?

## What it does

- **The prototypes of open explorations stay ready**
  ([decision 0028](../../../../decisions/0028-prototypes-stay-ready.md),
  `keeper.ts`). One keeps running once it is made, changed or opened,
  while its exploration is open; opening one never stops another. It stops
  when the exploration is handed off, dropped (its copy
  stays then), when nobody opened or changed it for a while (Settings ›
  Prototypes, "Stop an unused prototype after", 24 hours; 0 never), and
  with the factory. At most a few run at once (Settings › Prototypes,
  "Prototypes running at once", 3): when another starts, the one used
  longest ago stops, never one Doodle is at work on or a persona is
  testing. These settings are the computer's own
  (`general/settings/prototypes.env`). When the factory starts again, the open
  explorations' prototypes used most recently on this computer start again
  by themselves, within that number, in the background (when each was last
  used is kept beside its copy, `<copy>.used`). One that crashed after it
  had come up is started again by itself, once. Its [address](address.md)
  survives a restart.
- **A start that fails says why.** The last 40 lines its start command
  printed are kept with the run, and the first line that says what went
  wrong (an error with its name, such as `PluginError: Failed to resolve
plugin …`, before the package manager's own lines) is its reason
  (`start-errors.ts`). The prototype's card says how it runs, plainly:
  **Starting…** or **Doesn't start:** and the reason (nothing once it
  runs: its live screen shows it), with
  **Show more** (the lines it printed) and **Try again**; with the phone's
  QR code when there is a phone address. Doodle reads the prototypes that
  do not start, with their reason and last lines, at each turn, says what
  is wrong in plain words and offers to fix it.
- Opening an exploration starts its prototype by itself (the agreed one,
  otherwise the newest) when none runs, only where the project names a
  prototype start command (`canRun` on the exploration's page); without one
  nothing is started by itself, and **Start** works as usual ([the command that starts it](start-command.md)).
- The branch is pushed to origin once committed, so a teammate's computer
  opens it too; when it cannot be, the board says it is only on this
  computer. **Open** runs it with the product's prototype command, beside
  the others kept running; **Test** sends a persona to try it on that branch (a test of one day, [Testing](../../testing/testing.md)).
- When the app cannot be got to start, the prototype shows a calm grey box
  with the reason in plain words and **Try again**, which runs the starting
  steps once more. A kept start that stops coming up is noticed when the
  prototype starts, and worked out again, once.
