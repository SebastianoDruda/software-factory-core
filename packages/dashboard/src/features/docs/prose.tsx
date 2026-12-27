// The text of a page of the docs: real headings with addresses, tables in a
// thin frame, code to copy, diagrams drawn, and links that stay inside the
// docs. Nothing written as HTML in the file is run or shown.

import { isValidElement, type MouseEvent, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import Shown, { type Components } from "react-markdown";
import { Link } from "react-router";
import remarkGfm from "remark-gfm";

import { diagramIn } from "@/components/markdown-pictures";
import { idOf, linkOf } from "@/lib/docs";
import { cn } from "@/lib/utils";

import { CopyButton } from "@/components/copy-button";
import { useDocsContext } from "./docs-context";
import { goToHeading } from "./on-this-page";

const textOf = (node: ReactNode): string => {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  return isValidElement<{ children?: ReactNode }>(node)
    ? textOf(node.props.children)
    : "";
};

export function CodeBlock({ code }: Readonly<{ code: string }>) {
  const t = useTranslation().t;
  return (
    <div className="relative min-w-0 rounded-lg bg-surface-2">
      <pre
        tabIndex={0}
        aria-label={t("docs.code")}
        className="overflow-x-auto p-4 pr-12 font-mono text-[13px] leading-relaxed"
      >
        {code}
      </pre>
      <span className="absolute top-1.5 right-1.5">
        <CopyButton small text={code} label={t("docs.copyCode")} />
      </span>
    </div>
  );
}

const LINK =
  "font-medium underline decoration-foreground/35 underline-offset-4 hover:decoration-foreground";

function DocLink({
  from,
  href,
  children,
}: Readonly<{ from: string; href?: string; children?: ReactNode }>) {
  const { pages } = useDocsContext();
  const link = href ? linkOf(from, href, pages) : null;
  if (!link) return <>{children}</>;
  if ("out" in link)
    return (
      <a href={link.out} target="_blank" rel="noreferrer" className={LINK}>
        {children}
      </a>
    );
  if (link.to.startsWith("#")) {
    const go = (event: MouseEvent) => {
      event.preventDefault();
      goToHeading(link.to.slice(1));
    };
    return (
      <Link to={{ hash: link.to.slice(1) }} onClick={go} className={LINK}>
        {children}
      </Link>
    );
  }
  return (
    <Link to={link.to} className={LINK}>
      {children}
    </Link>
  );
}

const PARTS: Components = {
  // A page's own title is in its head.
  h1: ({ children }) => <h2 className="text-xl font-semibold">{children}</h2>,
  h2: ({ children }) => (
    <h2
      id={idOf(textOf(children))}
      className="mt-6 scroll-mt-20 border-b border-border pb-2 text-xl font-semibold tracking-tight first:mt-0"
    >
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3
      id={idOf(textOf(children))}
      className="mt-3 scroll-mt-20 text-base font-semibold"
    >
      {children}
    </h3>
  ),
  li: ({ children }) => <li className="min-w-0 [&>*+*]:mt-3">{children}</li>,
  strong: ({ children }) => (
    <strong className="font-semibold">{children}</strong>
  ),
  ul: ({ children }) => (
    <ul className="grid list-disc grid-cols-1 gap-2 pl-6 marker:text-muted-foreground">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="grid list-decimal grid-cols-1 gap-2 pl-6 marker:text-muted-foreground">
      {children}
    </ol>
  ),
  code: ({ children }) => (
    <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[0.87em] [overflow-wrap:anywhere]">
      {children}
    </code>
  ),
  pre: ({ children }) =>
    diagramIn(children) ?? <CodeBlock code={textOf(children).trimEnd()} />,
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-border pl-4 text-muted-foreground">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="border-border" />,
  // Pictures are not served: their words stand for them.
  img: ({ alt }) => <span className="text-muted-foreground">{alt}</span>,
  table: ({ children }) => (
    <div
      tabIndex={0}
      className="overflow-x-auto rounded-lg border border-border bg-card"
    >
      <table className="w-full border-collapse text-left text-sm">
        {children}
      </table>
    </div>
  ),
  th: ({ children }) => (
    <th
      scope="col"
      className="border-b border-border px-3.5 py-2.5 font-semibold"
    >
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="min-w-28 border-b border-border-soft px-3.5 py-2.5 align-top [tr:last-child>&]:border-b-0 [&_code]:whitespace-nowrap [&_code]:[overflow-wrap:normal]">
      {children}
    </td>
  ),
};

export function Prose({
  from,
  text,
  className,
}: Readonly<{ from: string; text: string; className?: string }>) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-4 text-[15px] leading-7 break-words",
        className,
      )}
    >
      <Shown
        remarkPlugins={[remarkGfm]}
        components={{
          ...PARTS,
          a: ({ href, children }) => (
            <DocLink from={from} href={href}>
              {children}
            </DocLink>
          ),
        }}
      >
        {text}
      </Shown>
    </div>
  );
}
