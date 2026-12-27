# A long page can be moved again

The check that runs at each commit treated a moved file as a brand new one. So a page already over 1,200 words was refused as soon as it moved, even unchanged. It now compares the file with what it was at its old place. This covers renames and long code files too.

- [x] Seen happening before the fix: an untouched 1,402-word page moved with `git mv` in a trial project was refused
- [x] Five long pages moved a folder deeper, with their links at the top updated, commit cleanly through a git hook
- [x] A moved page that also grows is still refused
- [x] The refusal message now says that moving with `git mv` is fine, so an agent doesn't stop to ask
- [x] A test covers the move, and the knowledge base page about the limit says so
- [x] Format, types, repeated-code and layering checks, and lint on the two changed code files
- [ ] The full verify: it takes longer than a command may run in this step, so Kobble's own run covers it

**One choice to look at:** the line of links at the top of a page (where the page sits) gets longer when the page moves a folder deeper. For moved pages only, that line is not counted. Without this, such a move would still be refused.

**Limits**
- A moved file that is also mostly rewritten counts as new, so it must be within the limit.
- Projects get the fix when they upgrade to the release that carries it, and have nothing to do. Until this repository upgrades itself, its own commit hook still runs the old check (0.16.10).
