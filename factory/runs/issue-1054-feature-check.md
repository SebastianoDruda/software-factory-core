# Feature check of card #1054

<!-- prettier-ignore-start -->

A running app's card now has a **Full screen** button. It opens the app large with the talk beside it, on the product's real backend; only what is new is mocked, and the bar lists what that is. Mocks are files in the prototype's copy, and Bolt gets the list with the card.

Checked in the running product with the real Doodle and Bolt. The demo Shop had no backend, so a small one was added to the demo project. Doodle's three wishes:

| Wish | About | What Doodle did |
| --- | --- | --- |
| A note on each tool | 3 min | Mocked saving it, and listed that the real backend doesn't keep it |
| A weekend price | 1 min | Built it in the backend with a test, no mock |
| Sold out, and the old count follows | 2 min | The count follows; the mark is mocked and was listed |

Bolt then took the handed-off card, built the mocked requests into the backend and deleted both mock files. It was stopped before its own checks. A test for live updates through the mock server was added.

## Proof

Not proven: promises 21, 22, 23.

1. One press on Full screen on the card opens the running app large with the talk beside it; it replaces Bigger only for a running app.
   - **Did:** Pressed Full screen on the X-7 card and on the running-app card in the Board gallery, and looked at the other gallery cards.
   - **Saw:** The view filled the page with the talk on the right and no exploration bar. The other cards still had Bigger. A card whose app was not running (X-1) still showed Start.
     ![](issue-1054-check-full-working.png)
     ![](issue-1054-check-start.png)
     ![](issue-1054-check-gallery.png)
   - **Verdict:** Proven
2. What is shown can be switched on the card and in full screen, both stay the same, and in full screen it is one menu with an icon, name and a line each.
   - **Did:** Picked First visit in the full screen menu, left, read the card's row, opened full screen again. Opened the menu on a card with eight addresses.
   - **Saw:** The card showed First visit pressed and full screen reopened on First visit. The menu showed an icon, name and line for each, and long names wrapped cleanly.
     ![](issue-1054-check-days.png)
     ![](issue-1054-check-board.png)
     ![](issue-1054-check-eight.png)
   - **Verdict:** Proven
3. The bar has leave, title, version, what Doodle is doing, the mocked list, what is shown, sizes, Start over, new tab and Hide talk, each looking like what it does; Escape or the icon leaves.
   - **Did:** Used each control in full screen; pressed Escape once right after opening.
   - **Saw:** All were there in the agreed order, with a dashed '2 mocked', a coloured view icon, a size switch and quiet icons. Escape left the view. The new tab opened the app.
     ![](issue-1054-check-mocked.png)
   - **Verdict:** Proven
4. Doodle says what it is changing while it works and how it is when done, and the bar keeps its height.
   - **Did:** Watched full screen while the real Doodle built.
   - **Saw:** 'Adding a note to each tool', then 'Each tool can carry a note now.', later gone. A long line was cut with dots. The bar measured 45 px before and during Start over.
     ![](issue-1054-check-full-working.png)
     ![](issue-1054-check-mocked.png)
     ![](issue-1054-check-starting.png)
   - **Verdict:** Proven
5. The screen size starts filling the window; Phone, Tablet (1024 wide), Laptop and Desktop are drawn as their devices and shrunk to fit.
   - **Did:** Tapped each size.
   - **Saw:** Phone with a status bar above the app, a tablet lying on its side, a laptop with its base, a desktop on its stand, each whole inside the window.
     ![](issue-1054-check-phone.png)
     ![](issue-1054-check-tablet.png)
     ![](issue-1054-check-laptop.png)
     ![](issue-1054-check-desktop.png)
   - **Verdict:** Proven
6. Start over keeps the view open, shows that it is starting, and clears what the mocks remembered.
   - **Did:** Saved the note 'Blade is loose', then pressed Start over.
   - **Saw:** The view stayed, with 'Starting over' and 'Starting the prototype', then 'Started over'; the note was gone.
     ![](issue-1054-check-starting.png)
     ![](issue-1054-check-hidden.png)
   - **Verdict:** Proven
7. Hide talk gives the app the whole width, Show talk brings it back, and a waiting question shows on that button.
   - **Did:** Hid and showed the talk; asked Doodle for one question with two choices and hid the talk.
   - **Saw:** The app took the whole width. A dot appeared on Show talk, named 'Doodle has a question'; Doodle had asked 'Should a sold-out tool be greyed out or hidden?'
     ![](issue-1054-check-hidden.png)
     ![](issue-1054-check-question.png)
   - **Verdict:** Proven
