# Rolling out

[Knowledge base](../../../index.md) · [Reference](../../index.md) · [Features](../index.md)

**Type:** Reference · Answers: what happens to a release after it is shipped?

## What it does

What happens to a version once [Shipping](releases.md) made it.

- **Rolling out is GitHub's.** Workflows that run on the release or its tag
  are found by themselves, with no setup, and each shows as a step under its
  own name, read from GitHub every time (every ten seconds while one runs).
  A step is done only when GitHub says it succeeded. A failed one leaves the
  version released and the box says it is not on the server, with the last
  lines of the failed job, a link, and **Run again** where the sign-in may
  re-run it. A project without such a workflow has no such step. Kobble gets
  no server access or keys.
- **The project's own hook:** a `factory.json` that declares `release.after`
  has it run once the release is made, in a clean copy of the code at the
  release's tag (`<project>-factory-copies/release`, removed afterwards),
  told `FACTORY_VERSION`, `FACTORY_TAG` and `FACTORY_PROJECT`. Kobble's own
  hook refuses a tag whose `CORE_VERSION` is not `FACTORY_VERSION`. It is one
  more step, failed with its last lines and **Run again**
  ([decision 0061](../../../decisions/0061-a-project-hooks-into-its-releases.md)).
  Kobble's own factory publishes the core's package with it.

## Connecting a way you deploy already

A project that has a script or a described command for deploying can connect
it to Ship with one answer. Setting a deployment up is not Kobble's job: that
is done with Claude Code.

- **Only a press looks:** **Start** on the empty page, **Connect a script**
  under **What happens when you ship**, or **Try again**. Opening Shipping
  asks no kobold. Parcel only reads (`Read`, `Grep`, `Glob`); it never runs
  what it found.
- **Found:** one line under the next version says what it brings where, and
  asks **Yes** or **No**. A script that already goes live by itself (after
  every merge, say) is said so, with what changes.
- **Yes** makes a card in To do. It asks for `release.after` to run the
  command, which brings the released tag (`FACTORY_TAG`), checks that it
  arrived, fails when it did not, can run again and never runs twice at once.
- **No** changes nothing, and Parcel does not ask again by itself.
- **Nothing found:** one line says that Ship makes a version on GitHub, with
  **Copy a starting text** to set the rest up with Claude Code.
- **Never asked:** a project with `release.after`, or a workflow that runs on
  a release or on a pushed tag.
- **Kept:** the answer is in the shared memory
  (`factory/memory/taste/ship-and-deploy.md`), so another computer knows it;
  what a look found and that shipping was started stay on this computer
  (`factory/settings/release-connect.json`).
- Kobble gets no server access and holds no keys: the script uses the sign-in
  the computer has.
