// Signals on the page: its page (/signals) with the count of what waits
// in the sidebar, its widgets on Home, and the live app's card in Settings.
// The app mounts it only while Signals is installed.

import { Inbox } from "lucide-react";
import { useTranslation } from "react-i18next";

import { useSignals } from "@/api/use-signals";
import { PageCount } from "@/components/layout/page-count";
import { useReport } from "@/lib/meet";
import { plannerNow, sorterLast, sorterNow } from "@/lib/meet-view";
import type { PageModule, PageProps } from "@/lib/page-module";

import { ReportedWidget, signalWaits, SignalsWidget } from "./home-block";
import { LiveAppCard } from "./live-app-card";
import { SignalsPage } from "./signals-page";

function Page({ state, open }: PageProps) {
  const testing = state.addOns.some((one) => one.id === "testing" && one.on);
  return <SignalsPage open={open} app={state.company.name} testing={testing} />;
}

// What waits for you, so a badge.
function Count() {
  const { data } = useSignals();
  return <PageCount n={data?.counts.waiting ?? 0} badge />;
}

// Doodle: at work while it plans a ticket. It reports nothing it did last,
// so that stays its last exploration.
function usePlannerReport(data: ReturnType<typeof useSignals>["data"]) {
  const t = useTranslation().t;
  const { now, job } = plannerNow(data?.sorting.auto.planning ?? null, t);
  useReport("explorer", now ? { now, job, last: null } : null);
}

// Sieve: at work while it sorts the new signals or tries out a bug;
// otherwise resting, with what waits for a person.
function Watch() {
  const t = useTranslation().t;
  const { data } = useSignals();
  const sorting = data?.sorting;
  const { now, job } = sorterNow(
    sorting?.sorting ?? false,
    sorting?.unsorted.length ?? 0,
    sorting?.groups.some((one) => one.tryOut?.state === "running") ?? false,
    t,
  );
  const last = sorterLast(data?.counts.waiting ?? 0, t);
  useReport("sorter", now || last ? { now, last, job } : null);
  usePlannerReport(data);
  return null;
}

export const signals: PageModule = {
  id: "signals",
  pages: [
    {
      id: "signals",
      Page,
      sidebar: {
        group: "work",
        icon: <Inbox aria-hidden />,
        color: "var(--stage-signals)",
        Count,
      },
      Watch,
    },
  ],
  blocks: ({ input }) => ({
    signals: <SignalsWidget input={input} />,
    reported: <ReportedWidget input={input} />,
  }),
  waits: signalWaits,
  settings: (t) => [
    {
      name: t("settings.sections.liveApp"),
      tab: "Connections",
      body: <LiveAppCard />,
    },
  ],
};
