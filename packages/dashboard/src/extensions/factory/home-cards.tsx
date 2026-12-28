// The widgets on the board's cards: what is being built now, what Bolt takes
// next, and the loop from what came in to what is done.

import {
  CircleCheck,
  Columns3,
  FlaskConical,
  Inbox,
  Puzzle,
} from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import type { CardView, FactoryState } from "@/api/client";
import { type CardType, TYPES } from "@/components/card-type";
import { HOME_ROW, HomeBox, HomeEmpty } from "@/components/home/box";
import { lasted } from "@/lib/ago";
import { loopOf, type Stage } from "@/lib/home-loop";
import type { HomeInput } from "@/lib/home-view";
import { nameOf } from "@/lib/market-view";
import { cn } from "@/lib/utils";

import { stepNamer } from "./step-names";

// How many cards a list shows.
const SHOWN = 5;

function Kind({ type }: Readonly<{ type: CardType | null | undefined }>) {
  const t = useTranslation().t;
  const one = TYPES.find((each) => each.id === type);
  return one ? (
    <one.Icon
      role="img"
      aria-label={t(`factory.types.${one.id}`)}
      className={cn("size-4 flex-none", one.ink)}
    />
  ) : (
    <span aria-hidden className="block size-4 flex-none" />
  );
}

const openIn = (state: FactoryState, stage: CardView["stage"]) =>
  (state.work?.cards ?? []).filter(
    (card) => !card.closed && card.stage === stage,
  );

function CardRow({
  card,
  before,
  after,
}: Readonly<{ card: CardView; before?: ReactNode; after?: ReactNode }>) {
  return (
    <Link to={`/factory?open=${String(card.number)}`} className={HOME_ROW}>
      {before}
      <Kind type={card.type} />
      <span title={card.title} className="min-w-0 flex-1 truncate">
        {card.title}
      </span>
      {after}
    </Link>
  );
}

// The step a card is at and for how long; how it stands when it is not
// building.
function useWhere(state: FactoryState) {
  const { t, i18n } = useTranslation();
  const named = stepNamer(state.flow, t);
  const doing = (sign: NonNullable<CardView["sign"]>): string => {
    if (sign.state !== "building") return t(`home.building.${sign.state}`);
    return sign.step ? named(sign.step) : t("home.building.building");
  };
  return (card: CardView): string => {
    const sign = card.sign;
    if (!sign) return "";
    const what = doing(sign);
    return sign.since
      ? `${what}, ${lasted(sign.since, new Date(), i18n.language)}`
      : what;
  };
}

export function BuildingWidget({ state }: Readonly<{ state: FactoryState }>) {
  const t = useTranslation().t;
  const where = useWhere(state);
  const cards = openIn(state, "doing");
  return (
    <HomeBox who="builder" title={t("market.blocks.building")} to="/factory">
      {cards.length === 0 ? (
        <HomeEmpty words={t("home.building.none")} />
      ) : (
        cards
          .slice(0, SHOWN)
          .map((card) => (
            <CardRow
              key={card.number}
              card={card}
              after={
                <span className="flex-none text-xs text-muted-foreground tabular-nums">
                  {where(card)}
                </span>
              }
            />
          ))
      )}
    </HomeBox>
  );
}

export function NextWidget({ state }: Readonly<{ state: FactoryState }>) {
  const t = useTranslation().t;
  const cards = openIn(state, "todo").filter((card) => !card.planned);
  return (
    <HomeBox who="builder" title={t("market.blocks.todo")} to="/factory">
      {cards.length === 0 ? (
        <HomeEmpty words={t("home.nextNone")} />
      ) : (
        cards
          .slice(0, SHOWN)
          .map((card, at) => (
            <CardRow
              key={card.number}
              card={card}
              before={
                <span className="w-3 flex-none text-xs text-muted-foreground tabular-nums">
                  {at + 1}
                </span>
              }
            />
          ))
      )}
    </HomeBox>
  );
}

const STAGE_LOOK: Record<string, { icon: ReactNode; colour: string }> = {
  signals: { icon: <Inbox aria-hidden />, colour: "var(--understand)" },
  explore: { icon: <FlaskConical aria-hidden />, colour: "var(--explore)" },
  build: { icon: <Columns3 aria-hidden />, colour: "var(--build)" },
  done: { icon: <CircleCheck aria-hidden />, colour: "var(--source-app)" },
};

// A stage of a team's own extension.
const OTHER_LOOK = { icon: <Puzzle aria-hidden />, colour: "#8b5cf6" };

export function LoopWidget({
  input,
  state,
}: Readonly<{ input: HomeInput; state: FactoryState }>) {
  const t = useTranslation().t;
  const order = state.stages.order.map((place) => {
    const owner = state.addOns.find((addOn) => addOn.id === place.by);
    return {
      ...place,
      by: owner ? nameOf(t, owner) : place.by,
      own: owner?.builtIn ?? false,
    };
  });
  const stages = loopOf(input, t, t, order);
  return (
    <HomeBox title={t("market.blocks.loop")} className="@container">
      <div
        className="grid border-t border-border-soft @md:grid-cols-2 @3xl:[grid-template-columns:repeat(var(--stages),minmax(0,1fr))]"
        style={{ "--stages": stages.length } as CSSProperties}
      >
        {stages.map((stage, at) => (
          <StageCell key={stage.id} stage={stage} first={at === 0} />
        ))}
      </div>
    </HomeBox>
  );
}

function StageCell({
  stage,
  first,
}: Readonly<{ stage: Stage; first: boolean }>) {
  const look = Object.hasOwn(STAGE_LOOK, stage.id)
    ? (STAGE_LOOK[stage.id] ?? OTHER_LOOK)
    : OTHER_LOOK;
  return (
    <Link
      to={stage.href}
      className={cn(
        "grid min-w-0 content-start gap-1.5 border-line-soft px-4 py-3.5 hover:bg-surface",
        !first && "border-t @3xl:border-t-0 @3xl:border-l",
      )}
    >
      <span className="flex items-center gap-2 text-[13px] font-medium">
        <span
          className="grid size-[22px] place-items-center rounded-md [&_svg]:size-[14px]"
          style={{
            color: look.colour,
            backgroundColor: `color-mix(in srgb, ${look.colour} 13%, transparent)`,
          }}
        >
          {look.icon}
        </span>
        {stage.name}
      </span>
      <span className="text-[22px] font-semibold tracking-[-0.02em] tabular-nums">
        {stage.count}
        {stage.count !== null && " "}
        <span className="text-xs font-normal tracking-normal text-muted-foreground">
          {stage.says}
        </span>
      </span>
      {stage.items.map((title) => (
        <span key={title} className="truncate text-xs text-foreground-2">
          {title}
        </span>
      ))}
    </Link>
  );
}
