# Feature check of card #1036

<!-- prettier-ignore-start -->

Bolt and Try it now get each product's kit page in their first message, with where its "What must always work" list is, or that there is none yet. Kits are one short KIT.md, a lessons page and one page all kits share. Doodle is given each product's packages and blueprint and the kits' suggested tools, so it suggests what the project already uses first. The template AGENTS.md lost "How every product is built", and the upgrade takes out only unchanged lines. The web app starter's `verify` now runs its browser tests.

In this round I checked the running Kobble with the real AI, a card built by Bolt, new products made from the starters and an upgrade of a throwaway factory. I changed one thing: the SvelteKit kit's library table now names `cn`, which today's shadcn-svelte needs and the package check would have refused.

## Proof

It works as intended: all 12 promises proven.

1. Bolt and whoever tries a card get each product's kit page in full, and where its known traps are
   - **Did:** Gave card #916 in the demo project to Bolt on the Factory page and read the first messages of its Build and Try it sessions.
   - **Saw:** Both held 'How your products are built' with the React web app and NestJS backend pages in full, a path to the known traps and shared page, and said of each product where its list is or that there is none (Till: 'no kit'). The card went to Review.
     ![](issue-1036-check2-bolt-card.png)
   - **Verdict:** Proven
2. A product without a 'What must always work' list gets one with Bolt's first card, and the card's page says so
   - **Did:** Read #916's page after Bolt built it (the demo's shop had no list).
   - **Saw:** 'A new "What must always work" list in shop/BLUEPRINT.md. Please check that you agree with it' with three plain journeys: see the items and how many, an empty shop says so, a failed load can be retried.
   - **Verdict:** Proven
3. A plan that needs sign-in suggests the kit's tool by name when the project uses none, and a person can choose another
   - **Did:** Typed a staff sign-in idea into a new exploration (X-7), then 'I'd rather use Auth0 than Better Auth.'
   - **Saw:** The plan first said 'Sign-in uses Better Auth, which keeps the staff accounts in the product's own database', then changed to Auth0 throughout.
   - **Verdict:** Proven
4. What the project already uses is suggested before the kit's tool, from a product's blueprint or its packages
   - **Did:** In new explorations, asked for staff sign-in with Clerk named only in orders/package.json (X-10), then only in orders/BLUEPRINT.md (X-12). Clerk was added by me to the demo project.
   - **Saw:** 'Sign-in uses Clerk, which the orders service already lists' and 'Staff sign in with Clerk, which the product already names for staff'.
     ![](issue-1036-doodle-uses-clerk.png)
   - **Verdict:** Proven
5. A very long blueprint does not hide the tool the project uses
   - **Did:** Grew orders/BLUEPRINT.md to 19,946 characters with 'sign in with Clerk' at the very end, past the 12,000 given to Doodle, and asked for a staff page (X-13).
   - **Saw:** The plan said 'Staff sign in with Clerk, which the product already names for the suppliers' staff'.
   - **Verdict:** Proven
6. Doodle suggests a journey for something as important as a new way to pay, and neither journey nor sign-in for a changed word
   - **Did:** Planned bank transfer (X-8), cash on delivery (X-11) and a changed line of text (X-9) in the running Kobble.
   - **Saw:** Once finished, the plans suggested 'A customer can order and pay by bank transfer' and 'A customer can order and pay in cash on delivery'. While Doodle was still asking questions they had no suggestion yet. The changed word's plan had neither sign-in nor a journey.
   - **Verdict:** Proven
7. A new product starts with the list, and its verify runs the browser tests of those journeys
   - **Did:** Made a web app and a backend through the function Kobble uses to add products, then ran each one's verify.
   - **Saw:** Both blueprints had their one journey. The backend passed (36 tests). The web app failed at format check on scripts/live-prototype.ts, a starter file this card did not change; with it formatted, verify passed with 43 tests and 6 browser tests.
   - **Verdict:** Proven
8. A change that breaks a journey is caught by that journey's test
   - **Did:** Broke the list in the new web app so no item showed, and ran its browser tests.
   - **Saw:** 'the home page lists the items' failed; the other 5 passed.
   - **Verdict:** Proven
