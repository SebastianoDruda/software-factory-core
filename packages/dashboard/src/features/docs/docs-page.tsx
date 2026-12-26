// Docs: the project's own Markdown files, easy to find and read. The server
// reads them from docs/ (api/use-docs.ts); Kobble's own examples are drawn
// with the real parts.

import { type ReactNode, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

import { useDocs } from "@/api/use-docs";
import { PageHead } from "@/components/layout/page-head";
import { ProblemBox } from "@/components/layout/problem-box";
import { partOfAddress, partsWithPages, pathOfAddress } from "@/lib/docs";
import type { Drawn, StageLook } from "@/lib/docs-drawn";

import { type Docs, DocsContext } from "./docs-context";
import { Files } from "./files";
import { Gone } from "./gone";
import { Overview } from "./overview";
import { Reading } from "./reading";
import { SearchDocs } from "./search";

type Props = Readonly<{
  // What the address names after /docs: a part, "read/<path>", or nothing.
  open: string | null;
  made: Drawn;
  stages: StageLook[];
  ask: Docs["ask"];
}>;

export function DocsPage({ open, made, stages, ask }: Props) {
  const t = useTranslation().t;
  const { data, problem } = useDocs();
  if (problem)
    return <ProblemBox title={t("docs.cannotRead")} text={problem} />;
  if (!data) return null;
  if (data.pages.length === 0)
    return (
      <PageHead title={t("docs.none.title")} about={t("docs.none.text")} />
    );
  return (
    <DocsContext value={{ ...data, made, stages, ask }}>
      <Frame open={open} data={data} />
      <SearchDocs />
    </DocsContext>
  );
}

// A new page is read from its top, and said to a screen reader.
function useNewPage(open: string | null) {
  const last = useRef(open);
  useEffect(() => {
    if (last.current === open) return;
    last.current = open;
    window.scrollTo(0, 0);
    requestAnimationFrame(() => {
      document
        .querySelector<HTMLElement>("main h1")
        ?.focus({ preventScroll: true });
    });
  }, [open]);
}

function Frame({
  open,
  data,
}: Readonly<{ open: string | null; data: Pick<Docs, "pages"> }>) {
  const { pages } = data;
  const part = partOfAddress(open, pages) ?? partsWithPages(pages)[0];
  const path = pathOfAddress(open, pages);
  const reading = open?.startsWith("read/") === true;
  useNewPage(open);
  if (!part) return null;
  let body: ReactNode = <Overview part={part} />;
  if (reading)
    body =
      path && pages.some((one) => one.path === path) ? (
        <Reading path={path} />
      ) : (
        <Gone />
      );
  else if (open !== null && partOfAddress(open, pages) === null)
    body = <Gone />;
  return (
    <div className="grid items-start gap-x-8 gap-y-4 min-[1400px]:-mx-12 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <Files part={part} current={path} />
      <div
        key={open ?? ""}
        className="grid min-w-0 content-start gap-4 motion-safe:animate-fade-in"
      >
        {body}
      </div>
    </div>
  );
}