8. Going back one version works from the bar, then the version come from is offered, and the right mocks come back with each version.
   - **Did:** Stepped from version 2 to 1 and forward again; later from the sold-out version back to 2.
   - **Saw:** Version 1 had no price and offered the newer version, which brought it back. The sold-out version listed 3 mocked; version 2 listed 2 and had no sold-out button.
     ![](issue-1054-check-back.png)
     ![](issue-1054-check-back2.png)
   - **Verdict:** Proven
9. On a phone it opens with the talk hidden, without screen size and new tab.
   - **Did:** Opened full screen with the browser 390 wide.
   - **Saw:** The app filled the width; the bar had leave, version, what is shown, Start over and Show talk, with no sideways scrolling.
     ![](issue-1054-check-narrow.png)
   - **Verdict:** Proven
10. The words are there in English, Italian and German.
   - **Did:** Opened the view with the browser set to Italian, then German, with the mocked list open.
   - **Saw:** '3 simulate' and 'Tutto il resto è la vostra app vera.'; '3 simuliert' and 'Alles andere ist eure echte App.' Doodle's own lines and mock names are in the language of the talk (English).
     ![](issue-1054-check-it.png)
     ![](issue-1054-check-de.png)
   - **Verdict:** Proven
11. The prototype runs on the product's real backend in the copy; only requests it doesn't know are mocked, a mock can add to a real answer, and requests made on a server are seen too.
   - **Did:** Opened the Shop on the added backend, saved a note; ran the mock tests (prototype-mocks.test.ts).
   - **Mocked:** A small backend of my own in the demo project; the demo Shop has none.
   - **Saw:** The app showed the backend's own tools named '(real)', with the saved note added to them. Tests passed: a known request reaches the backend, a field is added to a real answer, a request with no browser sees it.
     ![](issue-1054-check-mocked.png)
   - **Verdict:** Proven
12. A mock remembers after a reload, after Doodle's next change and after Kobble restarts.
   - **Did:** Saved a note and reloaded; marked a tool sold out and restarted Kobble's server; ran prototype-mocks.test.ts, which rewrites a mock file after saving.
   - **Saw:** The note was there after the reload and the count still said '2 items' after the restart. The test showed the saved value still there after the mock changed.
     ![](issue-1054-check-restarted.png)
   - **Verdict:** Proven
13. It says in plain words what is mocked, from the mocks themselves; with nothing mocked there is no button; what would leave the computer is on the same list.
   - **Did:** Opened the list, compared it with the copy's mock files, looked at a prototype with none; ran the list test.
   - **Saw:** 'Everything else is your real app.', 'Tools with their notes' and 'Saving a note', one per file. No button on the gallery's app. The test lists a name-only mock as staying made up, and an unreadable file by its name.
     ![](issue-1054-check-list.png)
     ![](issue-1054-check-eight.png)
   - **Verdict:** Proven
14. A backend that isn't running says so and is never quietly mocked.
   - **Did:** Made the demo backend not start, then pressed Start over.
   - **Saw:** 'The data could not be loaded. The backend isn't running.'
     ![](issue-1054-check-dead.png)
   - **Verdict:** Proven
15. A product with no backend is mocked completely and the list says 'The whole backend'.
   - **Did:** Started the Shop without telling it about a backend and opened the list.
   - **Saw:** The first entry was 'The whole backend: Everything the app reads and saves is made up here.'
     ![](issue-1054-check-whole.png)
   - **Verdict:** Proven
16. An answer that is itself being tried is built for real in the copy, not mocked.
   - **Did:** Asked the real Doodle for a weekend price with a discount for one tool.
   - **Saw:** 16, 16 and 12 euros. Doodle said they were 'worked out by the backend in the copy, with a test'; no mock was added.
     ![](issue-1054-check-price.png)
   - **Verdict:** Proven
17. When an old part of the product has to use the new data, it is built for real or the list says it doesn't know it yet.
   - **Did:** Asked Doodle for sold out, with the old count only counting what can be had, then marked a tool.
   - **Saw:** The count fell from '3 items' to '2 items'. The list said the real backend does not keep a sold-out mark yet.
     ![](issue-1054-check-soldout.png)
     ![](issue-1054-check-it.png)
   - **Verdict:** Proven
18. Bolt gets the list with the plan, builds each mocked request for real, and can't finish while a mock is left.
   - **Did:** Handed X-7 off as #916, read the card, switched Bolt on, inspected its copy and called the backend it wrote; ran prototype-mocks-build.test.ts. Switched Bolt off before the card was done.
   - **Saw:** The card listed both mocks and 'git merge proto/X-7-a'. Bolt's copy had both mock files deleted and the requests in backend.mjs, which saved a note and a sold-out mark. The test shows the check refusing while a mock is left.
     ![](issue-1054-check-bolt.png)
   - **Verdict:** Proven
