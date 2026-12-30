# A healthy card is no longer blamed for another card's failing test

When cards are merged together and the group's tests fail, each card is now checked alone only with the failed tests it actually has. A card with none of them merges. Its build history says why.

![The demo's history: #922 and #923 failed together; alone, #923 has none of the failed tests and merges, and #922 is blamed for its own test](issue-1534-history.png)

- [x] Only the card with the failing test is sent to be mended

  I pressed Merge on a healthy card (#924), the card with a failing test (#922) and another healthy card (#923), one after another. #924 went ahead on its own, so #922 and #923 were tested together and failed. #923 then merged within seconds. Only #922 went to Bolt, who mended it, and it merged too.

  To see it: Factory → How it builds → History.

- [x] Two healthy cards grouped with one failing card both merge

  In the demo the group held one healthy card. The case with two is covered by the new test, which I ran.

- [x] The new tests fail without the fix and pass with it

  Both failed with the old code put back for a moment. With the fix, both test files pass (13 of 13).

- [x] No wrong "Main fails" card was made in the demo

**Different from the plan**

- A card with none of the failed tests still gets its record checks (such as docs and libraries). The plan would have skipped them, which could let a card at fault for one of those through.
- The plan expected the old code to sometimes file a wrong "Main fails" card. Build did not think it could and added no test for that. The same filter now covers the run on main too.
- One older test said its test file was on main but never put it there. Its setup is corrected; what it checks is unchanged.

The demo used real Claude once here, for Bolt's repair of #922.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%22%2C%22setUp%22%3A%22%22%7D -->
