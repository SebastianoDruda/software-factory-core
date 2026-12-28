// The widgets on what the factory produced: the week in four numbers, the
// merges of two weeks as a chart, and the last ones by name.

import { GitMerge } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import type { FactoryState } from "@/api/client";
import type { Week } from "@/api/schemas/home";
import { HOME_ROW, HomeBox, HomeEmpty } from "@/components/home/box";
import { type BarDay } from "@/components/home/day-bars";
import { LazyDayBars } from "@/components/home/lazy-day-bars";
import { agoOf } from "@/lib/signals-view";

import { useWeek } from "./use-week";

type Read = Extract<Week, { state: "read" }>;
type Day = Read["days"][number];

// "27 Dec", in the page's language.
function dayName(date: string, language: string): string {
  return new Intl.DateTimeFormat(language, {
    day: "numeric",
    month: "short",
  }).format(new Date(`${date}T12:00:00`));
}

// What a widget says instead of numbers: they are being read, cannot be read,
// or there is nothing to read them from.
function Instead({ week }: Readonly<{ week: Week | null }>) {
  const t = useTranslation().t;
  const words = {
    failed: t("home.week.failed"),
    none: t("home.week.none"),
    reading: t("home.week.reading"),
    read: "",
  };
  return <HomeEmpty words={words[week?.state ?? "reading"]} />;
}

type Measure = {
  id: "merged" | "versions" | "bugs" | "minutes";
  value: (day: Omit<Day, "date">) => number | null;
};

const MEASURES: Measure[] = [
  { id: "merged", value: (day) => day.merged },
  { id: "versions", value: (day) => day.versions },
  { id: "bugs", value: (day) => day.bugs },
  { id: "minutes", value: (day) => day.minutes },
];

// A time in minutes as people say it: under an hour in minutes, else hours.
function useTime() {
  const t = useTranslation().t;
  return (minutes: number) =>
    minutes < 60
      ? { n: minutes, unit: t("home.week.min") }
      : { n: Math.round(minutes / 60), unit: t("home.week.hours") };
}

function Cell({
  measure,
  week,
}: Readonly<{ measure: Measure; week: Read | null }>) {
  const { t, i18n } = useTranslation();
  const time = useTime();
  const name = t(`home.week.${measure.id}`);
  const total = week ? measure.value(week.week) : null;
  const asTime = measure.id === "minutes";
  const shown = (value: number) =>
    asTime ? time(value) : { n: value, unit: "" };
  const spoken = (value: number) => {
    const { n, unit } = shown(value);
    return unit ? `${String(n)} ${unit}` : String(n);
  };
  const days: BarDay[] = (week?.days.slice(-7) ?? []).map((day) => {
    const value = measure.value(day);
    const words = value === null ? t("home.week.noDay") : spoken(value);
    return {
      day: day.date,
      value,
      said: `${dayName(day.date, i18n.language)}: ${words}`,
    };
  });
  return (
    <div
      data-stat={measure.id}
      className="flex min-h-[92px] flex-1 basis-[45%] flex-col items-start justify-between gap-3 bg-card px-4 py-4 @3xl:basis-0 @3xl:flex-row @3xl:items-end"
    >
      <span className="grid gap-2">
        <span className="text-[13px] text-muted-foreground">{name}</span>
        <span className="text-[28px] leading-none font-semibold tracking-[-0.02em] tabular-nums">
          {total === null ? "–" : shown(total).n}
          {total !== null && shown(total).unit && (
            <span className="ml-0.5 text-[15px]">{shown(total).unit}</span>
          )}
        </span>
      </span>
      {week ? (
        <LazyDayBars
          days={days}
          label={t("home.week.perDay", { name })}
          width={74}
          height={36}
        />
      ) : (
        <span className="h-9 w-[74px] flex-none" />
      )}
    </div>
  );
}

export function FactoryWidget({ state }: Readonly<{ state: FactoryState }>) {
  const t = useTranslation().t;
  const week = useWeek(state.work?.read);
  const read = week?.state === "read" ? week : null;
  // Being read: the four places are there already, so nothing jumps.
  const waiting = week === null || week.state === "reading";
  return (
    <HomeBox
      who="builder"
      title={t("market.blocks.factory")}
      to="/factory"
      note={
        <span className="truncate text-xs text-muted-foreground">
          {t("home.week.lastSeven")}
        </span>
      }
      className="@container"
    >
      {read || waiting ? (
        <div className="flex flex-wrap gap-px border-t border-border-soft bg-border-soft">
          {MEASURES.filter(
            (measure) =>
              !read || measure.id !== "versions" || read.week.versions !== null,
          ).map((measure) => (
            <Cell key={measure.id} measure={measure} week={read} />
          ))}
        </div>
      ) : (
        <Instead week={week} />
      )}
    </HomeBox>
  );
}

export function PerDayWidget({ state }: Readonly<{ state: FactoryState }>) {
  const { t, i18n } = useTranslation();
  const week = useWeek(state.work?.read);
  const read = week?.state === "read" ? week : null;
  const name = t("market.blocks.per-day");
  // The days under the bars: each week's first, and today.
  const tickOf = (at: number, today: number, date: string) => {
    if (at === today) return t("home.week.today");
    return at % 7 === 0 ? dayName(date, i18n.language) : "";
  };
  const days: BarDay[] = (read?.days ?? []).map((day, at, all) => ({
    day: day.date,
    value: day.merged,
    said: t("home.week.mergedOn", {
      count: day.merged,
      day: dayName(day.date, i18n.language),
    }),
    tick: tickOf(at, all.length - 1, day.date),
  }));
  return (
    <HomeBox
      who="builder"
      title={name}
      to="/factory"
      note={
        <span className="truncate text-xs text-muted-foreground">
          {t("home.week.twoWeeks")}
        </span>
      }
    >
      {read ? (
        <div className="border-t border-border-soft px-3 pt-3 pb-2">
          <LazyDayBars
            days={days}
            label={name}
            width="100%"
            height={150}
            axes
          />
        </div>
      ) : (
        <Instead week={week} />
      )}
    </HomeBox>
  );
}

export function MergedWidget({ state }: Readonly<{ state: FactoryState }>) {
  const t = useTranslation().t;
  const week = useWeek(state.work?.read);
  return (
    <HomeBox who="builder" title={t("market.blocks.merged")} to="/factory">
      {week?.state === "read" ? (
        <Recent merged={week.recent} />
      ) : (
        <Instead week={week} />
      )}
    </HomeBox>
  );
}

function Recent({ merged }: Readonly<{ merged: Read["recent"] }>) {
  const t = useTranslation().t;
  const now = new Date();
  if (merged.length === 0)
    return <HomeEmpty words={t("home.week.nothingMerged")} />;
  return <>{merged.map(row)}</>;
  function row(one: Read["recent"][number]) {
    const inside = (
      <>
        <GitMerge aria-hidden className="size-4 flex-none text-merged" />
        <span title={one.title} className="min-w-0 flex-1 truncate">
          {one.title}
        </span>
        <span className="flex-none text-xs text-muted-foreground">
          {agoOf(one.at, now, t)}
        </span>
      </>
    );
    return one.number === null ? (
      <a
        key={one.url}
        href={one.url}
        target="_blank"
        rel="noreferrer"
        className={HOME_ROW}
      >
        {inside}
      </a>
    ) : (
      <Link
        key={one.url}
        to={`/factory?open=${String(one.number)}`}
        className={HOME_ROW}
      >
        {inside}
      </Link>
    );
  }
}
