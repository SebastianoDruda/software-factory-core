// A line from a card's page as it stands in a row (the board, the question
// before a merge, Home): its Markdown shown, in the line it sits in. A link is
// its words alone, so a click on it opens the card like the rest.

import type { ReactNode } from "react";

import { Markdown } from "@/components/markdown";

export function CardLine({ text }: Readonly<{ text: string }>) {
  return <Markdown text={text} inline link={Words} />;
}

function Words({ children }: Readonly<{ children: ReactNode }>) {
  return <>{children}</>;
}
