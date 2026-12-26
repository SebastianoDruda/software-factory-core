// What the server says of a project's docs/: the list of its pages, and one
// page's Markdown.

import { z } from "zod";

import type { DocPart as CorePart } from "../../../../core/src/index.ts";

export const PARTS = [
  "design",
  "features",
  "built",
  "guides",
  "decisions",
  "lessons",
] as const satisfies readonly CorePart[];

export const docRowSchema = z.object({
  path: z.string(),
  title: z.string(),
  name: z.string().nullable(),
  about: z.string(),
  use: z.string().nullable(),
  lead: z.string().nullable(),
  status: z.string().nullable(),
  date: z.string().nullable(),
  samples: z.array(z.string()),
  part: z.enum(PARTS),
  order: z.number(),
});

export const docsListSchema = z.object({
  pages: z.array(docRowSchema),
  drawn: z.boolean(),
});

export const docPageSchema = z.object({
  path: z.string(),
  markdown: z.string(),
});

export type DocRow = z.infer<typeof docRowSchema>;
export type DocsList = z.infer<typeof docsListSchema>;
export type DocPart = DocRow["part"];
