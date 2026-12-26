# Feature check of card #1069

<!-- prettier-ignore-start -->

## #1069 The Factory's docs rewritten: the answer first, short sections, checked against the code

The pages in `reference/features/factory/` are rewritten: each starts with the answer, uses short sections, and ends with "For agents" and "Why" where it has decisions. `check-docs` now hints at a paragraph over 70 words, and how a page is written is said in the how-to and the template.

The feature check corrected eight statements against the code (for one: the merge itself is asked only once, it is not retried), put back three statements of the old pages, and wrote "Bolt" where pages said "the builder".

## Proof

Not proven: promise 7.

1. A page answers its question in the first lines and reads quickly: answer, small diagram, short sections, 'For agents', 'Why'; agents by name.
   - **Did:** Put the rewritten pages into the copy's demo project, opened all 45 on the Docs page at phone width, and scanned their structure, diagram size and file names in sentences.
   - **Mocked:** The copy shows the demo project, so this project's pages were copied into its docs for the check and removed afterwards.
   - **Saw:** The pages start with a short answer, then a diagram of at most about six boxes, then short sections. No file names in sentences above 'For agents'. Leftover 'the builder' wording was changed to 'Bolt'.
     ![](issue-1069-check-merging.png)
     ![](issue-1069-check-factory.png)
   - **Verdict:** Proven
