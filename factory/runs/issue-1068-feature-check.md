# Feature check of card #1068

<!-- prettier-ignore-start -->

Docs is a new page in Kobble, under System. It shows the open project's `docs/` Markdown in up to six parts (Design, Features, How it's built, Guides, Decisions, Lessons), with a file tree, search (Ctrl K), Copy page, View Markdown and "On this page". In Kobble's own project the design guide's examples are drawn with the real components. In other projects they show as code. A field on the design pages starts an exploration with Doodle.

While trying it I fixed four small things: the colour swatches did not line up; Lessons cards showed the page's header line and raw Markdown links; How it's built listed the knowledge base's first page as "Index"; and the Italian search button wrapped onto two lines.

Try it opens the demo project's own short docs, where no examples are drawn. To see the drawn design guide, open Docs with Kobble itself as the project.

**Noticed**
- Doodle's renaming of an idea drops the "From the docs page …" line from the exploration's record. Doodle's conversation still knows the page.
- A copy cannot show the drawn examples unless Kobble's docs are copied into its demo project.
- The copy lacks `packages/dashboard/.env` and `packages/server/.env`, and there is no example file for either.

## Proof

It works as intended: all 19 promises proven.

1. Docs is in the sidebar under System with its own colour; its six parts open while one is read and close otherwise.
   - **Did:** Clicked Docs, then Features, then Home, on the running page.
   - **Saw:** A magenta Docs row under System with six parts under it while in Docs; on Home the parts were gone.
     ![](issue-1068-check-features.png)
     ![](issue-1068-check-merging.png)
   - **Verdict:** Proven
2. It shows the open project's own docs; a part with no pages isn't shown, and a folder nobody knows goes under How it's built.
   - **Did:** Opened Docs on the demo project's own docs, then with Kobble's docs copied into it. Ran the core's docs-parts test and the dashboard's docs test.
   - **Mocked:** Kobble's docs and package name copied into the demo project, then removed.
   - **Saw:** Demo docs: only Guides and Decisions in the sidebar. Kobble's docs: all six parts. The tests that sort folders into parts passed, unknown folders going to How it's built.
     ![](issue-1068-check-demo.png)
     ![](issue-1068-check-features.png)
   - **Verdict:** Proven
3. A project without docs says its docs are empty and what will be there.
   - **Did:** Moved the demo project's docs folder away and opened Docs.
   - **Saw:** 'The docs are empty. The project's pages appear here: how it looks, what it does, how it is built, and its decisions and lessons. They are the Markdown files in docs/.'
     ![](issue-1068-check-empty.png)
   - **Verdict:** Proven
4. The tree shows the open part's folder with page titles and counts; a folder's name opens its overview, the arrow only folds, and it stands still when a page opens.
   - **Did:** Opened Factory in the tree and picked Merging; scrolled the Decisions tree to 900 and picked a page; clicked the Reference folder's arrow and then its name.
   - **Saw:** Titles with the file path on hover, counts at the right, decisions newest first. The scroll stayed at 900. The arrow left the address alone; the name opened the Reference overview with Explanation still open.
     ![](issue-1068-check-merging.png)
     ![](issue-1068-check-decisions.png)
   - **Verdict:** Proven
5. The path above a page is clickable at each folder that has an overview.
   - **Did:** On Merging, clicked 'features' in docs / reference / features / factory / merging.md.
   - **Saw:** The Features overview opened.
     ![](issue-1068-check-merging.png)
   - **Verdict:** Proven
6. Search opens with Ctrl K or ⌘K, finds pages by title and question with the part at the right, and arrows and Enter pick.
   - **Did:** Pressed Ctrl K, typed 'merging', pressed down, up and Enter; pressed Meta+K; typed words that match nothing.
   - **Mocked:** A headless browser with the Meta key instead of a real Mac.
   - **Saw:** 'Merging' (Features) listed first, Enter opened it; Meta+K opened the same window; 'Nothing with these words.'
     ![](issue-1068-check-search.png)
   - **Verdict:** Proven
