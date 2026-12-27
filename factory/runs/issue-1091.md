## A refused commit is fixed by whoever wrote it

When the git hooks refuse to commit what Bolt or Mimic left, that same session now gets the hooks' words and fixes it in its own turn. Before, nobody who could fix it was told, and it came back as red checks at the pull request.

**Why the checks passed and the commit was still refused.** All tests already commits and pushes through the hooks. Mimic writes after All tests, so its files met the hooks only when the factory committed them, and Mimic never heard of a refusal.

**Not what Sieve suggested.** Adding the hook's checks to the tests step would not see files written after it. So I changed the turn instead. The How it builds page lists this under Build and Mimic tries it. A company has nothing to do.

**What I saw, with real git hooks and the whole build line, a pretend agent:**

- [x] A file the hook refuses, written by Bolt: fixed in Bolt's turn, no red checks, card in Review
- [x] The same written by Mimic: fixed in Mimic's turn, no red checks, card in Review
- [x] Without the fix, both cases go red for three rounds and the card is parked (the pretend agent never fixes anything in the checks rounds)
- [x] After bringing in the latest main, both cases still pass
- [ ] A real agent acting on the message: not seen. The real AI could not be reached from this copy (connection refused), filed as #1186
- [ ] The very refusal from the report or from card #357: I could not tell which hook check it was
- [ ] The two new lines on the How it builds page: not seen on screen
    The copy's Kobble server did not answer within 60 seconds, so the page could not open. The server's code loads without errors; why it did not answer I don't know.

**Limits.** The session gets one try. What is still refused is reported by the checks, as before. A turn that ends with a question is left as it is.

## The red tests before the pull request

Many test files failed at start with "No free copy places": other cards' full test runs held all the places at that moment. A test file now waits up to five minutes for a place instead of failing. Card #1017 brought the same wait to main, and both are now one. This changes only the tests' setup, not what any test checks.

- [x] Every test file passed, run in batches because the whole suite takes longer than one command may run here. Lint, types, formatting and the other checks I ran passed too (before main was brought in)
- [ ] The full run with its coverage limits in one go: left to the factory
