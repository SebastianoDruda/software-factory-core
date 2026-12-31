// A ticket that is really open: what Doodle asks first, with a sketch for each
// answer. The answer opens the exploration, with the sketches on its board.

import { useTranslation } from "react-i18next";

import type { SortGroup } from "@/api/schemas/signals";

import { BoxFoot, DoodleBox } from "./doodle-box";
import { OwnIdea } from "./own-idea";
import { ExploreButton } from "./plan-buttons";
import type { ThingActing } from "./use-thing-act";
import { TapTiles } from "./way-tiles";

export function OpeningBox({
  group,
  acting,
}: Readonly<{ group: SortGroup; acting: ThingActing }>) {
  const t = useTranslation().t;
  const { opening } = group;
  if (!opening) return null;
  return (
    <DoodleBox label={t("signals.plan.questions")} title={opening.ask}>
      <TapTiles
        tiles={opening.answers.map(({ label, ...rest }) => ({
          ...rest,
          name: label,
        }))}
        disabled={acting.busy}
        onPick={(way) => acting.act("explore", { picked: { way } })}
      />
      <OwnIdea group={group} acting={acting} />
      <BoxFoot>
        <ExploreButton acting={acting} />
      </BoxFoot>
    </DoodleBox>
  );
}
