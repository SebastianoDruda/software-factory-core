// What Home reads (GET /api/home-layout): the team's arrangement of Home,
// or null when nobody arranged it yet. The server's Layout is not exported,
// so the page's own Layout (lib/home-layout.ts) is inferred from here.

import { z } from "zod";

import type { WeekView as ServedWeek } from "../../../../server/src/extensions/factory/week-kept.ts";

export const layoutSchema = z.object({
  order: z.array(z.string()),
  hidden: z.array(z.string()),
  // The blocks shown half width; missing from a file kept before widths.
  half: z.array(z.string()).optional(),
});

export type KeptLayout = z.infer<typeof layoutSchema>;

// No named type on the server: built inline in the route
// (home-layout.ts: `{ layout: layoutIn(file) }`).
export const homeLayoutSchema = z.object({
  layout: layoutSchema.nullable(),
});

const totals = {
  merged: z.number(),
  versions: z.number().nullable(),
  bugs: z.number(),
  minutes: z.number().nullable(),
};

export const weekSchema = z.discriminatedUnion("state", [
  z.object({ state: z.literal("none") }),
  z.object({ state: z.literal("reading") }),
  z.object({ state: z.literal("failed") }),
  z.object({
    state: z.literal("read"),
    days: z.array(z.object({ date: z.string(), ...totals })),
    week: z.object(totals),
    recent: z.array(
      z.object({
        title: z.string(),
        url: z.string(),
        number: z.number().nullable(),
        at: z.string(),
      }),
    ),
  }),
]) satisfies z.ZodType<ServedWeek>;

export type Week = z.infer<typeof weekSchema>;

// GET /api/home: each block's data, by the extension's own block ids.
export const homeDataSchema = z.object({
  blocks: z.looseObject({ factory: weekSchema.optional() }),
});
