// Testing on Home: what was merged although Mimic could not try a point of
// it, with the card. The board says so for its newest merged cards.

import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import type { FactoryState } from "@/api/client";
import { HOME_ROW, HomeBox, HomeEmpty } from "@/components/home/box";
import { Markdown } from "@/components/markdown";
import { RESULT_LOOK, type Result } from "@/extensions/factory/result-look";
import { openLines } from "@/extensions/factory/verdict-sign";
import { cn } from "@/lib/utils";

const SHOWN = 5;

export function UntriedWidget({ state }: Readonly<{ state: FactoryState }>) {
  const t = useTranslation().t;
  const points = (state.work?.cards ?? [])
    .filter((card) => card.closed || card.stage === "done")
    .sort((a, b) => b.number - a.number)
    .flatMap((card) =>
      openLines(card.proven ?? null).map(({ result, text }) => ({
        number: card.number,
        result,
        point: text,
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
            <ResultIcon result={one.result} />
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

function ResultIcon({ result }: Readonly<{ result: Result }>) {
  const t = useTranslation().t;
  const { Icon, icon } = RESULT_LOOK[result];
  return (
    <Icon
      role="img"
      aria-label={t(`factory.review.group.${result}`)}
      className={cn("size-4 flex-none", icon)}
    />
  );
}
