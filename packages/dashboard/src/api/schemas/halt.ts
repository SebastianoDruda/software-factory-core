// A stop that asks nothing (server: builder/halt.ts): why, and what the
// programs said.

import { z } from "zod";

import type { HaltView as Served } from "../../../../server/src/halt-view.ts";

export const haltSchema = z.object({
  why: z.enum([
    "download",
    "install",
    "push",
    "tests",
    "timeout",
    "cant",
    "moved",
    "error",
    "start",
  ]),
  job: z.enum(["merge", "resolve", "build", "try"]),
  server: z.string().nullable(),
  tries: z.number(),
  minutes: z.number(),
  detail: z.string(),
  told: z
    .object({
      headline: z.string(),
      means: z.string(),
      advice: z.string().optional(),
      change: z.string().optional(),
    })
    .optional(),
}) satisfies z.ZodType<Served>;
