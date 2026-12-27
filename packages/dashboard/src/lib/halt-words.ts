// What a stop that asks nothing says (server: builder/halt.ts): one sentence,
// and under it a line. Kept apart from the component so it is checked on its
// own, and shared with the Stuck bar (lib/stuck-view.ts).

import type { TFunction } from "i18next";

import type { FactoryView } from "../api/schemas/factory.ts";

export type Halt = FactoryView["halted"][number]["halt"];

export const haltTitle = (halt: Halt, t: TFunction): string =>
  t(`factory.halt.title.${halt.job}`, {
    reason: t(`factory.halt.reason.${halt.why}`),
  });

export function haltText(halt: Halt, t: TFunction): string {
  if (halt.why !== "download") return t(`factory.halt.next.${halt.job}`);
  const said = { times: halt.tries, minutes: halt.minutes };
  return halt.server
    ? t("factory.halt.download", { ...said, server: halt.server })
    : t("factory.halt.downloadUnnamed", said);
}
