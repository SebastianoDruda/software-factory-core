# A prototype's copy of the code

[Knowledge base](../../../../index.md) · [Reference](../../../index.md) · [Features](../../index.md) · [Prototypes](prototypes.md)

**Type:** Reference · Answers: which copy of the code does a prototype run in, and when is it taken away?

## What it does

- **Copies nobody needs any more are taken away**
  ([decision 0054](../../../../decisions/0054-unused-prototype-copies-are-taken-away.md),
  `packages/server/src/prototypes/upkeep.ts`). Each copy is a gigabyte or
  more. The factory looks when it starts and
  before a prototype is made or opened, at most once an hour (every five
  minutes while the disk has less than 10 GB free); so does the hub ([room on the disk](../../everywhere/disk-room.md)). A handed-off or
  dropped exploration's copies all go, as Hand off and Drop take them. Any
  other copy (an open exploration's, or a card's from
  `software-factory prototype #7`) goes once nobody used it for a while
  (Settings › Prototypes, "Take away an unused prototype's copy after", 14
  days; 0 keeps them), or after an hour unused while the disk is nearly
  full. A copy goes only with all on the code host (no changes, but
  `node_modules`), no program running in it, the factory not making or
  running it, and not locked; its branch stays, so opening it again makes
  the copy again, and its other files beside it stay but `<copy>.used`. A
  card's copy also goes with the builder's sweep once its pull request is
  merged. Each copy taken away, and what was freed, is logged.
- **A new copy comes with the project's installed packages.** When the
  factory makes a prototype's copy, it clones every `node_modules` folder of
  the project's checkout (the root's and each package's) into it,
  copy-on-write (`cp -c` on a Mac, `--reflink=always` on Linux): seconds,
  and no room on the disk until a file changes
  (`prototypes/packages.ts`). Each clone is made under a passing name and
  renamed when whole; a start or a build waits for one under way. Where the
  disk cannot clone, nothing is copied and the start installs as before. A
  start then only brings them up to the copy's own lock file (the guide
  says so), never installs everything from nothing, which took minutes per
  prototype. Kobble's own start (`scripts/kobble-prototype.mjs`) runs
  `npm install` whenever the packages were not installed from the copy's
  lock file yet: the project's checkout can be older than the copy.
- A version's copy starts from origin's base branch, or from this
  computer's own when the project has no origin yet (a new project, a demo
  copy).
- **A prototype starts on the newest main**: when the product's main moved
  on since its branch was cut, main is merged into the branch before the
  prototype starts or starts again, as the builder brings in main before
  its checks. It is a merge, never a rebase, so no version already shown
  changes its history; the merge is pushed like a version. It happens at
  the next start, never while Doodle builds or a persona tests the
  prototype (it is left for the next start, `main-catch-up.ts`). A merge
  that clashes is given up: the prototype starts on its branch as it is,
  and Doodle hears in one line that main could not be brought in; that main
  is not tried again until it moves on. Both are in the usage log
  (`main-brought-in`, `main-not-brought-in`;
  [decision 0035](../../../../decisions/0035-prototypes-start-on-the-newest-main.md)).
