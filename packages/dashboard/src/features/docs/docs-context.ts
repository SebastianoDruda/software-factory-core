// What every piece of the Docs page reads: the project's pages, and the
// drawn examples when they are Kobble's own.

import { createContext, type ReactNode, use } from "react";

import type { DocsList } from "@/api/schemas/docs";
import type { Drawn, StageLook } from "@/lib/docs-drawn";

export type Docs = DocsList & {
  made: Drawn;
  stages: StageLook[];
  // The field that starts a change to the look, when an extension brings it.
  ask: ((page: { path: string; title: string } | null) => ReactNode) | null;
};

export const DocsContext = createContext<Docs>({
  pages: [],
  drawn: false,
  made: { examples: {}, usage: {} },
  stages: [],
  ask: null,
});

export const useDocsContext = () => use(DocsContext);