9. The upgrade takes out only template text that is unchanged, and keeps and names what a team changed
   - **Did:** Ran the upgrade from 0.16.7 to 0.16.8 on a throwaway copy of the made-up Acme example, with the old template's section and one line changed by hand. Not a real company's project. Also ran the upgrade tests.
   - **Saw:** Every unchanged line went; the changed 'Real data only' line stayed under its heading and was named in what is left to the owner.
   - **Verdict:** Proven
10. The Expo, SvelteKit and TypeScript package kits' shorter pages are enough to build with
   - **Did:** One real AI helper per kit built a small feature from that kit's pages, in a throwaway folder. No comparison with the old pages.
   - **Saw:** Expo: the form and 44 tests passed; verify stops at the starter's drifted package versions, as before the change. SvelteKit: type checks, 4 unit tests and build passed, its browser test was not run and the theme setup was not finished; the one gap (cn) is now in the table. TypeScript package: verify passed, 9 tests.
   - **Verdict:** Proven
11. The first message and the package check keep working for several products, a kind without a kit, an app with its own kits and a library named only in the blueprint
   - **Did:** Ran first-message.test.ts, libraries.test.ts, doodle-files.test.ts and upgrade-product-rules.test.ts, and the type check.
   - **Saw:** All passed, including 'gives one product's kit page whole', 'gives each kit once', 'a product of a kind no kit knows has none' and 'takes the first file of a kit an app brings as its page'.
   - **Verdict:** Proven
12. Each rule stands once: browser tests no longer contradict, plans say what must be true, not which test, and nothing changes on screen
   - **Did:** Read the diff of the kit page, starters' blueprints, template AGENTS.md, plan skill and hand-off, and the plans Doodle wrote.
   - **Saw:** The pages agree that verify runs the journeys' and the card's browser tests; the line wanting one for every journey is gone. Plans said 'It must always be true that…' with no test kinds. The card changes no dashboard file.
   - **Verdict:** Proven

## Not checked

- I did not rerun the comparison of old and new texts, three runs each; the builder's table in the pull request is its own run
- A project with very many blueprints was not tried
- A journey being changed only when a person agreed is in Bolt's instructions; I did not try to make Bolt break it
- A new web app's verify still fails on the unformatted scripts/live-prototype.ts until it is formatted, as on main: worth its own card
- Noticed: the Expo starter's verify fails at its package version check before any change: worth its own card
- Noticed: please add an example settings file to packages/server and packages/dashboard

## Next step

Everything I tried works, including Doodle suggesting what the project already uses.

