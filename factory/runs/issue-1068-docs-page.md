# #1068 Docs in Kobble

Card: https://github.com/danielplan/software-factory-core/issues/1068 (the agreed plan and the sketch's code are on it).

## Decisions taken while building

- One page renderer for every doc (`/docs/read/<path>`); a part's address
  (`/docs/<part>`) is its overview. Design pages are read pages whose `tsx`
  blocks are drawn.
- Overviews arrange the files: sections and order from each `index.md`,
  stage columns for feature folders named like a stage, the core's line from
  `explanation/index.md`, swatches and sizes as examples in the foundations pages.
- Kobble's own docs are told by the project's root `package.json` name
  (`software-factory-core`); elsewhere examples show as code.
- The examples are a virtual module a Vite plugin makes from
  `docs/reference/ui/`; what they may use is `app/docs-scope.tsx` (only `app/`
  may import extensions).
- The Doodle field is brought by the explorations extension (`docsAsk` on its
  `PageModule`), so it is gone when that extension is removed.

## Plan and checks

1. Core: parts list (test in core).
2. Server: read `docs/` (list, one page), safe paths (tests).
3. Page: pure logic in `lib/docs*.ts` (tests), then sidebar, frame, tree,
   search, reading, overviews.
4. Examples: plugin, scope, live pieces, the 22 pages in the new form, check
   (type check and render).
5. Doodle: gallery words and drawing-parts.
6. Docs, screenshots, record learnings.

## Reach

- `PAGES`/`CORE_PAGES` (lib/routes.ts), sidebar (factory-nav), phone sidebar.
- `PageModule` (lib/page-module.ts): new optional plug.
- `components/markdown-pictures.tsx` `diagramIn` is reused.
- `component-words.ts`: what Doodle is told each turn.

## Learnt

- Imports made by a virtual module are invisible to knip: name those files as
  entries (`knip.jsonc`).
- `index.css` is over the size limit: a change there moves a part out first.
- A part or folder with only its `index.md` ("None yet.") is hidden.

## Fixed while checking

- The colour swatches did not line up (`app/docs-scope.tsx`).
- Lessons cards showed the page's own "Reference · Answers: …" line and raw
  Markdown links as their words (`server/src/docs/page-words.ts`, test added).
- How it's built listed the knowledge base's first page as "Index"; it shows
  its title (`lib/docs-tree.ts`).
- The Italian "Search docs" wrapped onto two lines.

## Journeys

Kobble's docs were copied into the demo project (with its package name) for
the drawn design guide, and the demo's own docs put back afterwards.

1. **Demo's own docs.** Only Guides and Decisions show; with `docs/` moved
   away the page says the docs are empty. `issue-1068-check-demo.png`,
   `-empty.png`.
2. **Read the design guide.** Design overview, Button: examples, Code, copy
   example and page, View Markdown, How it works pressed.
   `-check-design.png`, `-button.png`, `-press-done.png`.
3. **Every page** (366) at 1440 and 390 wide: none missing, broken or
   scrolling sideways; no link without a page; no page error.
4. **Find Merging** from the sidebar, by Ctrl K and Meta+K, by the path.
   `-merging.png`, `-search.png`, `-gone.png`.
5. **Phone.** Files, search, sidebar menu, a wide table. `-phone-*.png`.
6. **Ask Doodle from Button** (real AI, exploration X-7 in the demo): asked
   which page, Doodle answered `docs/reference/ui/components/button.md`.
   `-ask.png`, `-doodle.png`.
7. **Another project** (other package name): examples show as code; a script
   added to a page did not run. `-other-project.png`.
8. **German and Italian** (the language answer changed in the browser).

No console errors seen.

## Later

- The "From the docs page …" line is in the exploration's idea only until
  Doodle renames the idea; after that only Doodle's conversation knows the page.

## Where it stands

Built and checked in the browser (Kobble's docs copied into the demo project
for the drawn examples, then put back). Waiting for the factory's checks.
