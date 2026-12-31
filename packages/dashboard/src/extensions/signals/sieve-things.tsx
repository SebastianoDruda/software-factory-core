// The tickets in their groups, each with its icon, its name and its count
// (ticket-group.tsx), and under them what was handed off and finished
// (finished.tsx). One given to Bolt stays where it was (use-handed.ts).

import { useTranslation } from "react-i18next";

import type { SignalRow } from "@/api/client";
import type { SortGroup, SortingView } from "@/api/schemas/signals";

import { Finished } from "./finished";
import { GroupIcon } from "./group-icon";
import { withGone } from "./leaving";
import { isPlanned } from "./way-out";
import { aroundOf } from "./row-around";
import { onePress } from "./one-press";
import { LeavingRow, useLeaving } from "./thing-leaving";
import { ThingRow } from "./thing-row";
import { onlyFrom, topicsOf } from "./thing-groups";
import { PlannedSection, WithBoltList } from "./waiting-lists";
import { TicketGroup } from "./ticket-group";
import { type Arrange, arrangeWith } from "./use-arrange";
import { useHeldMoves } from "./use-held-moves";
import { cardOf, type Handed, useExploring } from "./use-handed";

type Props = Readonly<{
  sorting: SortingView;
  byId: Map<string, SignalRow>;
  handed: readonly Handed[];
  // Only the tickets with a signal from this source, when one is picked.
  source: SignalRow["source"] | null;
  // The ticket asked for from the ready row, and that it is in view now.
  asked: string | null;
  onShown: () => void;
  onSaid: (said: string) => void;
}>;

// The open tickets, the ones sliding away and the ones Bolt has, in order.
function useShown(sorting: SortingView, handed: readonly Handed[]) {
  const stays = new Set(handed.map((one) => one.group.id));
  const { shown, gone } = useLeaving(sorting.groups, sorting.done, stays);
  return {
    all: withGone(
      shown,
      handed.map((one) => ({ group: one.group, at: one.place })),
    ),
    gone,
  };
}

// The tickets with a plan or a question of Doodle's, and the others.
const splitPlanned = (groups: SortGroup[]) =>
  [
    groups.filter((one) => isPlanned(one)),
    groups.filter((one) => !isPlanned(one)),
  ] as const;

// One given to Bolt: taken back while that is still possible, and its card
// when that one is held.
function boltHas(sorting: SortingView, group: SortGroup, arrange: Arrange) {
  const card = cardOf(sorting.done, group);
  const at = card?.takeBack ? card.at : undefined;
  return {
    held: card?.held ? card.id : null,
    got: card?.got,
    takeBack: at ? onePress(at, () => arrange.takeBack(at)) : null,
  };
}

export function Things(props: Props) {
  const { sorting, byId, handed, source, asked, onShown, onSaid } = props;
  const t = useTranslation().t;
  const { all, gone } = useShown(sorting, handed);
  useHeldMoves(sorting.done);
  const words = new Map([
    ...handed.flatMap((one) =>
      one.signals.map((signal) => [signal.id, signal] as const),
    ),
    ...byId,
  ]);
  const given = new Set(handed.map((one) => one.group.id));
  const arrange = arrangeWith(onSaid);
  const doing = (id: string) =>
    sorting.working.find((one) => one.id === id)?.did ?? null;
  const withBolt = (group: SortGroup) =>
    given.has(group.id) ? boltHas(sorting, group, arrange) : undefined;
  const exploring = useExploring(handed);
  const row = (group: SortGroup, list: SortGroup[]) =>
    gone.has(group.id) ? (
      <LeavingRow key={group.id} group={group} />
    ) : (
      <ThingRow
        key={group.id}
        group={group}
        signals={group.signals.flatMap((id) => words.get(id) ?? [])}
        working={doing(group.id)}
        around={aroundOf({ group, list, arrange })}
        asked={asked === group.id}
        withBolt={exploring.has(group.id) ? undefined : withBolt(group)}
        exploring={exploring.get(group.id)}
        onShown={onShown}
        onSaid={onSaid}
      />
    );
  const [planned, others] = splitPlanned(onlyFrom(all, words, source));
  return (
    <>
      <PlannedSection
        count={planned.filter((one) => !given.has(one.id)).length}
      >
        {planned.map((group) => row(group, planned))}
      </PlannedSection>
      <WithBoltList done={sorting.done} arrange={arrange} />
      {topicsOf(others).map((topic) => {
        const name = topic.name ?? t("signals.sieve.notSorted");
        return (
          <TicketGroup
            key={topic.name ?? ""}
            icon={
              <GroupIcon
                topic={name}
                chosen={sorting.icons[topic.name ?? ""]}
              />
            }
            title={name}
            count={topic.groups.filter((one) => !given.has(one.id)).length}
            asked={topic.groups.some((one) => one.id === asked)}
            onDrop={(ticket) => {
              void arrange.place({
                group: ticket,
                topic: topic.name,
                before: null,
              });
            }}
          >
            {topic.groups.map((group) => row(group, topic.groups))}
          </TicketGroup>
        );
      })}
      <Finished sorting={sorting} arrange={arrange} />
    </>
  );
}
