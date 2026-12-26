// The examples of the design pages, made when Kobble is built
// (../docs-examples.ts).

declare module "virtual:docs-examples" {
  import type { Drawn } from "@/lib/docs-drawn";

  export const examples: Drawn["examples"];
  export const usage: Drawn["usage"];
}
