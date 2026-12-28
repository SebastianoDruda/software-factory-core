// Testing on Home: what was merged although Mimic could not try a point of
// it, with the card. The board says so for its newest merged cards.

import { Eye } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import type { FactoryState } from "@/api/client";
import { HOME_ROW, HomeBox, HomeEmpty } from "@/components/home/box";
import { Markdown } from "@/components/markdown";

const SHOWN = 5;

export function UntriedWidget({ state }: Readonly<{ state: FactoryState }>) {
  const t = useTranslation().t;
  const points = (state.work?.cards ?? [])
    .filter((card) => card.closed || card.stage === "done")
    .sort((a, b) => b.number - a.number)
    .flatMap((card) =>
      (card.proven?.open ?? []).map((point) => ({
        number: card.number,
        point,
      })),
    );
  return (
    <HomeBox who="tester" title={t("market.blocks.untried")} to="/testing">
      {points.length === 0 ? (
        <HomeEmpty words={t("home.untriedNone")} />
      ) : (
        points.slice(0, SHOWN).map((one) => (
          <Link
            key={`${String(one.number)} ${one.point}`}
            to={`/factory?open=${String(one.number)}`}
            className={HOME_ROW}
          >
            <Eye
              aria-hidden
              className="size-4 flex-none text-muted-foreground"
            />
            <span title={one.point} className="line-clamp-2 min-w-0 flex-1">
              <Markdown text={one.point} inline />
            </span>
            <span className="flex-none text-xs text-muted-foreground tabular-nums">
              #{one.number}
            </span>
          </Link>
        ))
      )}
    </HomeBox>
  );
}
