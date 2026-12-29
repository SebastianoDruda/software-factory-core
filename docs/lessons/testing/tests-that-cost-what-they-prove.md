# Lessons on tests that cost what they prove

[Knowledge base](../../index.md) · [Lessons](../index.md) · [Testing](index.md)

**Type:** Reference · Answers: how do we think about a test, so that all of them stay quick?

1. **Which fault would only this test find?** None: don't write it, or remove
   it and name the test that finds the same fault.
2. **Ask the smallest part that knows the answer.** Twelve cases of a rule are
   twelve questions to its function, and one card through the whole line.
3. **Pay only for the question.** What comes before it is made once and copied
   (`inReview` in `merge-job-stage.ts`, `project` in `builder-stage.ts`).
4. **Slow means look, not delete, and not a longer limit.** Look at the
   processor time and at how many programs the test starts.

**Why:** [a test costs what it proves](../../decisions/1419-a-test-costs-what-it-proves.md).