2. The pages say only what is true in the code today, including what happens when main moves.
   - **Did:** Three readers who did not write the pages compared old pages, new pages and code; corrected what they found; ran the 102 test files the pages name; compared the board's words with the running Factory page.
   - **Saw:** Eight inaccuracies found and corrected. All tests pass (four failed only because of this copy's own port settings and pass without them). The board shows To do, Building, Review, Done, Needs setup, How it builds and Auto-merge as the pages say. Not every flow was run live: the statements rest on the code and its tests.
     ![](issue-1069-check-board.png)
   - **Verdict:** Proven
3. Nothing true gets lost by accident; what was wrong or left out is listed.
   - **Did:** The same three readers looked for old statements missing from every new Factory page; read the pull request's list of corrections and omissions.
   - **Saw:** Three missing statements were found and put back: Sprocket sends the agreed answer, a session ends with everything it started, and package caches are never cleared. The list of what was corrected and left out is in the pull request text.
   - **Verdict:** Proven
4. Agents still find what they need: the new pages answer at least as many of twelve questions as the old ones.
   - **Did:** Wrote twelve new questions, including what happens when main moves, and had one real AI reader answer from the old pages and another from the new ones; graded them against the code.
   - **Saw:** Old pages: 6 full, 5 partial or wrong, 1 missing (for example 'Try it stops after an hour unused'). New pages: 11 full, 1 partial (that reader missed a sentence about AI settings that the page does have).
   - **Verdict:** Proven
5. check-docs passes, hints at a paragraph over 70 words without failing, and none is left in the Factory pages; how to write a page is in the how-to and the template.
   - **Did:** Ran the docs check from the source and the paragraph tests, counted long paragraphs across docs, and read the how-to and template changes.
   - **Saw:** The check passes. It prints 120 paragraph hints for other areas and none for the Factory pages. 3 of 3 paragraph tests pass. Both guides have the writing rules.
   - **Verdict:** Proven
6. Every diagram draws on the Docs page and is readable at phone width.
   - **Did:** Opened all 45 pages on the Docs page at 390 px and measured each diagram.
   - **Mocked:** The pages were copied into the demo project for the check.
   - **Saw:** All diagrams drew, at 89 to 100 percent of their size, none wider than the screen, with no console errors.
     ![](issue-1069-check-factory.png)
   - **Verdict:** Proven
7. The diagrams are readable on a real phone.
   - **Verdict:** Not proven: No real phone here; only a phone-sized browser window was used.
   - **Look at:** The diagrams on the Factory pages on your phone
   - **Try it:** Open the Docs page on a phone and go to Features, The Factory, Merging.
   - **Should see:** The diagram fits the screen and its words are readable without zooming.

## Feature check limited

No real phone here: the diagrams were checked only in a phone-sized browser window.

## Not checked

- Not every behaviour described was run live in Kobble; the statements were checked against the code and its tests.
- The check at the project's top level still uses the installed release, so it shows the new paragraph hint only after the next release.

## Next step

The pages were checked and read well at phone width, but nobody has looked at the diagrams on a real phone. If one is hard to read there, only that picture is affected.

<!-- software-factory:check {"promises":[{"promise":"A page answers its question in the first lines and reads quickly: answer, small diagram, short sections, 'For agents', 'Why'; agents by name.","verdict":"proven","did":"Put the rewritten pages into the copy's demo project, opened all 45 on the Docs page at phone width, and scanned their structure, diagram size and file names in sentences.","saw":"The pages start with a short answer, then a diagram of at most about six boxes, then short sections. No file names in sentences above 'For agents'. Leftover 'the builder' wording was changed to 'Bolt'.","mocked":"The copy shows the demo project, so this project's pages were copied into its docs for the check and removed afterwards.","doubts":[1],"screenshots":["factory/runs/issue-1069-check-merging.png","factory/runs/issue-1069-check-factory.png"]},{"promise":"The pages say only what is true in the code today, including what happens when main moves.","verdict":"proven","did":"Three readers who did not write the pages compared old pages, new pages and code; corrected what they found; ran the 102 test files the pages name; compared the board's words with the running Factory page.","saw":"Eight inaccuracies found and corrected. All tests pass (four failed only because of this copy's own port settings and pass without them). The board shows To do, Building, Review, Done, Needs setup, How it builds and Auto-merge as the pages say. Not every flow was run live: the statements rest on the code and its tests.","doubts":[3],"screenshots":["factory/runs/issue-1069-check-board.png"]},{"promise":"Nothing true gets lost by accident; what was wrong or left out is listed.","verdict":"proven","did":"The same three readers looked for old statements missing from every new Factory page; read the pull request's list of corrections and omissions.","saw":"Three missing statements were found and put back: Sprocket sends the agreed answer, a session ends with everything it started, and package caches are never cleared. The list of what was corrected and left out is in the pull request text."},{"promise":"Agents still find what they need: the new pages answer at least as many of twelve questions as the old ones.","verdict":"proven","did":"Wrote twelve new questions, including what happens when main moves, and had one real AI reader answer from the old pages and another from the new ones; graded them against the code.","saw":"Old pages: 6 full, 5 partial or wrong, 1 missing (for example 'Try it stops after an hour unused'). New pages: 11 full, 1 partial (that reader missed a sentence about AI settings that the page does have).","doubts":[4]},{"promise":"check-docs passes, hints at a paragraph over 70 words without failing, and none is left in the Factory pages; how to write a page is in the how-to and the template.","verdict":"proven","did":"Ran the docs check from the source and the paragraph tests, counted long paragraphs across docs, and read the how-to and template changes.","saw":"The check passes. It prints 120 paragraph hints for other areas and none for the Factory pages. 3 of 3 paragraph tests pass. Both guides have the writing rules."},{"promise":"Every diagram draws on the Docs page and is readable at phone width.","verdict":"proven","did":"Opened all 45 pages on the Docs page at 390 px and measured each diagram.","saw":"All diagrams drew, at 89 to 100 percent of their size, none wider than the screen, with no console errors.","mocked":"The pages were copied into the demo project for the check.","screenshots":["factory/runs/issue-1069-check-factory.png"]},{"promise":"The diagrams are readable on a real phone.","verdict":"not-proven","why":"No real phone here; only a phone-sized browser window was used.","doubts":[2],"look_at":"The diagrams on the Factory pages on your phone","try_it":"Open the Docs page on a phone and go to Features, The Factory, Merging.","should_see":"The diagram fits the screen and its words are readable without zooming."}],"limited":"No real phone here: the diagrams were checked only in a phone-sized browser window.","not_checked":["Not every behaviour described was run live in Kobble; the statements were checked against the code and its tests.","The check at the project's top level still uses the installed release, so it shows the new paragraph hint only after the next release."],"next_step":{"answer":"safe","say":"The pages were checked and read well at phone width, but nobody has looked at the diagrams on a real phone. If one is hard to read there, only that picture is affected."}} -->

<!-- prettier-ignore-end -->