7. On this page lists the headings and marks the one being read; reading is large text with tables in a thin frame and no box around the page.
   - **Did:** On Merging, clicked the last heading; read How Kobble is built.
   - **Saw:** The clicked heading was marked and the address stayed. Large text and a framed table. Overviews have no list.
     ![](issue-1068-check-merging.png)
     ![](issue-1068-check-mermaid.png)
   - **Verdict:** Proven
8. Copy page copies the Markdown, View Markdown shows the file as written and becomes View page, and an example's code can be opened and copied.
   - **Did:** On Button: Code on the first example, Copy the code, Copy page, View Markdown, View page; read the clipboard.
   - **Saw:** The clipboard held '<Button>\n <Package />\n Release 1.4.3\n</Button>', then the page starting '# Button'. The raw file showed and the button said View page.
     ![](issue-1068-check-button.png)
   - **Verdict:** Proven
9. Mermaid diagrams are drawn.
   - **Did:** Opened How Kobble is built and scrolled to How they fit.
   - **Saw:** The flowchart was drawn, with its boxes, arrows and labels.
     ![](issue-1068-check-mermaid.png)
   - **Verdict:** Proven
10. All 13 components, 6 patterns and 3 foundations are drawn as real parts, with good and bad examples, each a small card with Good or Not and Code.
   - **Did:** Opened the Design overview, Button and Colours; opened every page; pressed Hand off in How it works.
   - **Saw:** A drawn tile for each component and pattern, and boxes for colours, movement and words; no broken example on any page. How it works went from press to working to '#12 is in To do'. The test 'every component, pattern and foundation is drawn, good and not' passed.
     ![](issue-1068-check-design.png)
     ![](issue-1068-check-button.png)
     ![](issue-1068-check-press-done.png)
     ![](issue-1068-check-colours.png)
   - **Verdict:** Proven
11. The overviews: Design; Features as five stages with kobolds then what is everywhere; How it's built as core and plugs; Decisions with number and date; Lessons and Guides as cards.
   - **Did:** Opened each part's overview.
   - **Saw:** Each is laid out as agreed. After the fix, Lessons cards show the lesson's first bold sentence.
     ![](issue-1068-check-features.png)
     ![](issue-1068-check-built.png)
     ![](issue-1068-check-decisions.png)
     ![](issue-1068-check-lessons.png)
     ![](issue-1068-check-guides.png)
   - **Verdict:** Proven
12. The field on design pages starts an exploration with Doodle that knows which page it came from.
   - **Did:** On Button typed 'Give the button a softer corner', pressed Draw it, then asked Doodle which page I had been on.
   - **Saw:** Doodle started working and asked how soft the corners should be. Asked about the page, Doodle said: 'You were on the Button page of the docs, docs/reference/ui/components/button.md.'
     ![](issue-1068-check-ask.png)
     ![](issue-1068-check-doodle.png)
   - **Verdict:** Proven
13. Another project's examples show as code, a block newer than Kobble shows as code, a project's script never runs, and a changed file shows without a restart.
   - **Did:** Added a script, an image with onerror, a javascript: link and an unknown Button example to button.md in the demo project; opened it under another package name and under Kobble's.
   - **Saw:** The new heading showed at once. Under another name every example was code. Under Kobble's, 18 examples were drawn and the unknown one was code. Nothing ran.
     ![](issue-1068-check-other-project.png)
   - **Verdict:** Proven
14. On a phone: search and Files at the top, Files opens the tree at the current page and closes on a pick, wide tables scroll by themselves, and the menu has Docs.
   - **Did:** At 390 px: opened Merging, pressed Files, picked The builder, searched 'button', looked at a wide table, opened the menu and picked Lessons.
   - **Mocked:** A 390 px window in a headless browser instead of a real phone or iPad.
   - **Saw:** The tree opened at Merging and closed on the pick; the table scrolled inside its frame and the page stayed 390 wide; the menu showed Docs with its parts and closed on the pick.
     ![](issue-1068-check-phone-page.png)
     ![](issue-1068-check-phone-files.png)
     ![](issue-1068-check-phone-table.png)
     ![](issue-1068-check-phone-menu.png)
   - **Verdict:** Proven
