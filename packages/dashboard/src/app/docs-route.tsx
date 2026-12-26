// The Docs page as the app puts it together: Kobble's examples built in
// (they may use any component, the extensions' too), the stages' icons, and
// the field an extension brings. Loaded only when Docs is opened.

import { examples, usage } from "virtual:docs-examples";

import type { FactoryState } from "@/api/client";
import { DocsPage } from "@/features/docs/docs-page";

import { docsAskOf, pagesOf } from "./extensions";

export default function DocsRoute({
  state,
  open,
}: Readonly<{ state: FactoryState; open: string | null }>) {
  const Ask = docsAskOf(state);
  const stages = pagesOf(state).map(({ id, sidebar }) => ({
    id,
    icon: sidebar.icon,
    color: sidebar.color,
  }));
  return (
    <DocsPage
      open={open}
      made={{ examples, usage }}
      stages={stages}
      ask={Ask ? (page) => <Ask key={page?.path ?? ""} page={page} /> : null}
    />
  );
}