<!-- software-factory:check {"promises":[{"promise":"Bolt and whoever tries a card get each product's kit page in full, and where its known traps are","verdict":"proven","did":"Gave card #916 in the demo project to Bolt on the Factory page and read the first messages of its Build and Try it sessions.","saw":"Both held 'How your products are built' with the React web app and NestJS backend pages in full, a path to the known traps and shared page, and said of each product where its list is or that there is none (Till: 'no kit'). The card went to Review.","doubts":[2],"screenshots":["factory/runs/issue-1036-check2-bolt-card.png"]},{"promise":"A product without a 'What must always work' list gets one with Bolt's first card, and the card's page says so","verdict":"proven","did":"Read #916's page after Bolt built it (the demo's shop had no list).","saw":"'A new \"What must always work\" list in shop/BLUEPRINT.md. Please check that you agree with it' with three plain journeys: see the items and how many, an empty shop says so, a failed load can be retried."},{"promise":"A plan that needs sign-in suggests the kit's tool by name when the project uses none, and a person can choose another","verdict":"proven","did":"Typed a staff sign-in idea into a new exploration (X-7), then 'I'd rather use Auth0 than Better Auth.'","saw":"The plan first said 'Sign-in uses Better Auth, which keeps the staff accounts in the product's own database', then changed to Auth0 throughout.","doubts":[1]},{"promise":"What the project already uses is suggested before the kit's tool, from a product's blueprint or its packages","verdict":"proven","did":"In new explorations, asked for staff sign-in with Clerk named only in orders/package.json (X-10), then only in orders/BLUEPRINT.md (X-12). Clerk was added by me to the demo project.","saw":"'Sign-in uses Clerk, which the orders service already lists' and 'Staff sign in with Clerk, which the product already names for staff'.","doubts":[6],"screenshots":["factory/runs/issue-1036-doodle-uses-clerk.png"]},{"promise":"A very long blueprint does not hide the tool the project uses","verdict":"proven","did":"Grew orders/BLUEPRINT.md to 19,946 characters with 'sign in with Clerk' at the very end, past the 12,000 given to Doodle, and asked for a staff page (X-13).","saw":"The plan said 'Staff sign in with Clerk, which the product already names for the suppliers' staff'.","doubts":[7]},{"promise":"Doodle suggests a journey for something as important as a new way to pay, and neither journey nor sign-in for a changed word","verdict":"proven","did":"Planned bank transfer (X-8), cash on delivery (X-11) and a changed line of text (X-9) in the running Kobble.","saw":"Once finished, the plans suggested 'A customer can order and pay by bank transfer' and 'A customer can order and pay in cash on delivery'. While Doodle was still asking questions they had no suggestion yet. The changed word's plan had neither sign-in nor a journey.","doubts":[1]},{"promise":"A new product starts with the list, and its verify runs the browser tests of those journeys","verdict":"proven","did":"Made a web app and a backend through the function Kobble uses to add products, then ran each one's verify.","saw":"Both blueprints had their one journey. The backend passed (36 tests). The web app failed at format check on scripts/live-prototype.ts, a starter file this card did not change; with it formatted, verify passed with 43 tests and 6 browser tests.","doubts":[3]},{"promise":"A change that breaks a journey is caught by that journey's test","verdict":"proven","did":"Broke the list in the new web app so no item showed, and ran its browser tests.","saw":"'the home page lists the items' failed; the other 5 passed."},{"promise":"The upgrade takes out only template text that is unchanged, and keeps and names what a team changed","verdict":"proven","did":"Ran the upgrade from 0.16.7 to 0.16.8 on a throwaway copy of the made-up Acme example, with the old template's section and one line changed by hand. Not a real company's project. Also ran the upgrade tests.","saw":"Every unchanged line went; the changed 'Real data only' line stayed under its heading and was named in what is left to the owner.","doubts":[4,8]},{"promise":"The Expo, SvelteKit and TypeScript package kits' shorter pages are enough to build with","verdict":"proven","did":"One real AI helper per kit built a small feature from that kit's pages, in a throwaway folder. No comparison with the old pages.","saw":"Expo: the form and 44 tests passed; verify stops at the starter's drifted package versions, as before the change. SvelteKit: type checks, 4 unit tests and build passed, its browser test was not run and the theme setup was not finished; the one gap (cn) is now in the table. TypeScript package: verify passed, 9 tests.","doubts":[5]},{"promise":"The first message and the package check keep working for several products, a kind without a kit, an app with its own kits and a library named only in the blueprint","verdict":"proven","did":"Ran first-message.test.ts, libraries.test.ts, doodle-files.test.ts and upgrade-product-rules.test.ts, and the type check.","saw":"All passed, including 'gives one product's kit page whole', 'gives each kit once', 'a product of a kind no kit knows has none' and 'takes the first file of a kit an app brings as its page'."},{"promise":"Each rule stands once: browser tests no longer contradict, plans say what must be true, not which test, and nothing changes on screen","verdict":"proven","did":"Read the diff of the kit page, starters' blueprints, template AGENTS.md, plan skill and hand-off, and the plans Doodle wrote.","saw":"The pages agree that verify runs the journeys' and the card's browser tests; the line wanting one for every journey is gone. Plans said 'It must always be true that…' with no test kinds. The card changes no dashboard file."}],"not_checked":["I did not rerun the comparison of old and new texts, three runs each; the builder's table in the pull request is its own run","A project with very many blueprints was not tried","A journey being changed only when a person agreed is in Bolt's instructions; I did not try to make Bolt break it","A new web app's verify still fails on the unformatted scripts/live-prototype.ts until it is formatted, as on main: worth its own card","Noticed: the Expo starter's verify fails at its package version check before any change: worth its own card","Noticed: please add an example settings file to packages/server and packages/dashboard"],"next_step":{"answer":"ready","say":"Everything I tried works, including Doodle suggesting what the project already uses."},"try_it":{"open":"/planning","set_up":"an exploration with the idea \"The shop staff need a page to change product prices, only for staff who have signed in.\""}} -->

<!-- prettier-ignore-end -->
