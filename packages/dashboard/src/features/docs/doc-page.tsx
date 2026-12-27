// Every page of the docs has the same head: where it is, its name, what can
// be done with it, and the pages before and after it.

import { ArrowLeft, ArrowRight, Eye, FileText } from "lucide-react";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { useDocPage } from "@/api/use-docs";
import { ProblemBox } from "@/components/layout/problem-box";
import { CARD } from "@/components/page-bits";
import { Button } from "@/components/ui/button";
import { addressOf, decisionNumber } from "@/lib/docs";
import { ordered, shortTitle, treeOf } from "@/lib/docs-tree";
import { cn } from "@/lib/utils";

import { CopyButton } from "@/components/copy-button";
import { Crumbs } from "./crumbs";
import { useDocsContext } from "./docs-context";
import { Gone } from "./gone";
import { OnThisPage } from "./on-this-page";

// The pages before and after this one, in the order of its part's tree.
function useBeside(path: string) {
  const { pages } = useDocsContext();
  const part = pages.find((page) => page.path === path)?.part;
  const all = part ? ordered(treeOf(part, pages)) : [];
  const at = all.indexOf(path);
  const named = (one: string | undefined) => {
    const page = pages.find((other) => other.path === one);
    if (!page) return null;
    const title = decisionNumber(page.path) ? page.title : shortTitle(page);
    return { to: addressOf(page.path, pages), title };
  };
  return {
    before: at > 0 ? named(all[at - 1]) : null,
    after: at >= 0 ? named(all[at + 1]) : null,
  };
}

function Actions({
  path,
  markdown,
  asText,
  onToggle,
}: Readonly<{
  path: string;
  markdown: string;
  asText: boolean;
  onToggle: () => void;
}>) {
  const t = useTranslation().t;
  const near = useBeside(path);
  const beside = [
    { page: near.before, label: "docs.previousPage", Icon: ArrowLeft },
    { page: near.after, label: "docs.nextPage", Icon: ArrowRight },
  ] as const;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <CopyButton
        text={markdown}
        label={t("docs.copyPage")}
        words={t("docs.copyPage")}
      />
      <Button type="button" variant="ring" size="pill-sm" onClick={onToggle}>
        {asText ? <Eye aria-hidden /> : <FileText aria-hidden />}
        {asText ? t("docs.viewPage") : t("docs.viewMarkdown")}
      </Button>
      {beside.map(
        ({ page, label, Icon }) =>
          page && (
            <Button key={label} asChild variant="ring" size="icon-sm">
              <Link
                to={page.to}
                aria-label={t(label, { title: page.title })}
                title={page.title}
              >
                <Icon aria-hidden />
              </Link>
            </Button>
          ),
      )}
    </div>
  );
}

function Pager({ path }: Readonly<{ path: string }>) {
  const t = useTranslation().t;
  const near = useBeside(path);
  const card = cn(
    CARD,
    "grid gap-0.5 px-4 py-3 text-sm transition-shadow hover:shadow-lift",
  );
  return (
    <nav aria-label={t("docs.pager")} className="mt-6 grid grid-cols-2 gap-3">
      {near.before ? (
        <Link to={near.before.to} className={card}>
          <span className="text-xs text-muted-foreground">
            {t("docs.previous")}
          </span>
          <span className="font-medium">{near.before.title}</span>
        </Link>
      ) : (
        <span />
      )}
      {near.after && (
        <Link to={near.after.to} className={cn(card, "text-right")}>
          <span className="text-xs text-muted-foreground">
            {t("docs.next")}
          </span>
          <span className="font-medium">{near.after.title}</span>
        </Link>
      )}
    </nav>
  );
}

// The file itself, as an agent opens it.
function AsText({ markdown }: Readonly<{ markdown: string }>) {
  const t = useTranslation().t;
  return (
    <figure className={cn(CARD, "min-w-0")}>
      <pre
        tabIndex={0}
        aria-label={t("docs.source")}
        className="p-4 font-mono text-[12.5px] leading-relaxed [overflow-wrap:anywhere] whitespace-pre-wrap"
      >
        {markdown}
      </pre>
    </figure>
  );
}

// A file of the docs: its path, its name, and either drawn or as it is
// written. An overview takes the whole width.
export function DocPage({
  path,
  title,
  about,
  wide = false,
  children,
}: Readonly<{
  path: string;
  title: string;
  about?: string | null;
  wide?: boolean;
  children: (markdown: string) => ReactNode;
}>) {
  const t = useTranslation().t;
  const { data, problem, missing } = useDocPage(path);
  const [asText, setAsText] = useState(false);
  if (missing) return <Gone />;
  if (problem)
    return <ProblemBox title={t("docs.cannotRead")} text={problem} />;
  if (!data) return null;
  return (
    <div
      className={cn(
        "grid items-start gap-8",
        !wide && "xl:grid-cols-[minmax(0,1fr)_10rem]",
      )}
    >
      <div data-doc className="grid min-w-0 content-start gap-6">
        <header className="grid gap-2">
          <Crumbs path={path} />
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h1
              tabIndex={-1}
              className="mr-auto min-w-0 text-[28px] leading-tight font-semibold tracking-tight break-words outline-none"
            >
              {title}
            </h1>
            <Actions
              path={path}
              markdown={data.markdown}
              asText={asText}
              onToggle={() => {
                setAsText(!asText);
              }}
            />
          </div>
          {about && (
            <p className="max-w-[65ch] text-base leading-relaxed text-muted-foreground">
              {about}
            </p>
          )}
        </header>
        {asText ? <AsText markdown={data.markdown} /> : children(data.markdown)}
        <Pager path={path} />
      </div>
      {!wide && (
        <OnThisPage of={`${path} ${String(asText)} ${data.markdown}`} />
      )}
    </div>
  );
}
