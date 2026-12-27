# An unreliable end-to-end test is now run again alone

**Before**, I saw it happen in this copy's running product. A test in `order.e2e-spec.ts` failed once and was never run again. The card went to Fix the checks.

![Before: the check of card #921 is followed by Fix the checks, with no second run](issue-1017-before.png)

**Now** the same test is run again alone, the card merges, and the test gets its own Backlog card.

![After: the Backlog card for the unreliable end-to-end test](issue-1017-after.png)

**What is different**

- [x] Test files ending in `-spec.` and `-test.` count, such as `app.e2e-spec.ts`.
- [x] The failures read must equal the runner's own count (Vitest, Jest, Playwright, Node). Otherwise the check stays red.
      A test that timed out in Node is counted as "cancelled", so that number is added in.
- [x] A type check, ESLint or Prettier failure beside a passing-alone test stays red. So do a test file that did not load and missed coverage.
- [x] A slow Jest file (`FAIL app.e2e-spec.ts (5.1 s)`) is now read too.
- [x] The page about unreliable tests says which names count, what stays red and that prefixed lines are not read.

**What a team has to do:** nothing.

**What I'm unsure about**

- A count alone cannot see a type error, so I also look for the marks of the usual tools. A failure from another tool, run side by side in one command without a prefix, is still not seen. The page says to use named parts for that.
- The Vitest and Node outputs were checked against the real runners. Jest and Playwright are not installed here, so their tests use output written from their known format.
- Two tests with exactly the same name in one Vitest file now keep the check red.

**How I tried it:** this copy's demo, with a temporary case that put a test failing only once on the demo's main. No AI ran. The temporary case is removed.
