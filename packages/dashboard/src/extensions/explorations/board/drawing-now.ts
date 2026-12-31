// The card Doodle draws while it still writes it: on the board from its first
// second, where the finished one will stand, joined to what it will come
// from (the server's came-from.ts). It is on this page only, never kept.

import type { ExplorationPage } from "../../../api/client.ts";

export const DRAWING_NOW = "drawing-now";

export function withDrawing(page: ExplorationPage): ExplorationPage {
  const { drawing } = page.talk;
  // A card that is changed is there already: it glows.
  if (!drawing || drawing.card) return page;
  const { things, links } = page.board;
  const from =
    things.findLast(
      (one) =>
        (one.kind === "card" && !one.away) ||
        one.kind === "diagram" ||
        one.kind === "choice" ||
        one.kind === "prototype",
    ) ?? things.find((one) => one.kind === "idea");
  return {
    ...page,
    board: {
      ...page.board,
      things: [
        ...things,
        {
          id: DRAWING_NOW,
          kind: "card",
          by: "kobold",
          agreed: false,
          place: null,
          title: drawing.title ?? "",
          versions: [],
          shown: 0,
        },
      ],
      links: from
        ? [
            ...links,
            { id: DRAWING_NOW, from: from.id, to: DRAWING_NOW, label: "" },
          ]
        : links,
    },
  };
}
