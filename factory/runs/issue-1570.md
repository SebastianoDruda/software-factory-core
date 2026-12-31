# A card on which nothing was built no longer passes as finished

**What is different**

- If Bolt asks you something, the question stays. A later "ready" in the same session is turned down.
- If Bolt says "ready" but changed nothing, Bolt is told once. If Bolt says it again, the card waits with a question that shows what Bolt wrote. Your answer starts Build again.
- "Nothing to do" still takes a card to Done.

**Seen in the running product before fixing**, with the real builder on two trial cards in the demo project:

- #921 (said "ready", built nothing) went to **Done** as "Nothing to change".
- #922 (asked, then said "ready") also went to **Done**, and the question was nowhere on the card.

**After the fix**, the same two trials:

- [x] A card with nothing built waits for you, with no later step and no pull request (#927)
  ![The question on the card](issue-1570-nothing-built.png)
- [x] Answering it starts Build again, and the card goes on to Review (#927)
- [x] A question followed by "ready" stays on the card (#928)
  ![The builder's own question is still there](issue-1570-question-stands.png)
- [x] After the reminder, "nothing to do" takes the card to Done (tested with a pretend builder only)

**Different from the plan**

- "Build passed 7 seconds after sync, before the builder started": I did not see this. In the trials Bolt's session ran inside the Build step, so I changed nothing there.
- I could not read the original card's log or Bolt's session (they are not in this copy), so which of the two gaps happened there is still a guess.
- Work that the git hooks refused to commit counts as built, so it is not reported as "nothing built".

**Tests**

- New: `nothing-built.test.ts`.
- Changed: three older tests had a pretend builder that said "ready" without building. They now build something, say "nothing to do" when told, or have Try it take the work out again.
- One test I did not touch (`merge-together`, "still not mergeable after about two minutes") timed out once in a large run and passed when run again.

**In the demo project:** trial cards #921, #922, #927 and #928. I moved #48 and #49 to Backlog so Bolt took only mine. Bolt is switched off again.

Nothing for a company to do when upgrading.
