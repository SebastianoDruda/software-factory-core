// A part's overview: its index, arranged. It adds no facts of its own.

import { useTranslation } from "react-i18next";

import type { DocPart } from "@/api/schemas/docs";
import { PageHead } from "@/components/layout/page-head";
import { overviewOf } from "@/lib/docs";

import { DocPage } from "./doc-page";
import { useDocsContext } from "./docs-context";
import { Built } from "./overview-built";
import { Design } from "./overview-design";
import { Features } from "./overview-features";
import { Cards, Decisions } from "./overview-lists";

const BODIES = {
  design: Design,
  features: Features,
  built: Built,
  guides: Cards,
  decisions: Decisions,
  lessons: Cards,
} as const;

export function Overview({ part }: Readonly<{ part: DocPart }>) {
  const t = useTranslation().t;
  const { pages } = useDocsContext();
  const path = overviewOf(part, pages);
  const index = pages.find((page) => page.path === path);
  const Body = BODIES[part];
  const title = t(`docs.parts.${part}`);
  // A project whose part has no index of its own gets its pages as cards.
  if (!index)
    return (
      <>
        <PageHead title={title} />
        <Cards part={part} markdown="" />
      </>
    );
  return (
    <DocPage wide path={index.path} title={title} about={index.about}>
      {(markdown) => <Body part={part} markdown={markdown} />}
    </DocPage>
  );
}
