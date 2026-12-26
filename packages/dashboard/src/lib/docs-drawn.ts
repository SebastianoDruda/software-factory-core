// What the app hands the Docs page about Kobble's own parts, built in when
// Kobble was built: the examples of the design pages, drawn, by their code,
// and in how many places each component is used.

import type { ComponentType, ReactNode } from "react";

export type Usage = {
  total: number;
  areas: { name: string; count: number }[];
};

export type Drawn = {
  examples: Partial<Record<string, ComponentType>>;
  usage: Partial<Record<string, Usage>>;
};

// A stage of the work, for the features' overview.
export type StageLook = { id: string; icon: ReactNode; color: string };