19. The React starter's own new lines run a freshly made product on its real backend.
   - **Did:** Compared the demo Shop, made from this branch's starter, with the starter, and ran it on a real backend.
   - **Saw:** The start script and settings are the starter's own (only the app's name differs), and it showed the backend's data.
   - **Verdict:** Proven
20. Live updates (a WebSocket) pass through the mock server to the backend.
   - **Did:** Added and ran 'a websocket passes on to the real backend' in packages/server/test/prototype-mocks.test.ts.
   - **Saw:** The backend received the upgrade and its answer came back through the mock server.
   - **Verdict:** Proven
21. By hand on Coval: one real change, tried from full screen to the plan.
   - **Verdict:** Not proven: Coval is not in this copy.
   - **Look at:** One real change on Coval, from Full screen to the plan
   - **Try it:** Set Coval's prototype start to use the mocks, ask Doodle for one real change, open Full screen, then send it to be built.
   - **Should see:** Coval's own data, the new part listed under 'mocked', and the same list on the card for Bolt.
22. The Expo starter runs on a real backend, also on a phone, and a phone app starts in its phone.
   - **Verdict:** Not proven: There is no Expo app or phone here; only the starting-size rule has a test.
   - **Look at:** An Expo app's prototype, in full screen and on your phone
   - **Try it:** In an Expo project with a backend, start a prototype, press Full screen, then open it on your phone.
   - **Should see:** It starts drawn as a phone, shows the real backend's data, and the phone shows the same.
23. Where app and backend are one program, Doodle builds the request in the copy and marks it on the list.
   - **Verdict:** Not proven: The demo has no product that is one program, and I did not make one; only the listing of a mark has a test.
   - **Look at:** The mocked list on a product whose app and backend are one program
   - **Try it:** On Kobble itself, ask Doodle for something new that gets saved, open Full screen and press 'mocked'.
   - **Should see:** The new thing works and is on the list.

## Feature check limited

Coval, an Expo app with a phone, and a product that is one program were not available in this copy, so those three were not tried.

## Not checked

- Noticed: after one step back and forward again, the next change was numbered version 5, not 3.
- Noticed: in the demo project Doodle twice said the factory's own page check could not start its browser.

## Next step

Full screen, the mocks and their list worked here on a small test shop. Nobody has tried it on Coval, on a phone app, or on a product whose app and backend are one program; there something new could be missing from the mocked list.

