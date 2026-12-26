# Feature check of card #1042

<!-- prettier-ignore-start -->

Needs setup now says what each entry is for: **For the app** or **Only for trying**. Trial entries (a test account, an empty project) have a popup with rules, steps and a link, refuse a key that doesn't look like a test key, and can be put off with **Not now** (they stay in Settings, Connections). Their values are kept outside the project and reach only a card's trial copy, which may then reach that service only. Doodle names the account while planning; Bolt adds the entry and writes code that reads it.

All three changes from the first check are made: an entry stays listed while its card is in Review, Bolt's entries are read by the code, and the GitHub name from #1041 is carried over.

Made in the demo project for the check: Bolt cards #916 (card payment through Mollie), #917 (larger heading), #918 (Adyen) and #919 (PayPal), and two Doodle explorations.

## Proof

Not proven: promises 13, 14, 15, 16, 17.

1. Each entry says what it is for, and both kinds show side by side.
   - **Did:** Opened the Factory board and Settings, Connections with app and trying entries.
   - **Saw:** Labels "For the app" (Google sign-in) and "Only for trying" (test accounts), side by side on the board and on each row in Settings.
     ![](issue-1042-r2-three-runs.png)
     ![](issue-1042-r2-both-kinds.png)
   - **Verdict:** Proven
2. The popup gives what it is for, the steps, the link, a field and saving, for a key or for something that is no secret, and says to use a test account.
   - **Did:** Opened the popups for a Mollie test key and for Kobble's GitHub project; saved a value in Settings.
   - **Mocked:** Kobble's GitHub entry was added to a copy of the demo shop to see it on screen.
   - **Saw:** "Use a test account only, never the real one. A test key starts with test_: any other is refused. A trial copy then reaches api.mollie.com and nothing else outside." The GitHub project has a plain text field. After saving, the row shows Set.
     ![](issue-1042-r2-github-popup.png)
     ![](issue-1042-r2-de-phone-popup.png)
   - **Verdict:** Proven
3. A key that looks real is refused.
   - **Did:** Settings, payment service entry, Change, typed sk_live_abc, saved.
   - **Saw:** "This is not a test key: a test key starts with sk_test_. Take it from the service's test side."
     ![](issue-1042-r2-refused.png)
   - **Verdict:** Proven
4. Not now hides a trying entry; it stays in Settings and can be set up there.
   - **Did:** Pressed Not now on the GitHub entry, reloaded the board, then set it up in Settings.
   - **Mocked:** The entry was added to a copy of the demo shop.
   - **Saw:** Gone from Needs setup after the reload; listed in Settings, and Set after saving.
   - **Verdict:** Proven
5. A card's entry is heard of early and stays until the card is merged or closed.
   - **Did:** Watched real Bolt cards build, looked again once they were in Review and their copies gone, then moved one to Done.
   - **Saw:** Entries listed "for #916", "for #918" and "for #919" in Review, and could be set up. After #916 was Done its entry left.
     ![](issue-1042-r2-review-entry.png)
     ![](issue-1042-r2-three-runs.png)
   - **Verdict:** Proven
6. Doodle says in one sentence which account a plan needs, and says nothing for a change that needs none.
   - **Did:** One card-payment message and one larger-heading message to the real Doodle.
   - **Saw:** Card plan: "Paying needs a Stripe account, and a free test account will do for now." Heading plan: no account named.
     ![](issue-1042-r2-doodle-card.png)
   - **Verdict:** Proven
7. Bolt adds the entry with steps and link when it builds a card payment, and builds on without the account.
   - **Did:** Three real Bolt cards: a card payment through Mollie, Adyen and PayPal.
   - **Mocked:** Small module-only cards on the demo's Till, with no screen.
   - **Saw:** All three reached Review. Each added a trying entry with steps, link and the service's test host, and code that reads the test setting first. No real account was needed.
     ![](issue-1042-r2-three-runs.png)
   - **Verdict:** Proven
8. A change that needs nothing from outside adds no entry.
   - **Did:** Real Bolt card "Make the heading larger".
   - **Saw:** It reached Review with no change to any product.json and no new entry in Needs setup.
   - **Verdict:** Proven
9. A trial copy reaches outside only with an entry set up, and only that service.
   - **Did:** Started a small product through the factory's own trial-copy start, without and then with a made-up test key.
   - **Mocked:** A made-up one-page product and a made-up key.
   - **Saw:** Without: api.stripe.com and example.com refused. With: api.stripe.com answered 401 to the made-up key, example.com still refused. The step was told only that the entry is set up.
   - **Verdict:** Proven
10. A value for trying never reaches the running app, a prototype or git, and the app's key never reaches a trial copy.
   - **Did:** Ran the trial-value, reach and demo tests.
   - **Saw:** All passed; values are kept in Kobble's home folder outside the project.
   - **Verdict:** Proven