15. Every page of Kobble's docs opens on a wide screen and a phone without an error or sideways scrolling, and every link in them leads to a page.
   - **Did:** Opened all 366 pages in turn at 1440 and 390 px, collecting page errors and links.
   - **Mocked:** Kobble's docs copied into the demo project.
   - **Saw:** No missing title, broken example, overflow, page error or link to a missing page.
   - **Verdict:** Proven
16. A page that is gone says so and offers search.
   - **Did:** Opened /docs/read/reference/nothing/here.
   - **Saw:** 'That page is not there' with a Search docs button.
     ![](issue-1068-check-gone.png)
   - **Verdict:** Proven
17. The page's own words are in English, Italian and German; the docs stay as written.
   - **Did:** Opened Design, Button and search in German and Italian.
   - **Mocked:** The language answer was changed in the browser.
   - **Saw:** Sidebar, buttons, field and search were translated; page text stayed English.
     ![](issue-1068-check-design-de.png)
     ![](issue-1068-check-button-it.png)
   - **Verdict:** Proven
18. An example that no longer works fails the check, and so does a component without one; a path outside docs/ is refused, also through a link.
   - **Did:** Ran packages/dashboard/test/docs-examples.test.ts and packages/server/test/docs.test.ts.
   - **Saw:** Passed: 'an example that no longer fits its part is found', 'every component, pattern and foundation is drawn, good and not', 'a page that is gone, and a path outside docs/, are not there', 'a link out of docs/ is neither listed nor read'.
   - **Verdict:** Proven
19. The guide settles its three gaps, shows how often a component is used, and Docs is loaded only when opened.
   - **Did:** Read the Button page; checked that each path under See exists; watched requests on Home and then on opening Docs.
   - **Saw:** The rules say outline looks the same as ring and there is no red button; every named file exists; 'Used in 188 places'. Home asked for no Docs code; opening Docs did.
   - **Verdict:** Proven

## Not checked

- A real Mac, iPhone or iPad.
- Removing the Explorations extension and seeing the field gone.
- A built package of Kobble (the dev server was used).

