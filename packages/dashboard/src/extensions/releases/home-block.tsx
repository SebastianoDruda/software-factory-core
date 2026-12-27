// Shipping on Home: the next version's number and what is in it so far.

import { Package } from "lucide-react";
import { useTranslation } from "react-i18next";

import { useRead } from "@/api/query";
import { type ReleasesView, releasesViewSchema } from "@/api/schemas/releases";
import { HomeBox, HomeEmpty } from "@/components/home/box";

// The first changes named; the rest are counted.
const NAMED = 3;

type View = ReturnType<typeof useRead<ReleasesView>>;

// Why there is no version to show, or null when there is.
function useInstead({ data, problem }: View): string | null {
  const t = useTranslation().t;
  if (problem) return problem;
  if (!data) return t("home.version.reading");
  if (!data.connected) return t("home.version.notConnected");
  return data.coming.merged.length === 0 ? t("home.version.nothing") : null;
}

export function NextVersionWidget() {
  const t = useTranslation().t;
  const view = useRead("/api/releases", releasesViewSchema);
  const words = useInstead(view);
  const coming = view.data?.connected ? view.data.coming : null;
  const merged = coming?.merged ?? [];
  return (
    <HomeBox who="releaser" title={t("market.blocks.version")} to="/shipping">
      {words !== null || !coming ? (
        <HomeEmpty words={words ?? ""} />
      ) : (
        <div className="flex gap-4 border-t border-border-soft px-4 py-4">
          <span className="grid size-11 flex-none place-items-center rounded-xl bg-success/12 text-[#0d7a6d]">
            <Package aria-hidden className="size-5" />
          </span>
          <div className="grid min-w-0 gap-1">
            <span className="text-[26px] leading-none font-semibold tracking-[-0.02em]">
              {coming.next}
            </span>
            <ul className="grid gap-0.5 text-xs text-muted-foreground">
              {merged.slice(0, NAMED).map((one) => (
                <li key={one.number} className="truncate" title={one.title}>
                  {one.title}
                </li>
              ))}
              {merged.length > NAMED && (
                <li>
                  {t("home.version.more", { count: merged.length - NAMED })}
                </li>
              )}
            </ul>
          </div>
        </div>
      )}
    </HomeBox>
  );
}
