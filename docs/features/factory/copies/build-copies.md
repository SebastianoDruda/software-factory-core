# Bolt's working copies: one per card

[Knowledge base](../../../index.md) · [Features](../../index.md) · [The Factory](../factory.md)

**Type:** Reference · Answers: where does Bolt work on a card, what happens to the work when it stops, and how does a copy get its installed packages without filling the disk?

Each card is built in a folder of its own,
`<project>-factory-copies/card-7` for card 7. When work on it stops, what is not
yet on its branch is saved where the code lives, so any computer can carry on.

```mermaid
flowchart TD
  build["Work on card-7"] --> stop["It stops"]
  stop --> save["Unpushed work is saved"]
  save --> next["Next build, any computer"]
  next --> back["The work is put back"]
```

## One folder per card

The folder is made from the card's branch when its build starts, and never
switched to another card. Only the factory that has the card works in it
([taking over a card](../cards/taking-over-a-card.md)). Each folder has its own
ports, test data and [settings](copy-settings.md).

## When work stops

This happens on a pause, a question, a failure, a usage limit, the end of the
work, and when Kobble closes (it waits up to 15 seconds).

The copy's commits not pushed and changes not committed, new files too, are
saved as one commit. It is not on any branch. What git ignores, settings files
and installed packages are never in it.

Saving uses only git, so it also works while GitHub's hourly limit is used up.

The next build of the card puts it back: the commits on the branch, the changes
uncommitted. The saved work goes once the branch has everything.

| When                                                              | What happens                                                                  |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| The branch moved on, or another way, since the work was saved     | The branch is used; the saved work is kept as `factory/issue-7-kept-<commit>` |
| Something else was saved since this folder last put back or wrote | It is not touched; the folder stays with its work, and the log says so        |
| The next build in that folder                                     | Starts from what is saved; what the folder held is kept the same way          |

The `-kept-` branches stay on this computer. `git ls-remote origin
'refs/kobble/*'` lists what is claimed and saved.

## A card picked up again

The card's page is on its branch, so a session goes on from what an earlier one
wrote. When its pull request is already open, Bolt is told you asked for a
change.

When the folder goes is on [when a copy's folder goes](folder-cleanup.md).

## Installed packages

The factory never clears the npm, uv or Docker caches.

A copy first takes its packages from the project's own folder, as a
copy-on-write clone that takes little disk. That needs all of these:

- the project's folder has the same lock file;
- what is installed there matches that lock file;
- the disk can clone.

Otherwise the copy runs `npm ci`. A card that changes the lock file installs its
own, and the project's folder and other copies stay as they are. Installed
packages never count as unsaved work, so a copy whose only change is its
packages can go.

## The tests' browser

A product's own Playwright tests need exactly the browser build their
Playwright names. The factory fetches it with the packages, and again when it
is gone ([one set of tools](../../everywhere/tool-set.md)).

## Code search in a new copy

A code search tool on your computer may not know a new copy. The factory
registers each copy with Gortex when your project is registered there, and
checks that it answers. Other tools are left alone, and agents read the files
directly.

## For agents

| What                       | Where (in `packages/server/src/extensions/factory/builder/` unless said)  |
| -------------------------- | ------------------------------------------------------------------------- |
| The folders                | `card-copies.ts`                                                          |
| Saving and putting back    | `saved-work.ts`, `saved-marks.ts`; core `copies/snapshot.ts`              |
| Packages                   | `install.ts`, `package-donors.ts`; `packages/server/src/copy-on-write.ts` |
| The tests' browser         | `packages/server/src/test-browser.ts`                                     |
| Gortex                     | `copy-tools.ts`                                                           |
| Changes, packages left out | `packages/server/src/copy-changes.ts`                                     |

- **Beside the card folders** sit the upgrade's `kobble-upgrade` and Sieve's
  `tryout`.
- **Saved work** is pushed to `refs/kobble/saved/issue-<n>`, made with an index
  of its own, so branch and copy stay as they are. A folder remembers what it
  put back or wrote last in `refs/worktree/kobble/saved`.
- **Gortex** is required when `FACTORY_GORTEX=1` is set as Kobble starts. Bolt
  gets the copy's repository name and a path-scoped query.
  Where Gortex is used, a copy that cannot be registered or does not answer
  stops the step.
- **Packages:** the lock file's hash is kept in
  `node_modules/.factory-installed`. A clone is made in a passing
  `.kobble-cloning/node_modules` and moved when whole. `.factory-prepared` is
  not taken: the copy builds its own. A leftover passing folder never stops the
  card. A check that finds a command missing installs with `npm ci`, never a
  clone. Workspaces work too: a folder's packages are those of the nearest lock
  file above it.
- **Packages and git:** commits and saved work leave `node_modules` out, also
  where a project's git tracks a link by that name.

Checked by tests: `saved-work.test.ts`, `one-card-one-owner.test.ts`,
`builder.test.ts`, `install-clone.test.ts`, `copy-changes.test.ts` and
`factory-readiness.test.ts`, with real git and stand-in computers. Not seen: two
real computers, GitHub's handling of these refs, and a disk that cannot clone.

**Why:** [one card, one owner, one folder](../../../decisions/0108-one-card-one-owner-one-folder.md).
