// Where a link in an Expert's why leads.

export type WhyTarget =
  | { kind: "card"; thing: string }
  | { kind: "ticket"; number: number }
  | { kind: "doc"; path: string }
  | { kind: "web"; href: string }
  | { kind: "none" };

export function whyTarget(href: string): WhyTarget {
  const thing = /^card:([\w-]+)$/.exec(href)?.[1];
  if (thing) return { kind: "card", thing };
  const number = /^ticket:#?(\d+)$/.exec(href)?.[1];
  if (number) return { kind: "ticket", number: Number(number) };
  // A page of the docs, as the Docs page names it.
  const page = /^docs\/([^?#]+)\.md$/.exec(href)?.[1];
  if (page && !href.includes("..")) return { kind: "doc", path: page };
  if (/^https?:\/\//.test(href)) return { kind: "web", href };
  return { kind: "none" };
}
