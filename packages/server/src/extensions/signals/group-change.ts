// Changes one of Sieve's things as it is kept now.

import type { KobbleStore } from "@software-factory/core";

import type { SortGroup } from "./sorter-helpers.ts";

export function changeGroup(
  store: KobbleStore,
  id: string,
  next: (group: SortGroup) => SortGroup,
): void {
  const sorting = store.sorting();
  store.saveSorting({
    ...sorting,
    groups: sorting.groups.map((one) => (one.id === id ? next(one) : one)),
  });
}
