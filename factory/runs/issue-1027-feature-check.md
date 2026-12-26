# Feature check of card #1027

<!-- prettier-ignore-start -->

## Mimic tries what Bolt built, so Kobble has one tester

The step after All tests is now **Mimic tries it**. Mimic's face and name show while a card is tried, and the page it writes is Mimic's. **Try it** is only the button that opens a card's version. One short page on using an app like a person is read for both of Mimic's jobs.

### The extra comparison runs you asked for

I ran six more with the old instructions and six with the new, on the same code (#962 before its first check). **All three faults were found in 6 of 6 runs on both sides, so your bar is met.**

| Fault (runs that found it) | Before | New, first wording | New, final, set A | New, final, set B | Old, 6 more | New, 6 more |
| --- | --- | --- | --- | --- | --- | --- |
| Merge skips "merge anyway" | 2 of 3 | 3 of 3 | 2 of 3 | 2 of 3 | 6 of 6 | 6 of 6 |
| Merge during a Resolve is lost | 2 of 3 | 2 of 3 | 3 of 3 | 2 of 3 | 6 of 6 | 6 of 6 |
| Stop on a waiting merge does not hold | 2 of 3 | 3 of 3 | 0 of 3 | 2 of 3 | 6 of 6 | 6 of 6 |

The fourth fault, a double order on a persona's day, was found in 3 of 3 runs before and 3 of 3 after, also with the final wording. I did not run it again; its instructions have not changed since.

I had to rebuild the comparison script. Both sides of the new round found more than in the earlier rounds, so compare old with new within one round, not across rounds.

### Fixed while checking

- On a phone in German, the longer step name pushed Close off an opened card.
- A card built by an older Kobble showed every step as still to come.

### Noticed, not part of this card

- "Twice back to Build" on How it builds is English in every language.
- While Mimic tries a card on another computer, the line under the steps still says "Building on …".
- How it builds shows Kobble's own page even where a project has its own.
- The three #962 faults above look real and are worth a card.

In the demo project I made cards #921 to #924 and ran two persona tests; Testing is installed again and Bolt is off.

## Proof

It works as intended: all 13 promises proven.

1. The step after All tests is "Mimic tries it", a short sentence with Mimic as the one who does it, in English, Italian and German.
   - **Did:** Opened #920 and How it builds in all three languages at 1440 and 390 wide.
   - **Saw:** "Mimic tries it", "Mimic la prova", "Mimic probiert es aus", between All tests and the later steps. On a German phone the longer name pushed Close off the card's header; fixed, and Close is on screen at 338 to 370 of 390.
     ![](issue-1027-check-card-de-390.png)
     ![](issue-1027-check-card-it-390.png)
     ![](issue-1027-check-card-en-1440.png)
   - **Verdict:** Proven
2. Mimic's face and name are on the board and the opened card while it tries, and the page it writes is Mimic's, in Review and Done.
   - **Did:** Opened #920, #903 (Review) and #899 (Done) in en, it and de at both widths, and watched real cards #922 to #924 being tried.
   - **Mocked:** The demo's made-up cards stand in for cards in Review, Done and on another computer.
   - **Saw:** "Mimic is trying it" with its face; "Mimic's page", "La pagina di Mimic", "Mimics Seite"; the words on how much was proven unchanged. Nothing wider than the screen.
     ![](issue-1027-check-review-it-390.png)
     ![](issue-1027-check-review-en-1440.png)
     ![](issue-1027-check-done-de-390.png)
     ![](issue-1027-check-done-en-1440.png)
     ![](issue-1027-check-board-de-390.png)
   - **Verdict:** Proven
3. How it builds shows Mimic on that step, with its pages and tools.
   - **Did:** Opened How it builds and the step in en, it and de at both widths.
   - **Saw:** Mimic's face on the step, try-it with SKILL.md, docs/like-a-person.md, our-way.md and screens.md, and its tools.
     ![](issue-1027-check-flow-it-390.png)
   - **Verdict:** Proven
4. "Try it" is only the button a person presses.
   - **Did:** Read cards in Review in three languages and asked the real Sprocket who tries a card and what Try it does.
   - **Saw:** The button reads "Try it", "Provala", "Ausprobieren". Sprocket: "Mimic tries it. Mimic didn't build the card…" and "Try it is the button for you, on any card in Review."
     ![](issue-1027-check-review-en-1440.png)
   - **Verdict:** Proven
5. Mimic's description names both jobs, in the kobolds panel.
   - **Did:** Opened Your kobolds and Mimic in en, it and de at both widths.
   - **Saw:** "Tries what Bolt built before it is merged, and lives a few days in your app as one of your personas to tell what they ran into", and the same in Italian and German.
     ![](issue-1027-check-mimic-en-1440.png)
   - **Verdict:** Proven
6. A card and a test can run at the same time, and Mimic is shown at work in both.
   - **Did:** Started a persona test on Testing and a real card (#923) with the real AI.
   - **Saw:** The row of faces said "Mimic: Trying #923 and testing with a persona"; the panel said "Trying #923 Say what the shop sells in the README · Living a few days as Noah".
     ![](issue-1027-check-panel-en-390.png)
   - **Verdict:** Proven
7. The step works without the Testing extension.
   - **Did:** Removed Testing in Marketplace, built card #924 with the real AI, then installed Testing again.
   - **Saw:** No Testing page in the sidebar; #924 showed "Mimic is trying it" and the faces said "Mimic: Trying #924".
   - **Verdict:** Proven
8. An older card and an older run open as before; a project's own flow and own page for the step keep working.
   - **Did:** Gave #920 the older step name "Try it" and opened it; opened the run History; ran like-a-person.test.ts and mimic-tries.test.ts.
   - **Mocked:** The older Kobble's card is the demo card with its step name changed back for the check.
   - **Saw:** At first every step showed as to come; fixed with a test, and now four steps are done and "Mimic tries it" is now. History lists the runs. The tests keep a project's own SKILL.md and pages, and leave a project's own step called "Try it" alone.
     ![](issue-1027-check-older-name.png)
   - **Verdict:** Proven
9. With the real AI, nothing found in most runs on #962's code before is missed in most runs after.
   - **Did:** Six new runs with main's instructions and six with the branch's final ones on 34c87cb0, model sonnet, read-only with no app running, outside the copy, three of each at a time.
   - **Saw:** Skipped "merge anyway": old 6 of 6, new 6 of 6. Merge lost during a Resolve: 6 of 6, 6 of 6. Stop on a waiting merge: 6 of 6, 6 of 6. For example a new run said "Stop on a card that merges by itself and is waiting in line rebuilds it". Earlier rounds are in the table above.
   - **Verdict:** Proven
10. A hurried-person fault on a persona's day is still found.
   - **Did:** Not run again: the persona instructions are unchanged since the last check's runs with the final wording (git diff is empty for them).
   - **Mocked:** A small made-up shop instead of the demo's app, which has nothing to press twice.
   - **Saw:** The double order was found in 3 of 3 runs before and 3 of 3 after.
   - **Verdict:** Proven
11. The two jobs stay apart: a persona's day has nothing of a card or a plan in it.
   - **Did:** Ran packages/server/test/like-a-person.test.ts.
   - **Saw:** "has nothing of a card or a plan in it" passed: neither the shared page nor the day's text mentions a card or a plan.
   - **Verdict:** Proven
12. Mimic never builds, sees only the card, the change and the note, and may still fix a small thing; what decides a merge is unchanged.
   - **Did:** Read the branch's changes to the step and merge code and ran four-steps.test.ts and tested-once.test.ts.
   - **Saw:** try-step.ts and try-turn.ts are unchanged; the merge code changes only words and which step is reported. The tests pass (45 of 45 with the other card tests).
   - **Verdict:** Proven
13. The model for the step is the one used before, and the Mimic model setting says it is for Testing.
   - **Did:** Opened Settings, AI models.
   - **Saw:** "Lives a few days in the product on the Testing page. Trying a card uses Bolt's model."
     ![](issue-1027-check-models.png)
   - **Verdict:** Proven

## Next step

Your bar is met: in six more runs on each side, the old and new instructions both found all three faults every time. The screens were seen working, after two small faults were fixed.

<!-- software-factory:check {"promises":[{"promise":"The step after All tests is \"Mimic tries it\", a short sentence with Mimic as the one who does it, in English, Italian and German.","verdict":"proven","did":"Opened #920 and How it builds in all three languages at 1440 and 390 wide.","saw":"\"Mimic tries it\", \"Mimic la prova\", \"Mimic probiert es aus\", between All tests and the later steps. On a German phone the longer name pushed Close off the card's header; fixed, and Close is on screen at 338 to 370 of 390.","doubts":[1,2],"screenshots":["factory/runs/issue-1027-check-card-de-390.png","factory/runs/issue-1027-check-card-it-390.png","factory/runs/issue-1027-check-card-en-1440.png"]},{"promise":"Mimic's face and name are on the board and the opened card while it tries, and the page it writes is Mimic's, in Review and Done.","verdict":"proven","did":"Opened #920, #903 (Review) and #899 (Done) in en, it and de at both widths, and watched real cards #922 to #924 being tried.","saw":"\"Mimic is trying it\" with its face; \"Mimic's page\", \"La pagina di Mimic\", \"Mimics Seite\"; the words on how much was proven unchanged. Nothing wider than the screen.","mocked":"The demo's made-up cards stand in for cards in Review, Done and on another computer.","doubts":[1,2],"screenshots":["factory/runs/issue-1027-check-review-it-390.png","factory/runs/issue-1027-check-review-en-1440.png","factory/runs/issue-1027-check-done-de-390.png","factory/runs/issue-1027-check-done-en-1440.png","factory/runs/issue-1027-check-board-de-390.png"]},{"promise":"How it builds shows Mimic on that step, with its pages and tools.","verdict":"proven","did":"Opened How it builds and the step in en, it and de at both widths.","saw":"Mimic's face on the step, try-it with SKILL.md, docs/like-a-person.md, our-way.md and screens.md, and its tools.","doubts":[1,2],"screenshots":["factory/runs/issue-1027-check-flow-it-390.png"]},{"promise":"\"Try it\" is only the button a person presses.","verdict":"proven","did":"Read cards in Review in three languages and asked the real Sprocket who tries a card and what Try it does.","saw":"The button reads \"Try it\", \"Provala\", \"Ausprobieren\". Sprocket: \"Mimic tries it. Mimic didn't build the card…\" and \"Try it is the button for you, on any card in Review.\"","screenshots":["factory/runs/issue-1027-check-review-en-1440.png"]},{"promise":"Mimic's description names both jobs, in the kobolds panel.","verdict":"proven","did":"Opened Your kobolds and Mimic in en, it and de at both widths.","saw":"\"Tries what Bolt built before it is merged, and lives a few days in your app as one of your personas to tell what they ran into\", and the same in Italian and German.","doubts":[3],"screenshots":["factory/runs/issue-1027-check-mimic-en-1440.png"]},{"promise":"A card and a test can run at the same time, and Mimic is shown at work in both.","verdict":"proven","did":"Started a persona test on Testing and a real card (#923) with the real AI.","saw":"The row of faces said \"Mimic: Trying #923 and testing with a persona\"; the panel said \"Trying #923 Say what the shop sells in the README · Living a few days as Noah\".","screenshots":["factory/runs/issue-1027-check-panel-en-390.png"]},{"promise":"The step works without the Testing extension.","verdict":"proven","did":"Removed Testing in Marketplace, built card #924 with the real AI, then installed Testing again.","saw":"No Testing page in the sidebar; #924 showed \"Mimic is trying it\" and the faces said \"Mimic: Trying #924\".","doubts":[4]},{"promise":"An older card and an older run open as before; a project's own flow and own page for the step keep working.","verdict":"proven","did":"Gave #920 the older step name \"Try it\" and opened it; opened the run History; ran like-a-person.test.ts and mimic-tries.test.ts.","saw":"At first every step showed as to come; fixed with a test, and now four steps are done and \"Mimic tries it\" is now. History lists the runs. The tests keep a project's own SKILL.md and pages, and leave a project's own step called \"Try it\" alone.","mocked":"The older Kobble's card is the demo card with its step name changed back for the check.","doubts":[4],"screenshots":["factory/runs/issue-1027-check-older-name.png"]},{"promise":"With the real AI, nothing found in most runs on #962's code before is missed in most runs after.","verdict":"proven","did":"Six new runs with main's instructions and six with the branch's final ones on 34c87cb0, model sonnet, read-only with no app running, outside the copy, three of each at a time.","saw":"Skipped \"merge anyway\": old 6 of 6, new 6 of 6. Merge lost during a Resolve: 6 of 6, 6 of 6. Stop on a waiting merge: 6 of 6, 6 of 6. For example a new run said \"Stop on a card that merges by itself and is waiting in line rebuilds it\". Earlier rounds are in the table above.","doubts":[5]},{"promise":"A hurried-person fault on a persona's day is still found.","verdict":"proven","did":"Not run again: the persona instructions are unchanged since the last check's runs with the final wording (git diff is empty for them).","saw":"The double order was found in 3 of 3 runs before and 3 of 3 after.","mocked":"A small made-up shop instead of the demo's app, which has nothing to press twice.","doubts":[6]},{"promise":"The two jobs stay apart: a persona's day has nothing of a card or a plan in it.","verdict":"proven","did":"Ran packages/server/test/like-a-person.test.ts.","saw":"\"has nothing of a card or a plan in it\" passed: neither the shared page nor the day's text mentions a card or a plan."},{"promise":"Mimic never builds, sees only the card, the change and the note, and may still fix a small thing; what decides a merge is unchanged.","verdict":"proven","did":"Read the branch's changes to the step and merge code and ran four-steps.test.ts and tested-once.test.ts.","saw":"try-step.ts and try-turn.ts are unchanged; the merge code changes only words and which step is reported. The tests pass (45 of 45 with the other card tests)."},{"promise":"The model for the step is the one used before, and the Mimic model setting says it is for Testing.","verdict":"proven","did":"Opened Settings, AI models.","saw":"\"Lives a few days in the product on the Testing page. Trying a card uses Bolt's model.\"","screenshots":["factory/runs/issue-1027-check-models.png"]}],"next_step":{"answer":"ready","say":"Your bar is met: in six more runs on each side, the old and new instructions both found all three faults every time. The screens were seen working, after two small faults were fixed."},"try_it":{"open":"/factory?card=920"}} -->

<!-- prettier-ignore-end -->
