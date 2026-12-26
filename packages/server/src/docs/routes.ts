// The Docs page's two requests: the list of the project's pages, and one
// page's Markdown.

import type { Route } from "../http.ts";
import { docsList, docsPage } from "./read.ts";

export function docsRoutes(project: string): Record<string, Route> {
  return {
    "GET /api/docs": () => docsList(project),
    "GET /api/docs/page": (_body, url) =>
      docsPage(project, url.searchParams.get("path") ?? ""),
  };
}
