// How many lines a card's page has, and the ones that don't work, under their
// result.

import { z } from "zod";

export const provenSchema = z.object({
  total: z.number(),
  failed: z.array(z.string()),
  partly: z.array(z.string()),
  untried: z.array(z.string()),
});
