// Signals on Home: the last ones that came in, the tickets the most people
// reported, and the row it adds to Needs you (signals waiting to be sorted).

import { Bug, Lightbulb, Radar } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import type { SignalRow } from "@/api/client";
import type { SortGroup } from "@/api/schemas/signals";
import { HOME_ROW, HomeBox, HomeEmpty } from "@/components/home/box";
import { NeedsRow } from "@/components/home/needs-row";
import { Markdown } from "@/components/markdown";
import type { HomeInput, WaitingItem } from "@/lib/home-view";
import type { WaitingRows } from "@/lib/page-module";
import { agoOf } from "@/lib/signals-view";

const LAST = 4;
const MOST_REPORTED = 5;

const ICONS: Partial<Record<SignalRow["type"], typeof Bug>> = {
  bug: Bug,
  idea: Lightbulb,
};

function KindIcon({ signal }: Readonly<{ signal: SignalRow }>) {
  const t = useTranslation().t;
  const Icon = ICONS[signal.type] ?? Radar;
  return (
    <Icon
      role="img"
      aria-label={t(`home.signalKind.${signal.type}`)}
      className={
        signal.type === "bug"
          ? "size-4 flex-none text-type-bug"
          : "size-4 flex-none text-blue"
      }
    />
  );
}

// A report is shown by its first line, whatever its length.
const firstLine = (text: string) => text.trim().split("\n")[0] ?? "";

export function SignalsWidget({ input }: Readonly<{ input: HomeInput }>) {
  const t = useTranslation().t;
  return (
    <HomeBox who="sorter" title={t("market.blocks.signals")} to="/signals">
      {input.unread?.signals ? (
        <HomeEmpty words={t("home.unread")} />
      ) : (
        <Last input={input} />
      )}
    </HomeBox>
  );
}

function Last({ input }: Readonly<{ input: HomeInput }>) {
  const t = useTranslation().t;
  const now = new Date();
  const last = [...input.signals]
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
    .slice(0, LAST);
  const topicOf = (id: string) =>
    input.groups.find((group) => group.signals.includes(id))?.topic;
  if (last.length === 0) return <HomeEmpty words={t("home.signalsNone")} />;
  return (
    <>
      {last.map((signal) => (
        <Link key={signal.id} to="/signals" className={HOME_ROW}>
          <KindIcon signal={signal} />
          <span title={signal.text} className="min-w-0 flex-1 truncate">
            <Markdown text={signal.title ?? firstLine(signal.text)} inline />
          </span>
          <span className="max-w-[30%] flex-none truncate text-xs text-muted-foreground max-sm:hidden">
            {topicOf(signal.id) ?? t("home.newSignal")}
          </span>
          <span className="flex-none text-right text-xs whitespace-nowrap text-muted-foreground tabular-nums">
            {agoOf(signal.at, now, t)}
          </span>
        </Link>
      ))}
    </>
  );
}

const reported = (groups: SortGroup[]) =>
  groups
    .filter((group) => group.signals.length > 0)
    .sort((a, b) => b.signals.length - a.signals.length)
    .slice(0, MOST_REPORTED);

export function ReportedWidget({ input }: Readonly<{ input: HomeInput }>) {
  const t = useTranslation().t;
  const tickets = reported(input.groups);
  const most = tickets[0]?.signals.length ?? 1;
  return (
    <HomeBox who="sorter" title={t("market.blocks.reported")} to="/signals">
      {tickets.length === 0 ? (
        <HomeEmpty words={t("home.reportedNone")} />
      ) : (
        <ul className="grid gap-3 border-t border-border-soft px-4 py-4">
          {tickets.map((ticket) => (
            <li key={ticket.id}>
              <Link
                to="/signals"
                className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_24px] items-center gap-3 text-[13px] hover:underline hover:underline-offset-4"
              >
                <span className="truncate" title={ticket.title}>
                  {ticket.title}
                </span>
                <span
                  aria-hidden
                  className="h-2 rounded-r-[4px] bg-blue"
                  style={{
                    width: `${String((ticket.signals.length / most) * 100)}%`,
                  }}
                />
                <span className="text-right font-medium tabular-nums">
                  {ticket.signals.length}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </HomeBox>
  );
}

function SortRow({ item }: Readonly<{ item: WaitingItem }>) {
  const t = useTranslation().t;
  return (
    <NeedsRow
      who="sorter"
      title={item.title}
      about={item.about}
      action={t("home.needs.sort")}
      to="/signals"
    />
  );
}

export const signalWaits: WaitingRows = { sort: SortRow };