11. The name set for #1041 is carried over and its own setting is no longer used.
   - **Did:** Ran the carry-over with a made-up home folder holding the old setting, and the test of the demo server's start.
   - **Mocked:** A made-up home folder; your own setting was not read.
   - **Saw:** The GitHub entry went from not set to set with ada/kobble-trial:3; the old file stayed untouched.
   - **Verdict:** Proven
12. Board, popup and Settings work at phone width in English, Italian and German.
   - **Did:** Opened all three at 390px in each language.
   - **Saw:** Labels, buttons and rules translated, no sideways scroll. Entry names and steps stay as the product wrote them.
     ![](issue-1042-r2-en-phone.png)
     ![](issue-1042-r2-de-phone-popup.png)
     ![](issue-1042-r2-it-phone-settings.png)
   - **Verdict:** Proven
13. With your real test account, a trial copy tries the service for real.
   - **Verdict:** Not proven: A check has no real test account; only made-up keys were used.
   - **Look at:** A trial with a real test account
   - **Try it:** Set up a test account under Needs setup, then try a card that uses that service.
   - **Should see:** The card's trial really reaches the service, for example a test payment shows on its test side.
14. Kobble's own GitHub project works for real after the merge.
   - **Verdict:** Not proven: A check never reads your settings and was not run against GitHub. The first trial right after the merge may only get the name from its next start.
   - **Look at:** Your GitHub project only for trying
   - **Try it:** After the merge, open Settings, Connections, then have a card tried on that GitHub project.
   - **Should see:** The entry shows Set, and the trial's card and pull request appear in that project and are cleared afterwards.
15. What a trial makes at the service is cleared away afterwards, and only that.
   - **Verdict:** Not proven: It is an instruction to the agent; nothing enforces it, and no real service was available.
   - **Look at:** Your test account after a trial
   - **Try it:** After a trial with a real test account, look through that account.
   - **Should see:** Nothing the trial made is left, and nothing else is gone.
16. An agent never sees a trial value.
   - **Verdict:** Not proven: Claude's Read tool was refused the folder, but a shell command could still read the file, as with a product's .env today.
   - **Look at:** The limit of this protection
   - **Try it:** Use only test accounts whose key you could afford to lose.
   - **Should see:** Only test keys are ever stored.
17. Programs not run by Node also reach no other service from a trial copy.
   - **Verdict:** Not proven: The closed copy holds back Node programs only, as before this card.
   - **Look at:** Products with parts not written for Node
   - **Try it:** Nothing to try in this card; it is a limit that was there before.
   - **Should see:** Such a program can still reach outside.

## Feature check limited

No real test account is available to a check, so trying a real service, Kobble's own GitHub project and clearing away afterwards were not tried. Two limits of the protection (shell commands, programs not run by Node) remain.

## Not checked

- Three runs each of Doodle and of the heading change in this round: one each was run here.

## Next step

Everything on screen and with the real AI works. Nobody has tried it with a real test account yet; if that fails, the trial stays an open line and the running app is not affected. Look at it the first time you set one up.

