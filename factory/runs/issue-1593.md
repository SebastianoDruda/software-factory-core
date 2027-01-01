# The test of a command's memory and processor time holds on a busy Mac

Only the test changed, so there is nothing to see in the app. What the product measures and shows is as before.

## Made to happen first

- The old test, **as it was and with nothing faked**, failed on the 19th run in a row on this Mac (load about 38, macOS short of memory).
- With only `ps` answering 1.5 s late, as on a busy Mac, it failed after 95 s.

## Why it failed (two causes)

1. **The test ended its own measuring.** The first time it asked for the result, the looking stopped. If that look had not seen everything yet, waiting longer could not help. The plan thought this part was already right; it was not.
2. **macOS shrinks memory nobody touches.** A 200 MB block left alone showed as 36 MB after 2 s. The same block kept in use showed as 242 MB.

The run on the 19th attempt did not show what it had last seen (a second error covered it), so I can't say which of the two caused that one. Both are fixed.

## What changed in the test

- It notes every look itself, so it can wait as long as it needs.
- Its program keeps using the memory it holds.
- It asks for more than 100 MB of the 200 MB (the plan's choice).
- Its program now lives longer than the test waits.
- When it gives up, it says what it saw.

## Tried

- [x] The new test passes many times in a row on the busy, short-of-memory Mac: 30 of 30, then 20 of 20
- [x] It passes alone
- [x] It passes with `ps` answering 1.5 s late, and 20 s late
- [x] It still fails if only the shell is counted and not what it started (it saw 2 MB; then undone)
- [~] It passes while all tests run beside it
      I did not run all tests myself. The repeats ran beside the other work on this computer; all tests run before the merge.

## Beside this card

- The product has the same limit: on a Mac short of memory, "What a check costs" can read far too low. This is now card #1609 in Backlog.
- The failing run's version is not known: the report names none.
