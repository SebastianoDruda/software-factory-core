# One crash of Node in a test file no longer stops Kobble's upgrade

**What is different**

- Kobble's upgrade now runs a failed test file again alone, by the same rule as a card. If it passes, the upgrade goes on and pushes exactly the commit that was checked.
- It still stops when the file fails alone too, when any other check or git hook fails, when more than five files failed, or when the upgrade changed the failed file.
- Kobble's log says which file ran again and whether the upgrade went on ("Upgrade's test run again").
- When all tests first ran, they found a fault: with plain output (`NO_COLOR`), the hook runner marks a failed job with `✗` instead of `🥊`. The upgrade then would not have run the file again, and the sidebar would not have named a team's failed job. Both are fixed and tested in both styles.
- No screen changes, so there is no picture.
- It takes effect once this is released and Kobble runs that release.

**The crash itself: nothing changed**

- No setting reaches the part of libuv that aborts. `UV_USE_IO_URING=0` leaves all its io_uring rings in place (counted: 3 with it off, unset or on). Node has no option for it, and there is no newer Node 24 or libuv code.
- So there was nothing to compare with and without, and no load runs were made.
- Ten crash dumps on this computer (26 to 28 December) all show the same thing: Linux took the changes, then answered one of them with an error libuv does not expect. Why is not known. The lesson page now says so.

**Tried**

- [x] A project with the real lefthook hook, the real `software-factory verify` and real git: a test file that called `process.abort()` once did not stop the upgrade, and the pull request step ran (the code host was a stand-in).
- [x] The same with the file failing alone too, a failing linter job, six failed files, and a file the upgrade changed: each stopped it.
- [ ] A real upgrade of Kobble itself meeting the crash: not possible before a release.

**Not sure about**

- A crashed file's lines are missing from the coverage. If that alone drops coverage below Kobble's limit, the upgrade still stops, as a card does.
- No Backlog card is filed for the test in an upgrade (a card's checks file one). The log line stands in for it.
- Trying this added a few `node` SIGABRT lines to `coredumpctl list` around 13:00 on 28 December with no dump kept. They are mine, not real crashes. The tests now kill Node instead, so they add none.

Beside this card: `verify --near` crashes when a branch moves a file; it has its own card (#1233).
