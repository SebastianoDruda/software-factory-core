// Two or three ways to pick from. Where picking settles it, each has its own
// button that sends it to be built. Where a way has small questions, picking it
// asks them beside its sketch, with the suggested answers taken already.

import { X } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { SortGroup } from "@/api/schemas/signals";
import { SuggestedBadge } from "@/components/suggested";
import { Button } from "@/components/ui/button";

import { BoxFoot, DoodleBox } from "./doodle-box";
import { OwnIdea } from "./own-idea";
import { BuildButton, ExploreButton } from "./plan-buttons";
import type { ThingActing } from "./use-thing-act";
import { type Answers, WayDetails, wayPicked } from "./way-details";
import { TapTiles, TilePicture, TILES, TileWords } from "./way-tiles";
import type { Way } from "./way-out";

type Props = Readonly<{
  group: SortGroup;
  ways: Way[];
  acting: ThingActing;
  onDrop: () => void;
}>;

export function WaysBox(props: Props) {
  return props.ways.some((one) => one.details?.length) ? (
    <WaysWithQuestions {...props} />
  ) : (
    <WaysToSend {...props} />
  );
}

function DropPlan({ onDrop }: Readonly<{ onDrop: () => void }>) {
  const t = useTranslation().t;
  return (
    <Button
      size="icon-sm"
      variant="ghost"
      aria-label={t("signals.plan.drop")}
      onClick={onDrop}
    >
      <X aria-hidden />
    </Button>
  );
}

// Choosing is handing off: a button under each.
function WaysToSend({ group, ways, acting, onDrop }: Props) {
  const t = useTranslation().t;
  return (
    <DoodleBox
      label={t("signals.plan.title")}
      title={group.plan?.ask ?? t("signals.plan.which")}
      right={
        <>
          <ExploreButton acting={acting} />
          <DropPlan onDrop={onDrop} />
        </>
      }
    >
      <div className={TILES}>
        {ways.map((way, at) => (
          <article
            key={way.name}
            aria-label={way.name}
            className="flex flex-col overflow-hidden rounded-[13px] border border-[#ead9b6] bg-panel"
          >
            {way.picture && <TilePicture html={way.picture} alt={way.name} />}
            <TileWords tile={way}>
              {at === 0 && <SuggestedBadge className="mt-1.5" />}
            </TileWords>
            <div className="px-2.5 pb-2.5">
              <BuildButton
                group={group}
                acting={acting}
                picked={{ way: way.name }}
                label={way.name}
                className="w-full"
              />
            </div>
          </article>
        ))}
      </div>
      <OwnIdea group={group} acting={acting} />
    </DoodleBox>
  );
}

function WaysWithQuestions({ group, ways, acting, onDrop }: Props) {
  const t = useTranslation().t;
  const before = group.picked;
  const [name, setName] = useState(before?.way ?? null);
  // Each way's answers stay when another is looked at.
  const [answers, setAnswers] = useState<Record<string, Answers>>(() =>
    before?.way
      ? {
          [before.way]: Object.fromEntries(
            (before.answers ?? []).map((one) => [one.ask, one.answer]),
          ),
        }
      : {},
  );
  const way = ways.find((one) => one.name === name);
  if (!way)
    return (
      <DoodleBox
        label={t("signals.plan.title")}
        title={group.plan?.ask ?? t("signals.plan.which")}
        right={
          <>
            <ExploreButton acting={acting} />
            <DropPlan onDrop={onDrop} />
          </>
        }
      >
        <TapTiles tiles={ways} onPick={setName} />
        <OwnIdea group={group} acting={acting} />
      </DoodleBox>
    );
  const said = answers[way.name] ?? {};
  const picked = wayPicked(way, said);
  const count = way.details?.length ?? 0;
  return (
    <DoodleBox
      label={t("signals.plan.title")}
      title={
        count > 0
          ? t("signals.plan.decide", { count })
          : (group.plan?.ask ?? t("signals.plan.which"))
      }
      right={<DropPlan onDrop={onDrop} />}
    >
      <WayDetails
        ways={ways}
        way={way}
        said={said}
        onWay={setName}
        onAnswer={(ask, answer) => {
          setAnswers({ ...answers, [way.name]: { ...said, [ask]: answer } });
        }}
      />
      <OwnIdea group={group} acting={acting} />
      <BoxFoot>
        <BuildButton group={group} acting={acting} picked={picked} />
        <ExploreButton acting={acting} picked={picked} />
      </BoxFoot>
    </DoodleBox>
  );
}
