// The System widget, the core's own: the product's parts, running or not,
// with Start.

import { Play } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import {
  type FactoryState,
  messageOf,
  type PartView,
  post,
} from "@/api/client";
import { HOME_ROW, HomeBox, HomeEmpty } from "@/components/home/box";
import { StatusLight } from "@/components/status-light";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SystemWidget({ state }: Readonly<{ state: FactoryState }>) {
  const t = useTranslation().t;
  const parts = state.parts.filter(
    (part) => part.area === "products" && part.light !== "none",
  );
  return (
    <HomeBox title={t("market.blocks.system")} to="/system">
      {parts.length === 0 ? (
        <HomeEmpty words={t("home.systemNone")} />
      ) : (
        parts.map((part) => <Part key={part.id} part={part} />)
      )}
    </HomeBox>
  );
}

function Part({ part }: Readonly<{ part: PartView }>) {
  const t = useTranslation().t;
  const [problem, setProblem] = useState<string | null>(null);
  const start = () => {
    setProblem(null);
    return post(`/api/parts/${encodeURIComponent(part.id)}/start`).catch(
      (error: unknown) => {
        setProblem(messageOf(error));
      },
    );
  };
  return (
    <div className={cn(HOME_ROW, "hover:bg-transparent")}>
      <StatusLight light={part.light} />
      <span className="min-w-0 flex-1">
        <span className="block truncate">{part.name}</span>
        {problem && (
          <span role="alert" className="block text-xs text-destructive">
            {problem}
          </span>
        )}
      </span>
      <span className="flex-none text-xs text-muted-foreground">
        {part.light !== "none" && t(`home.light.${part.light}`)}
      </span>
      {part.canStart && (
        <Button size="sm" variant="ring" onClick={start}>
          <Play aria-hidden />
          {t("system.part.start")}
        </Button>
      )}
    </div>
  );
}
