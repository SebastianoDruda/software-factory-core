// The results of a line on a card's page: their order, the lines that don't
// work, and how each looks. Each has its colour and its own icon, so nobody
// needs the colour to tell them apart. Shared: the factory's cards and
// Testing's block on Home both show them.

import { CircleCheck, CircleDashed, CircleX, Contrast } from "lucide-react";

import type { CardPanel, FactoryCard } from "../api/schemas/factory.ts";

export type Result = NonNullable<CardPanel["page"]>["lines"][number]["result"];

export type Proven = NonNullable<FactoryCard["proven"]>;

// The results that are not "works", in the order a card shows them.
export const LEFT_OPEN = ["failed", "partly", "untried"] as const;
export type LeftOpen = (typeof LEFT_OPEN)[number];
// Every result, in that order.
export const SHOWN_ORDER = [...LEFT_OPEN, "works"] as const;

// The lines that don't work, the failed ones first.
export const openLines = (proven: Proven | null) =>
  LEFT_OPEN.flatMap((result) =>
    (proven?.[result] ?? []).map((text) => ({ result, text })),
  );

export const RESULT_LOOK = {
  failed: {
    Icon: CircleX,
    icon: "text-type-bug",
    tint: "bg-type-bug/10 text-type-bug",
  },
  partly: {
    Icon: Contrast,
    icon: "text-warning",
    tint: "bg-warning/15 text-[#9a6412]",
  },
  untried: {
    Icon: CircleDashed,
    icon: "text-muted-foreground",
    tint: "bg-secondary text-muted-foreground",
  },
  works: {
    Icon: CircleCheck,
    icon: "text-success",
    tint: "bg-success/12 text-solved-foreground",
  },
} as const satisfies Record<Result, object>;
