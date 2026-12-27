// In how many places a component is used, counted when Kobble was built.

import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import type { Usage } from "@/lib/docs-drawn";

const AREAS = [
  "shared",
  "app",
  "connect",
  "devices",
  "home",
  "marketplace",
  "settings",
  "setup",
  "support",
  "system",
  "updates",
  "docs",
  "explorations",
  "factory",
  "personas",
  "releases",
  "signals",
  "testing",
] as const;

// Where each area is seen in the app; an area without a page of its own
// (shared pieces, the frame, setup, Sprocket) is only named.
const PLACES: Partial<Record<string, string>> = {
  connect: "/settings",
  devices: "/settings",
  home: "/home",
  marketplace: "/marketplace",
  settings: "/settings",
  system: "/system",
  updates: "/settings",
  docs: "/docs",
  explorations: "/planning",
  factory: "/factory",
  personas: "/testing",
  releases: "/shipping",
  signals: "/signals",
  testing: "/testing",
};

export function UsedIn({ usage }: Readonly<{ usage: Usage }>) {
  const t = useTranslation().t;
  const most = Math.max(1, ...usage.areas.map((area) => area.count));
  const nameOf = (name: string) => {
    const known = AREAS.find((one) => one === name);
    return known ? t(`docs.areas.${known}`) : name;
  };
  return (
    <section className="grid gap-3">
      <h2 className="text-lg font-semibold tracking-tight">
        {t("docs.usedIn", { count: usage.total })}
      </h2>
      <ul className="grid gap-x-8 gap-y-2.5 rounded-xl bg-card px-4 py-4 text-[13px] shadow-card sm:grid-cols-2">
        {usage.areas.map((area) => (
          <li
            key={area.name}
            className="grid grid-cols-[104px_1fr_auto] items-center gap-3"
          >
            <AreaName to={PLACES[area.name]} name={nameOf(area.name)} />
            <span className="h-1.5 rounded-full bg-surface-2">
              <span
                className="block h-full rounded-full bg-foreground-2"
                style={{ width: `${String((area.count / most) * 100)}%` }}
              />
            </span>
            <span className="text-xs text-muted-foreground tabular-nums">
              {area.count}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function AreaName({
  to,
  name,
}: Readonly<{ to: string | undefined; name: string }>) {
  if (!to) return <span className="truncate">{name}</span>;
  return (
    <Link to={to} className="truncate font-medium text-blue hover:underline">
      {name}
    </Link>
  );
}
