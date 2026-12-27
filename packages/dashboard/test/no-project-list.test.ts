import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { type QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { JSDOM } from "jsdom";
import { createElement, type ReactNode, useEffect } from "react";
import { createServer, type ViteDevServer } from "vite";

// A factory answering on its own has no list of projects (404). The page
// waits for that answer once and then stays, however often it reads again.

const dom = new JSDOM("<!doctype html><body></body>", {
  url: "http://localhost/",
});
for (const name of ["window", "document", "navigator"] as const)
  Object.defineProperty(globalThis, name, {
    configurable: true,
    value: (dom.window as unknown as Record<string, unknown>)[name],
  });
Object.assign(globalThis, {
  IS_REACT_ACT_ENVIRONMENT: false,
  fetch: () => Promise.resolve(new Response("{}", { status: 404 })),
});

const { cleanup, render } = await import("@testing-library/react");

let vite: ViteDevServer;

before(async () => {
  vite = await createServer({
    configFile: fileURLToPath(new URL("../vite.config.ts", import.meta.url)),
    root: fileURLToPath(new URL("..", import.meta.url)),
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: "custom",
  });
});

after(async () => {
  cleanup();
  await vite.close();
});

test("without a project list the page is built once", async () => {
  const projects = (await vite.ssrLoadModule(
    "/src/components/projects/use-projects.ts",
  )) as typeof import("../src/components/projects/use-projects.ts");
  const api = (await vite.ssrLoadModule("/src/api/query.ts")) as {
    queryClient: QueryClient;
  };
  let built = 0;
  // Like the shell inside the gate, which reads the list too.
  function Shell() {
    projects.useProjects();
    useEffect(() => {
      built += 1;
    }, []);
    return null;
  }
  function Gate(): ReactNode {
    return projects.useProjects().loading ? null : createElement(Shell);
  }
  render(
    createElement(
      QueryClientProvider,
      { client: api.queryClient },
      createElement(Gate),
    ),
  );
  await new Promise((done) => setTimeout(done, 500));
  assert.equal(built, 1);
  api.queryClient.clear();
});
