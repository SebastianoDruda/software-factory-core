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

## Where it stands

Built and checked in the browser (Kobble's docs copied into the demo project
for the drawn examples, then put back). Waiting for the factory's checks.
