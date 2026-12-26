// The field on the Docs page's design pages: what should look or work
// differently. It starts an exploration with Doodle that knows which page it
// came from, and opens it in Sprocket's window.

import { Send } from "lucide-react";
import { type FormEvent, useState } from "react";
import { useTranslation } from "react-i18next";

import { messageOf, post } from "@/api/client";
import { KoboldHead } from "@/components/kobold-face";
import { ProblemBox } from "@/components/layout/problem-box";
import { CARD } from "@/components/page-bits";
import { Button } from "@/components/ui/button";
import { joinExploration } from "@/lib/join-exploration";
import { memberOf } from "@/lib/kobolds";
import type { DocsAskProps } from "@/lib/page-module";
import { cn } from "@/lib/utils";

export function DocsAsk({ page }: DocsAskProps) {
  const t = useTranslation().t;
  const [said, setSaid] = useState("");
  const [refused, setRefused] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const doodle = memberOf("explorer");
  const start = (event: FormEvent) => {
    event.preventDefault();
    const words = said.trim();
    if (!words || starting) return;
    setStarting(true);
    setRefused(null);
    const from = page
      ? t("explore.docsAsk.fromPage", {
          title: page.title,
          path: `docs/${page.path}.md`,
        })
      : t("explore.docsAsk.fromDesign");
    post<{ exploration: { id: string } }>("/api/kobble/explorations", {
      title: words,
      idea: `${words}\n\n${from}`,
    })
      .then(({ exploration }) => {
        setSaid("");
        joinExploration(exploration.id);
      })
      .catch((error: unknown) => {
        setRefused(messageOf(error));
      })
      .finally(() => {
        setStarting(false);
      });
  };
  return (
    <div className="grid gap-2">
      {refused && (
        <ProblemBox title={t("explore.cannotStart")} text={refused} />
      )}
      <form
        onSubmit={start}
        className={cn(CARD, "flex flex-wrap items-center gap-3 p-4")}
      >
        <KoboldHead size={36} hat={doodle.hat} color={doodle.color} />
        <input
          value={said}
          onChange={(event) => {
            setSaid(event.target.value);
          }}
          aria-label={t("explore.docsAsk.label")}
          placeholder={
            page
              ? t("explore.docsAsk.about", { name: page.title })
              : t("explore.docsAsk.placeholder")
          }
          className="h-9 min-w-0 flex-[1_1_200px] bg-transparent text-sm outline-none placeholder:text-muted-foreground sm:text-[15px]"
        />
        <Button type="submit" size="pill" className="ml-auto" busy={starting}>
          <Send aria-hidden className="size-[15px]" />
          {t("explore.docsAsk.send")}
        </Button>
      </form>
    </div>
  );
}
