// How each result of a line looks: its colour and its own icon, so nobody
// needs the colour to tell them apart.

import { CircleCheck, CircleDashed, CircleX, Contrast } from "lucide-react";

import type { CardPanel } from "@/api/schemas/factory";

export type Result = NonNullable<CardPanel["page"]>["lines"][number]["result"];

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
