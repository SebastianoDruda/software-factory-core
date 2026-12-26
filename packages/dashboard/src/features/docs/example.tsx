// One example of a design page: the real part on a dotted ground, its words
// under it, Good or Not, and its code. What can't be drawn shows as its code.

import { Check, Code, X } from "lucide-react";
import { Component, type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";

import type { Example } from "@/lib/docs-blocks";
import { cn } from "@/lib/utils";

import { useDocsContext } from "./docs-context";
import { CodeBlock } from "./prose";

export const BOARD =
  "bg-[#f7f8fa] bg-[radial-gradient(#dde1ea_1px,transparent_1px)] bg-size-[10px_10px]";

class Safe extends Component<
  Readonly<{ fallback: ReactNode; children: ReactNode }>,
  { failed: boolean }
> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

// The part drawn, or null when this Kobble has no drawing of the code.
function useDrawing(code: string): ReactNode {
  const { drawn, made } = useDocsContext();
  const Part = drawn ? made.examples[code] : undefined;
  if (!Part) return null;
  return (
    <Safe key={code} fallback={<CodeBlock code={code} />}>
      <Part />
    </Safe>
  );
}

// The part alone, on the dotted ground, as a tile or a box shows it.
export function Sample({
  code,
  className,
}: Readonly<{ code: string; className?: string }>) {
  const part = useDrawing(code);
  if (!part) return null;
  return (
    <div
      inert
      className={cn(
        "flex min-w-0 flex-wrap items-center justify-center gap-2",
        className,
      )}
    >
      {part}
    </div>
  );
}

export function ExampleCard({ example }: Readonly<{ example: Example }>) {
  const t = useTranslation().t;
  const part = useDrawing(example.code);
  const [open, setOpen] = useState(false);
  if (!part) return <CodeBlock code={example.code} />;
  if (example.kind === "live")
    return (
      <figure className="grid min-w-0 gap-2">
        {part}
        {example.words && (
          <figcaption className="text-[13px] text-muted-foreground">
            {example.words}
          </figcaption>
        )}
      </figure>
    );
  const good = example.kind === "good";
  const Mark = good ? Check : X;
  return (
    <figure className="grid min-w-0 content-start overflow-hidden rounded-xl bg-card shadow-card">
      <div
        className={cn(
          "flex min-h-[76px] min-w-0 flex-wrap items-center justify-center gap-2 overflow-x-auto px-3 py-4",
          BOARD,
        )}
      >
        {part}
      </div>
      <figcaption className="flex items-center gap-2 px-3.5 py-2.5 text-[13px]">
        {example.kind !== "example" && (
          <span
            className={cn(
              "inline-flex h-5 flex-none items-center gap-1 rounded-full px-2 text-[11.5px] font-medium",
              good
                ? "bg-success/12 text-solved-foreground"
                : "bg-type-bug/10 text-type-bug",
            )}
          >
            <Mark aria-hidden strokeWidth={2.5} className="size-3" />
            {good ? t("docs.good") : t("docs.not")}
          </span>
        )}
        <span className="min-w-0">{example.words}</span>
        <button
          type="button"
          aria-expanded={open}
          aria-label={t("docs.codeOf", { words: example.words })}
          onClick={() => {
            setOpen(!open);
          }}
          className={cn(
            "ml-auto inline-flex h-6 flex-none items-center gap-1 rounded-md px-1.5 text-xs text-muted-foreground hover:bg-hover hover:text-foreground",
            open && "bg-surface-2 text-foreground",
          )}
        >
          <Code aria-hidden className="size-3.5" />
          {t("docs.code")}
        </button>
      </figcaption>
      {open && (
        <div className="border-t border-border-soft p-2">
          <CodeBlock code={example.code} />
        </div>
      )}
    </figure>
  );
}
