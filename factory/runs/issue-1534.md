# A healthy card is no longer blamed for another card's failing test

When cards are merged together and the group's tests fail, each card is now checked only with the failed tests it has. A card with none of them merges, and its history says "None of the tests that failed together are in this card."

- [x] Seen happening in the demo before the fix
  I pressed Merge on a healthy card (#921), a card with a failing test (#922) and another healthy card (#923). #922 and #923 were tested together, and #923 was sent to Bolt to mend, which started a real Claude session for nothing.
- [x] Fixed in the demo
  The same three again (#924, #925, #926): only #925 went to Bolt, and #926 merged within seconds with no Claude session.
- [x] Tests that fail without the fix
  A group of two healthy cards and one failing card, and a part naming a test file the copy does not have.
- [x] Lint, format, types and the near tests pass

**Different from the plan**

- A card with none of the failed tests still gets its own record checks (such as docs and libraries). Skipping them, as the plan said, could let a card at fault for one of those through.
- The plan expected the old code to sometimes file a wrong "Main fails" card. From reading the code I don't think it could, so I added no test for that. The same filter covers the run on main anyway.
- One older test said its test file was on main but never committed it there. I corrected its setup; what it checks is unchanged.

The demo used real Claude for the repairs (#922, #923 and #925).
