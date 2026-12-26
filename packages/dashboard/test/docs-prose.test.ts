import assert from "node:assert/strict";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { type ComponentType, type Context, createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { I18nextProvider } from "react-i18next";
import { createServer, type ViteDevServer } from "vite";

// A project's Markdown is text on the Docs page: nothing in it ever runs.

const DASHBOARD = fileURLToPath(new URL("..", import.meta.url));

let vite: ViteDevServer;

before(async () => {
  vite = await createServer({
    configFile: false,
    root: DASHBOARD,
    resolve: { alias: { "@": join(DASHBOARD, "src") } },
    appType: "custom",
    logLevel: "silent",
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
});

after(async () => {
  await vite.close();
});

test("a script in a project's Markdown does nothing", async () => {
  const { Prose } = await vite.ssrLoadModule("/src/features/docs/prose.tsx");
  const text = [
    "Before <script>alert(1)</script> after.",
    '<img src="x" onerror="alert(2)">',
    "<iframe src='https://example.com'></iframe>",
    "![a picture](https://example.com/tracked.png)",
  ].join("\n\n");
  const html = renderToStaticMarkup(
    createElement(Prose as ComponentType<{ from: string; text: string }>, {
      from: "index",
      text,
    }),
  );
  assert.match(html, /Before/);
  assert.doesNotMatch(html, /<script|<img|<iframe|onerror="/);
});

test("an example newer than this Kobble shows as its code", async () => {
  const { ExampleCard } = await vite.ssrLoadModule(
    "/src/features/docs/example.tsx",
  );
  const { DocsContext } = await vite.ssrLoadModule(
    "/src/features/docs/docs-context.ts",
  );
  const { i18n } = await vite.ssrLoadModule("/src/i18n/messages.ts");
  const card = createElement(
    ExampleCard as ComponentType<{ example: object }>,
    {
      example: { kind: "good", words: "New", code: "<NotYetThere />" },
    },
  );
  const docs = {
    pages: [],
    drawn: true,
    made: { examples: {}, usage: {} },
    stages: [],
    ask: null,
  };
  const html = renderToStaticMarkup(
    createElement(I18nextProvider, {
      i18n: i18n as never,
      children: createElement(
        (DocsContext as Context<object>).Provider,
        { value: docs },
        card,
      ),
    }),
  );
  assert.match(html, /<pre[^>]*>.*&lt;NotYetThere \/&gt;/s);
});
