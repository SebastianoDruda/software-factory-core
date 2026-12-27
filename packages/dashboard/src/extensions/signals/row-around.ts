// What one row can do in the list it is in: take another before it, move up
// or down.

import type { SortGroup } from "@/api/schemas/signals";

import type { Around } from "./thing-open";
import { stepTo } from "./step-to";
import type { Arrange } from "./use-arrange";

export function aroundOf({
  group,
  list,
  arrange,
}: Readonly<{
  group: SortGroup;
  list: readonly SortGroup[];
  arrange: Arrange;
}>): Around {
  const ids = list.map((one) => one.id);
  return {
    onPlaceBefore: (ticket) => {
      void arrange.place({
        group: ticket,
        topic: group.topic,
        before: group.id,
      });
    },
    onStep: (step) => {
      const before = stepTo(ids, group.id, step);
      if (before !== undefined) void arrange.place({ group: group.id, before });
    },
  };
}
