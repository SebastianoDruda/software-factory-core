// The card's one page, as whoever tried it wrote it: its words and pictures
// (tap to see a picture large), then the lines in groups by their result
// (failed, partly tried, not tried, works), each opening what is written under
// it.

import { ChevronRight } from "lucide-react";
import { use } from "react";
import { useTranslation } from "react-i18next";

import type { CardPanel } from "@/api/schemas/factory";
import { Markdown } from "@/components/markdown";
import { BrowserOnly } from "./browser-only";
import { LineActions, OpenLinesContext, SeenLine } from "./open-lines";
import { cn } from "@/lib/utils";

import { RESULT_LOOK, SHOWN_ORDER } from "@/lib/result-look";

type Page = NonNullable<CardPanel["page"]>;

export function PageView({ page }: Readonly<{ page: Page }>) {
  const t = useTranslation().t;
  return (
    <div className="grid grid-cols-1 gap-4 text-[13px] break-words">
      {page.browserOnly && <BrowserOnly why={page.browserOnly} />}
      {page.intro && <Markdown text={page.intro} pictures />}
      {SHOWN_ORDER.map((result) => (
        <Lines
          key={result}
          title={t(`factory.review.group.${result}`)}
          lines={page.lines.filter((line) => line.result === result)}
        />
      ))}
      {page.after && <Markdown text={page.after} pictures />}
    </div>
  );
}

function Lines({
  title,
  lines,
}: Readonly<{ title: string; lines: Page["lines"] }>) {
  if (lines.length === 0) return null;
  return (
    <section aria-label={title} className="grid grid-cols-1 gap-1.5">
      <h3 className="text-[13px] font-semibold">{title}</h3>
      <ul className="grid grid-cols-1 gap-1">
        {lines.map((line, at) => (
          <li key={`${String(at)}-${line.text}`}>
            <Line line={line} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Line({ line }: Readonly<{ line: Page["lines"][number] }>) {
  const { Icon, icon } = RESULT_LOOK[line.result];
  const words = (
    <>
      <Icon aria-hidden className={cn("mt-0.5 size-4 flex-none", icon)} />
      <span className="flex-1">
        <Markdown text={line.text} inline />
      </span>
    </>
  );
  const open = use(OpenLinesContext) !== null && line.result !== "works";
  const actions = open && line.result !== "failed";
  if (!line.body && !line.seen && !actions)
    return <p className="flex items-start gap-2">{words}</p>;
  return (
    <details className="group grid grid-cols-1 gap-1.5">
      <summary className="flex cursor-pointer list-none items-start gap-2">
        {words}
        <ChevronRight
          aria-hidden
          className="mt-0.5 size-4 flex-none text-muted-foreground transition-transform group-open:rotate-90"
        />
      </summary>
      <div className="grid grid-cols-1 gap-2 pl-6 text-muted-foreground">
        {line.body && <Markdown text={line.body} pictures />}
        {line.seen && line.result !== "untried" && (
          <SeenLine seen={line.seen} />
        )}
        <LineActions line={line} />
      </div>
    </details>
  );
}
