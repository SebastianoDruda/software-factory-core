## A refused commit is fixed by whoever wrote it

When the git hooks refuse to commit what Bolt or Mimic left, that same session now gets the hooks' words and fixes it in its own turn. Before, nobody who could fix it was told, and it came back as red checks at the pull request.

**Why the checks passed and the commit was still refused.** All tests already commits and pushes through the hooks. Mimic writes after All tests, so its files met the hooks only when the factory committed them, and Mimic never heard of a refusal.

**Not what Sieve suggested.** Adding the hook's checks to the tests step would not see files written after it. So I changed the turn instead. How it builds now lists this under Build and Mimic tries it. A company has nothing to do.

**What I saw, with real git hooks and the whole build line, a pretend agent:**

- [x] A file the hook refuses, written by Bolt: fixed in Bolt's turn, no red checks, card in Review
- [x] The same written by Mimic: fixed in Mimic's turn, no red checks, card in Review
- [x] Without the fix, both cases go red for three rounds and the card is parked (the pretend agent never fixes anything in the checks rounds)
- [ ] A real agent acting on the message: not seen. The real AI could not be reached from this copy (connection refused), filed as its own card
- [ ] The very refusal from the report or from card #357: I could not tell which hook check it was

**Limits.** The session gets one try. What is still refused is reported by the checks, as before. A turn that ends with a question is left as it is.