<!-- software-factory:check {"promises":[{"promise":"One press on Full screen on the card opens the running app large with the talk beside it; it replaces Bigger only for a running app.","verdict":"proven","did":"Pressed Full screen on the X-7 card and on the running-app card in the Board gallery, and looked at the other gallery cards.","saw":"The view filled the page with the talk on the right and no exploration bar. The other cards still had Bigger. A card whose app was not running (X-1) still showed Start.","screenshots":["factory/runs/issue-1054-check-full-working.png","factory/runs/issue-1054-check-start.png","factory/runs/issue-1054-check-gallery.png"]},{"promise":"What is shown can be switched on the card and in full screen, both stay the same, and in full screen it is one menu with an icon, name and a line each.","verdict":"proven","did":"Picked First visit in the full screen menu, left, read the card's row, opened full screen again. Opened the menu on a card with eight addresses.","saw":"The card showed First visit pressed and full screen reopened on First visit. The menu showed an icon, name and line for each, and long names wrapped cleanly.","screenshots":["factory/runs/issue-1054-check-days.png","factory/runs/issue-1054-check-board.png","factory/runs/issue-1054-check-eight.png"]},{"promise":"The bar has leave, title, version, what Doodle is doing, the mocked list, what is shown, sizes, Start over, new tab and Hide talk, each looking like what it does; Escape or the icon leaves.","verdict":"proven","did":"Used each control in full screen; pressed Escape once right after opening.","saw":"All were there in the agreed order, with a dashed '2 mocked', a coloured view icon, a size switch and quiet icons. Escape left the view. The new tab opened the app.","screenshots":["factory/runs/issue-1054-check-mocked.png"]},{"promise":"Doodle says what it is changing while it works and how it is when done, and the bar keeps its height.","verdict":"proven","did":"Watched full screen while the real Doodle built.","saw":"'Adding a note to each tool', then 'Each tool can carry a note now.', later gone. A long line was cut with dots. The bar measured 45 px before and during Start over.","screenshots":["factory/runs/issue-1054-check-full-working.png","factory/runs/issue-1054-check-mocked.png","factory/runs/issue-1054-check-starting.png"]},{"promise":"The screen size starts filling the window; Phone, Tablet (1024 wide), Laptop and Desktop are drawn as their devices and shrunk to fit.","verdict":"proven","did":"Tapped each size.","saw":"Phone with a status bar above the app, a tablet lying on its side, a laptop with its base, a desktop on its stand, each whole inside the window.","screenshots":["factory/runs/issue-1054-check-phone.png","factory/runs/issue-1054-check-tablet.png","factory/runs/issue-1054-check-laptop.png","factory/runs/issue-1054-check-desktop.png"]},{"promise":"Start over keeps the view open, shows that it is starting, and clears what the mocks remembered.","verdict":"proven","did":"Saved the note 'Blade is loose', then pressed Start over.","saw":"The view stayed, with 'Starting over' and 'Starting the prototype', then 'Started over'; the note was gone.","screenshots":["factory/runs/issue-1054-check-starting.png","factory/runs/issue-1054-check-hidden.png"]},{"promise":"Hide talk gives the app the whole width, Show talk brings it back, and a waiting question shows on that button.","verdict":"proven","did":"Hid and showed the talk; asked Doodle for one question with two choices and hid the talk.","saw":"The app took the whole width. A dot appeared on Show talk, named 'Doodle has a question'; Doodle had asked 'Should a sold-out tool be greyed out or hidden?'","screenshots":["factory/runs/issue-1054-check-hidden.png","factory/runs/issue-1054-check-question.png"]},{"promise":"Going back one version works from the bar, then the version come from is offered, and the right mocks come back with each version.","verdict":"proven","did":"Stepped from version 2 to 1 and forward again; later from the sold-out version back to 2.","saw":"Version 1 had no price and offered the newer version, which brought it back. The sold-out version listed 3 mocked; version 2 listed 2 and had no sold-out button.","screenshots":["factory/runs/issue-1054-check-back.png","factory/runs/issue-1054-check-back2.png"]},{"promise":"On a phone it opens with the talk hidden, without screen size and new tab.","verdict":"proven","did":"Opened full screen with the browser 390 wide.","saw":"The app filled the width; the bar had leave, version, what is shown, Start over and Show talk, with no sideways scrolling.","screenshots":["factory/runs/issue-1054-check-narrow.png"]},{"promise":"The words are there in English, Italian and German.","verdict":"proven","did":"Opened the view with the browser set to Italian, then German, with the mocked list open.","saw":"'3 simulate' and 'Tutto il resto è la vostra app vera.'; '3 simuliert' and 'Alles andere ist eure echte App.' Doodle's own lines and mock names are in the language of the talk (English).","screenshots":["factory/runs/issue-1054-check-it.png","factory/runs/issue-1054-check-de.png"]},{"promise":"The prototype runs on the product's real backend in the copy; only requests it doesn't know are mocked, a mock can add to a real answer, and requests made on a server are seen too.","verdict":"proven","did":"Opened the Shop on the added backend, saved a note; ran the mock tests (prototype-mocks.test.ts).","saw":"The app showed the backend's own tools named '(real)', with the saved note added to them. Tests passed: a known request reaches the backend, a field is added to a real answer, a request with no browser sees it.","mocked":"A small backend of my own in the demo project; the demo Shop has none.","screenshots":["factory/runs/issue-1054-check-mocked.png"]},{"promise":"A mock remembers after a reload, after Doodle's next change and after Kobble restarts.","verdict":"proven","did":"Saved a note and reloaded; marked a tool sold out and restarted Kobble's server; ran prototype-mocks.test.ts, which rewrites a mock file after saving.","saw":"The note was there after the reload and the count still said '2 items' after the restart. The test showed the saved value still there after the mock changed.","screenshots":["factory/runs/issue-1054-check-restarted.png"]},{"promise":"It says in plain words what is mocked, from the mocks themselves; with nothing mocked there is no button; what would leave the computer is on the same list.","verdict":"proven","did":"Opened the list, compared it with the copy's mock files, looked at a prototype with none; ran the list test.","saw":"'Everything else is your real app.', 'Tools with their notes' and 'Saving a note', one per file. No button on the gallery's app. The test lists a name-only mock as staying made up, and an unreadable file by its name.","screenshots":["factory/runs/issue-1054-check-list.png","factory/runs/issue-1054-check-eight.png"]},{"promise":"A backend that isn't running says so and is never quietly mocked.","verdict":"proven","did":"Made the demo backend not start, then pressed Start over.","saw":"'The data could not be loaded. The backend isn't running.'","screenshots":["factory/runs/issue-1054-check-dead.png"]},{"promise":"A product with no backend is mocked completely and the list says 'The whole backend'.","verdict":"proven","did":"Started the Shop without telling it about a backend and opened the list.","saw":"The first entry was 'The whole backend: Everything the app reads and saves is made up here.'","screenshots":["factory/runs/issue-1054-check-whole.png"]},{"promise":"An answer that is itself being tried is built for real in the copy, not mocked.","verdict":"proven","did":"Asked the real Doodle for a weekend price with a discount for one tool.","saw":"16, 16 and 12 euros. Doodle said they were 'worked out by the backend in the copy, with a test'; no mock was added.","doubts":[7],"screenshots":["factory/runs/issue-1054-check-price.png"]},{"promise":"When an old part of the product has to use the new data, it is built for real or the list says it doesn't know it yet.","verdict":"proven","did":"Asked Doodle for sold out, with the old count only counting what can be had, then marked a tool.","saw":"The count fell from '3 items' to '2 items'. The list said the real backend does not keep a sold-out mark yet.","screenshots":["factory/runs/issue-1054-check-soldout.png","factory/runs/issue-1054-check-it.png"]},{"promise":"Bolt gets the list with the plan, builds each mocked request for real, and can't finish while a mock is left.","verdict":"proven","did":"Handed X-7 off as #916, read the card, switched Bolt on, inspected its copy and called the backend it wrote; ran prototype-mocks-build.test.ts. Switched Bolt off before the card was done.","saw":"The card listed both mocks and 'git merge proto/X-7-a'. Bolt's copy had both mock files deleted and the requests in backend.mjs, which saved a note and a sold-out mark. The test shows the check refusing while a mock is left.","doubts":[2],"screenshots":["factory/runs/issue-1054-check-bolt.png"]},{"promise":"The React starter's own new lines run a freshly made product on its real backend.","verdict":"proven","did":"Compared the demo Shop, made from this branch's starter, with the starter, and ran it on a real backend.","saw":"The start script and settings are the starter's own (only the app's name differs), and it showed the backend's data.","doubts":[4]},{"promise":"Live updates (a WebSocket) pass through the mock server to the backend.","verdict":"proven","did":"Added and ran 'a websocket passes on to the real backend' in packages/server/test/prototype-mocks.test.ts.","saw":"The backend received the upgrade and its answer came back through the mock server.","doubts":[6]},{"promise":"By hand on Coval: one real change, tried from full screen to the plan.","verdict":"not-proven","why":"Coval is not in this copy.","doubts":[1],"look_at":"One real change on Coval, from Full screen to the plan","try_it":"Set Coval's prototype start to use the mocks, ask Doodle for one real change, open Full screen, then send it to be built.","should_see":"Coval's own data, the new part listed under 'mocked', and the same list on the card for Bolt."},{"promise":"The Expo starter runs on a real backend, also on a phone, and a phone app starts in its phone.","verdict":"not-proven","why":"There is no Expo app or phone here; only the starting-size rule has a test.","doubts":[3],"look_at":"An Expo app's prototype, in full screen and on your phone","try_it":"In an Expo project with a backend, start a prototype, press Full screen, then open it on your phone.","should_see":"It starts drawn as a phone, shows the real backend's data, and the phone shows the same."},{"promise":"Where app and backend are one program, Doodle builds the request in the copy and marks it on the list.","verdict":"not-proven","why":"The demo has no product that is one program, and I did not make one; only the listing of a mark has a test.","doubts":[5],"look_at":"The mocked list on a product whose app and backend are one program","try_it":"On Kobble itself, ask Doodle for something new that gets saved, open Full screen and press 'mocked'.","should_see":"The new thing works and is on the list."}],"limited":"Coval, an Expo app with a phone, and a product that is one program were not available in this copy, so those three were not tried.","not_checked":["Noticed: after one step back and forward again, the next change was numbered version 5, not 3.","Noticed: in the demo project Doodle twice said the factory's own page check could not start its browser."],"next_step":{"answer":"try-first","say":"Full screen, the mocks and their list worked here on a small test shop. Nobody has tried it on Coval, on a phone app, or on a product whose app and backend are one program; there something new could be missing from the mocked list."},"try_it":{"open":"/planning","set_up":"an exploration with the idea \"Keep a short note on each tool in the Shop, so the next person sees it\"."}} -->

<!-- prettier-ignore-end -->