<!-- software-factory:check {"promises":[{"promise":"Each entry says what it is for, and both kinds show side by side.","verdict":"proven","did":"Opened the Factory board and Settings, Connections with app and trying entries.","saw":"Labels \"For the app\" (Google sign-in) and \"Only for trying\" (test accounts), side by side on the board and on each row in Settings.","screenshots":["factory/runs/issue-1042-r2-three-runs.png","factory/runs/issue-1042-r2-both-kinds.png"]},{"promise":"The popup gives what it is for, the steps, the link, a field and saving, for a key or for something that is no secret, and says to use a test account.","verdict":"proven","did":"Opened the popups for a Mollie test key and for Kobble's GitHub project; saved a value in Settings.","saw":"\"Use a test account only, never the real one. A test key starts with test_: any other is refused. A trial copy then reaches api.mollie.com and nothing else outside.\" The GitHub project has a plain text field. After saving, the row shows Set.","mocked":"Kobble's GitHub entry was added to a copy of the demo shop to see it on screen.","screenshots":["factory/runs/issue-1042-r2-github-popup.png","factory/runs/issue-1042-r2-de-phone-popup.png"]},{"promise":"A key that looks real is refused.","verdict":"proven","did":"Settings, payment service entry, Change, typed sk_live_abc, saved.","saw":"\"This is not a test key: a test key starts with sk_test_. Take it from the service's test side.\"","screenshots":["factory/runs/issue-1042-r2-refused.png"]},{"promise":"Not now hides a trying entry; it stays in Settings and can be set up there.","verdict":"proven","did":"Pressed Not now on the GitHub entry, reloaded the board, then set it up in Settings.","saw":"Gone from Needs setup after the reload; listed in Settings, and Set after saving.","mocked":"The entry was added to a copy of the demo shop."},{"promise":"A card's entry is heard of early and stays until the card is merged or closed.","verdict":"proven","did":"Watched real Bolt cards build, looked again once they were in Review and their copies gone, then moved one to Done.","saw":"Entries listed \"for #916\", \"for #918\" and \"for #919\" in Review, and could be set up. After #916 was Done its entry left.","screenshots":["factory/runs/issue-1042-r2-review-entry.png","factory/runs/issue-1042-r2-three-runs.png"]},{"promise":"Doodle says in one sentence which account a plan needs, and says nothing for a change that needs none.","verdict":"proven","did":"One card-payment message and one larger-heading message to the real Doodle.","saw":"Card plan: \"Paying needs a Stripe account, and a free test account will do for now.\" Heading plan: no account named.","screenshots":["factory/runs/issue-1042-r2-doodle-card.png"]},{"promise":"Bolt adds the entry with steps and link when it builds a card payment, and builds on without the account.","verdict":"proven","did":"Three real Bolt cards: a card payment through Mollie, Adyen and PayPal.","saw":"All three reached Review. Each added a trying entry with steps, link and the service's test host, and code that reads the test setting first. No real account was needed.","mocked":"Small module-only cards on the demo's Till, with no screen.","doubts":[3,9,10],"screenshots":["factory/runs/issue-1042-r2-three-runs.png"]},{"promise":"A change that needs nothing from outside adds no entry.","verdict":"proven","did":"Real Bolt card \"Make the heading larger\".","saw":"It reached Review with no change to any product.json and no new entry in Needs setup.","doubts":[4]},{"promise":"A trial copy reaches outside only with an entry set up, and only that service.","verdict":"proven","did":"Started a small product through the factory's own trial-copy start, without and then with a made-up test key.","saw":"Without: api.stripe.com and example.com refused. With: api.stripe.com answered 401 to the made-up key, example.com still refused. The step was told only that the entry is set up.","mocked":"A made-up one-page product and a made-up key.","doubts":[2]},{"promise":"A value for trying never reaches the running app, a prototype or git, and the app's key never reaches a trial copy.","verdict":"proven","did":"Ran the trial-value, reach and demo tests.","saw":"All passed; values are kept in Kobble's home folder outside the project.","doubts":[]},{"promise":"The name set for #1041 is carried over and its own setting is no longer used.","verdict":"proven","did":"Ran the carry-over with a made-up home folder holding the old setting, and the test of the demo server's start.","saw":"The GitHub entry went from not set to set with ada/kobble-trial:3; the old file stayed untouched.","mocked":"A made-up home folder; your own setting was not read.","doubts":[]},{"promise":"Board, popup and Settings work at phone width in English, Italian and German.","verdict":"proven","did":"Opened all three at 390px in each language.","saw":"Labels, buttons and rules translated, no sideways scroll. Entry names and steps stay as the product wrote them.","screenshots":["factory/runs/issue-1042-r2-en-phone.png","factory/runs/issue-1042-r2-de-phone-popup.png","factory/runs/issue-1042-r2-it-phone-settings.png"]},{"promise":"With your real test account, a trial copy tries the service for real.","verdict":"not-proven","why":"A check has no real test account; only made-up keys were used.","doubts":[1],"look_at":"A trial with a real test account","try_it":"Set up a test account under Needs setup, then try a card that uses that service.","should_see":"The card's trial really reaches the service, for example a test payment shows on its test side."},{"promise":"Kobble's own GitHub project works for real after the merge.","verdict":"not-proven","why":"A check never reads your settings and was not run against GitHub. The first trial right after the merge may only get the name from its next start.","doubts":[5,11,12],"look_at":"Your GitHub project only for trying","try_it":"After the merge, open Settings, Connections, then have a card tried on that GitHub project.","should_see":"The entry shows Set, and the trial's card and pull request appear in that project and are cleared afterwards."},{"promise":"What a trial makes at the service is cleared away afterwards, and only that.","verdict":"not-proven","why":"It is an instruction to the agent; nothing enforces it, and no real service was available.","doubts":[7,13],"look_at":"Your test account after a trial","try_it":"After a trial with a real test account, look through that account.","should_see":"Nothing the trial made is left, and nothing else is gone."},{"promise":"An agent never sees a trial value.","verdict":"not-proven","why":"Claude's Read tool was refused the folder, but a shell command could still read the file, as with a product's .env today.","doubts":[6,14],"look_at":"The limit of this protection","try_it":"Use only test accounts whose key you could afford to lose.","should_see":"Only test keys are ever stored."},{"promise":"Programs not run by Node also reach no other service from a trial copy.","verdict":"not-proven","why":"The closed copy holds back Node programs only, as before this card.","doubts":[8,14],"look_at":"Products with parts not written for Node","try_it":"Nothing to try in this card; it is a limit that was there before.","should_see":"Such a program can still reach outside."}],"limited":"No real test account is available to a check, so trying a real service, Kobble's own GitHub project and clearing away afterwards were not tried. Two limits of the protection (shell commands, programs not run by Node) remain.","not_checked":["Three runs each of Doodle and of the heading change in this round: one each was run here."],"next_step":{"answer":"safe","say":"Everything on screen and with the real AI works. Nobody has tried it with a real test account yet; if that fails, the trial stays an open line and the running app is not affected. Look at it the first time you set one up."},"try_it":{"open":"/settings/connections"}} -->

<!-- prettier-ignore-end -->