<!-- software-factory:check {"promises":[{"promise":"Docs is in the sidebar under System with its own colour; its six parts open while one is read and close otherwise.","verdict":"proven","did":"Clicked Docs, then Features, then Home, on the running page.","saw":"A magenta Docs row under System with six parts under it while in Docs; on Home the parts were gone.","screenshots":["factory/runs/issue-1068-check-features.png","factory/runs/issue-1068-check-merging.png"]},{"promise":"It shows the open project's own docs; a part with no pages isn't shown, and a folder nobody knows goes under How it's built.","verdict":"proven","did":"Opened Docs on the demo project's own docs, then with Kobble's docs copied into it. Ran the core's docs-parts test and the dashboard's docs test.","saw":"Demo docs: only Guides and Decisions in the sidebar. Kobble's docs: all six parts. The tests that sort folders into parts passed, unknown folders going to How it's built.","mocked":"Kobble's docs and package name copied into the demo project, then removed.","screenshots":["factory/runs/issue-1068-check-demo.png","factory/runs/issue-1068-check-features.png"]},{"promise":"A project without docs says its docs are empty and what will be there.","verdict":"proven","did":"Moved the demo project's docs folder away and opened Docs.","saw":"'The docs are empty. The project's pages appear here: how it looks, what it does, how it is built, and its decisions and lessons. They are the Markdown files in docs/.'","doubts":[4],"screenshots":["factory/runs/issue-1068-check-empty.png"]},{"promise":"The tree shows the open part's folder with page titles and counts; a folder's name opens its overview, the arrow only folds, and it stands still when a page opens.","verdict":"proven","did":"Opened Factory in the tree and picked Merging; scrolled the Decisions tree to 900 and picked a page; clicked the Reference folder's arrow and then its name.","saw":"Titles with the file path on hover, counts at the right, decisions newest first. The scroll stayed at 900. The arrow left the address alone; the name opened the Reference overview with Explanation still open.","screenshots":["factory/runs/issue-1068-check-merging.png","factory/runs/issue-1068-check-decisions.png"]},{"promise":"The path above a page is clickable at each folder that has an overview.","verdict":"proven","did":"On Merging, clicked 'features' in docs / reference / features / factory / merging.md.","saw":"The Features overview opened.","screenshots":["factory/runs/issue-1068-check-merging.png"]},{"promise":"Search opens with Ctrl K or ⌘K, finds pages by title and question with the part at the right, and arrows and Enter pick.","verdict":"proven","did":"Pressed Ctrl K, typed 'merging', pressed down, up and Enter; pressed Meta+K; typed words that match nothing.","saw":"'Merging' (Features) listed first, Enter opened it; Meta+K opened the same window; 'Nothing with these words.'","mocked":"A headless browser with the Meta key instead of a real Mac.","doubts":[2],"screenshots":["factory/runs/issue-1068-check-search.png"]},{"promise":"On this page lists the headings and marks the one being read; reading is large text with tables in a thin frame and no box around the page.","verdict":"proven","did":"On Merging, clicked the last heading; read How Kobble is built.","saw":"The clicked heading was marked and the address stayed. Large text and a framed table. Overviews have no list.","screenshots":["factory/runs/issue-1068-check-merging.png","factory/runs/issue-1068-check-mermaid.png"]},{"promise":"Copy page copies the Markdown, View Markdown shows the file as written and becomes View page, and an example's code can be opened and copied.","verdict":"proven","did":"On Button: Code on the first example, Copy the code, Copy page, View Markdown, View page; read the clipboard.","saw":"The clipboard held '\u003cButton\u003e\\n  \u003cPackage /\u003e\\n  Release 1.4.3\\n\u003c/Button\u003e', then the page starting '# Button'. The raw file showed and the button said View page.","doubts":[1],"screenshots":["factory/runs/issue-1068-check-button.png"]},{"promise":"Mermaid diagrams are drawn.","verdict":"proven","did":"Opened How Kobble is built and scrolled to How they fit.","saw":"The flowchart was drawn, with its boxes, arrows and labels.","doubts":[3],"screenshots":["factory/runs/issue-1068-check-mermaid.png"]},{"promise":"All 13 components, 6 patterns and 3 foundations are drawn as real parts, with good and bad examples, each a small card with Good or Not and Code.","verdict":"proven","did":"Opened the Design overview, Button and Colours; opened every page; pressed Hand off in How it works.","saw":"A drawn tile for each component and pattern, and boxes for colours, movement and words; no broken example on any page. How it works went from press to working to '#12 is in To do'. The test 'every component, pattern and foundation is drawn, good and not' passed.","screenshots":["factory/runs/issue-1068-check-design.png","factory/runs/issue-1068-check-button.png","factory/runs/issue-1068-check-press-done.png","factory/runs/issue-1068-check-colours.png"]},{"promise":"The overviews: Design; Features as five stages with kobolds then what is everywhere; How it's built as core and plugs; Decisions with number and date; Lessons and Guides as cards.","verdict":"proven","did":"Opened each part's overview.","saw":"Each is laid out as agreed. After the fix, Lessons cards show the lesson's first bold sentence.","screenshots":["factory/runs/issue-1068-check-features.png","factory/runs/issue-1068-check-built.png","factory/runs/issue-1068-check-decisions.png","factory/runs/issue-1068-check-lessons.png","factory/runs/issue-1068-check-guides.png"]},{"promise":"The field on design pages starts an exploration with Doodle that knows which page it came from.","verdict":"proven","did":"On Button typed 'Give the button a softer corner', pressed Draw it, then asked Doodle which page I had been on.","saw":"Doodle started working and asked how soft the corners should be. Asked about the page, Doodle said: 'You were on the Button page of the docs, docs/reference/ui/components/button.md.'","screenshots":["factory/runs/issue-1068-check-ask.png","factory/runs/issue-1068-check-doodle.png"]},{"promise":"Another project's examples show as code, a block newer than Kobble shows as code, a project's script never runs, and a changed file shows without a restart.","verdict":"proven","did":"Added a script, an image with onerror, a javascript: link and an unknown Button example to button.md in the demo project; opened it under another package name and under Kobble's.","saw":"The new heading showed at once. Under another name every example was code. Under Kobble's, 18 examples were drawn and the unknown one was code. Nothing ran.","screenshots":["factory/runs/issue-1068-check-other-project.png"]},{"promise":"On a phone: search and Files at the top, Files opens the tree at the current page and closes on a pick, wide tables scroll by themselves, and the menu has Docs.","verdict":"proven","did":"At 390 px: opened Merging, pressed Files, picked The builder, searched 'button', looked at a wide table, opened the menu and picked Lessons.","saw":"The tree opened at Merging and closed on the pick; the table scrolled inside its frame and the page stayed 390 wide; the menu showed Docs with its parts and closed on the pick.","mocked":"A 390 px window in a headless browser instead of a real phone or iPad.","doubts":[2,5],"screenshots":["factory/runs/issue-1068-check-phone-page.png","factory/runs/issue-1068-check-phone-files.png","factory/runs/issue-1068-check-phone-table.png","factory/runs/issue-1068-check-phone-menu.png"]},{"promise":"Every page of Kobble's docs opens on a wide screen and a phone without an error or sideways scrolling, and every link in them leads to a page.","verdict":"proven","did":"Opened all 366 pages in turn at 1440 and 390 px, collecting page errors and links.","saw":"No missing title, broken example, overflow, page error or link to a missing page.","mocked":"Kobble's docs copied into the demo project."},{"promise":"A page that is gone says so and offers search.","verdict":"proven","did":"Opened /docs/read/reference/nothing/here.","saw":"'That page is not there' with a Search docs button.","screenshots":["factory/runs/issue-1068-check-gone.png"]},{"promise":"The page's own words are in English, Italian and German; the docs stay as written.","verdict":"proven","did":"Opened Design, Button and search in German and Italian.","saw":"Sidebar, buttons, field and search were translated; page text stayed English.","mocked":"The language answer was changed in the browser.","screenshots":["factory/runs/issue-1068-check-design-de.png","factory/runs/issue-1068-check-button-it.png"]},{"promise":"An example that no longer works fails the check, and so does a component without one; a path outside docs/ is refused, also through a link.","verdict":"proven","did":"Ran packages/dashboard/test/docs-examples.test.ts and packages/server/test/docs.test.ts.","saw":"Passed: 'an example that no longer fits its part is found', 'every component, pattern and foundation is drawn, good and not', 'a page that is gone, and a path outside docs/, are not there', 'a link out of docs/ is neither listed nor read'."},{"promise":"The guide settles its three gaps, shows how often a component is used, and Docs is loaded only when opened.","verdict":"proven","did":"Read the Button page; checked that each path under See exists; watched requests on Home and then on opening Docs.","saw":"The rules say outline looks the same as ring and there is no red button; every named file exists; 'Used in 188 places'. Home asked for no Docs code; opening Docs did."}],"not_checked":["A real Mac, iPhone or iPad.","Removing the Explorations extension and seeing the field gone.","A built package of Kobble (the dev server was used)."],"try_it":{"open":"/docs"}} -->

<!-- prettier-ignore-end -->
