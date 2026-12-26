# Lessons on checks a branch adds

[Knowledge base](../../../index.md) · [Reference](../../index.md) · [Lessons](../index.md)

**Type:** Reference · Answers: why can a check that a branch adds to the core not run in the branch's own hooks?

- **The `software-factory` command here is the pinned release, not the
  branch's code.** A new check, or a new `check-docs --write`, does nothing
  through `npx` or the hooks until a release is pinned. Keep: run the
  branch's own with `node packages/server/bin/software-factory.ts`, as
  `scripts/verify-all.mjs` does for the docs.
- **The pinned size check judges a moved page as a new one.** A page that was
  already over 1,200 words is refused at its new path. Keep: before moving
  pages, split the long ones by subject, in a commit of their own, so that
  `git log --follow` still finds each page's history.
