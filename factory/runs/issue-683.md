# Lint on two threads: faster, but only just by a quarter

**What is different:** `npm run lint` in Kobble, the check of the code style rules, now uses two processor threads instead of one. It checks the same files by the same rules. Nothing new on any page, so there are no pictures. The kits, and the products built with them, are unchanged.

**For you to decide: is this gain enough to keep it?** The agreed plan keeps the change only if lint takes at least a quarter less time. I measured about 23 % on average and 25 % in the middle value, not the 40 % reported after building. It also needs about 3 GB more memory.

- **Merge** if about a quarter is good enough.
- **Send it back to be undone** if the quarter has to be clear.

I would merge only on a computer with memory to spare. This one had already filled 6 of its 7 GB of swap (memory moved to disk) while I tested.

## Timings

I ran one and two threads alternately on this 12-core computer, with a load of 21 to 35 (other work was running the whole time).

| `npm run lint`'s check | times, seconds | average | peak memory |
|---|---|---|---|
| one thread (before) | 147, 142, 141, 125, 143 | 140 | 3.8 to 4.1 GB |
| two threads (now) | 143, 116, 109, 91, 85, 104 | 108 | 6.8 to 7.2 GB |

Single runs gained anywhere from 3 % to 40 %. The earlier "40 %" compared runs made under very different loads. I corrected the figure in the code's comment. The first commit's message still says 40 %.

## What I tried

- [x] Lint still finds a fault put in on purpose

  I added two throwaway files where one calls the other's `async` function without waiting for it. `npm run lint` failed with exactly that one error. I removed the files afterwards.
- [x] The same files and rules are checked, with no cache

  Only `--concurrency 2` was added to the command.
- [ ] At least a quarter faster

  Borderline, see the table. To check it yourself, run `npm run lint`, then `npx eslint --max-warnings 0 packages *.mjs`, a few times each in turn.
- [ ] At least a quarter faster beside exactly two test runs

  I did not start test runs of my own. The load above came from other work, and I don't know how many test runs were in it.
- [ ] Faster on a quiet computer

  It was never quiet.
- [ ] No kit gains a quarter

  I did not repeat these timings. The builder's three runs per starter, each grown to about 500 files, gave: React web app 23 s before and 20 s after, NestJS backend 16 and 17 s, Expo app 26 and 24 s (averages).

## Also worth knowing

- **All tests** runs lint beside the tests. I did not time whether the tests now take longer; lint takes one more core and 3 GB more while they run.
- The plan says lint shares cores the way card #1163 shares them for tests. #1163 is not in main yet, so lint always uses two.
- The problem in the card's title (the same checks running twice) is not part of the agreed plan. #1163 covers it.
