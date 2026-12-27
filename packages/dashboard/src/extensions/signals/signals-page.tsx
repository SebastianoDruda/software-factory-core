// Signals: what the live app reported, typed by where it came from (bug,
// feature request, feedback). The new ones as one stack that Sieve can go
// through (sieve-view.tsx). A signal's own address (/signals/<id>) shows
// the list with the one picked beside it, with Fix, Explore (or Add to an
// exploration it is already about) and Dismiss. A handled signal leaves the
// list; it stays on its persona and, once explored, on its exploration. The
// header says when the live app was last read, with Sync now. On a phone the
// list and the picked signal are two screens, with a link back to the list.
// With none: what the page is for while nothing ever came in (nothing-yet.tsx),
// one quiet line once everything is sorted.

import { Link, useNavigate } from "react-router";
import { ChevronLeft } from "lucide-react";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";

import type { SignalRow, SignalsView } from "@/api/client";
import { ProblemBox } from "@/components/layout/problem-box";
import { cn } from "@/lib/utils";

import { SignalList } from "./signal-list";
import { BeforeLaunch } from "./before-launch";
import { Connecting, NoSignals } from "./no-signals";
import { CARD, Head, Toast } from "@/components/page-bits";
import { SieveView } from "./sieve-view";
import { AddButton } from "./add-button";
import { AddInterview } from "./add-interview";
import { SignalDetail } from "./signal-detail";
import { SyncNow } from "./sync-now";
import { say, useSaid } from "./said";
import { useSignals } from "@/api/use-signals";
import { type Handed, useHanded } from "./use-handed";
import { signalPath } from "@/lib/routes";
import { emptyOf, nextAfter, shownOf, syncLine } from "@/lib/signals-view";

export function SignalsPage({
  open,
  app,
  testing,
}: Readonly<{ open: string | null; app: string; testing: boolean }>) {
  const { data, problem } = useSignals();
  const said = useSaid();
  const t = useTranslation().t;
  return (
    <>
      {problem && <ProblemBox title={t("signals.cannotRead")} text={problem} />}
      {data?.sync.problem && (
        <ProblemBox title={t("signals.syncFailed")} text={data.sync.problem} />
      )}
      {data && (
        <Body
          data={data}
          app={app}
          testing={testing}
          open={open}
          onSaid={say}
        />
      )}
      {said && (
        <Toast
          text={said}
          onOk={() => {
            say(null);
          }}
        />
      )}
    </>
  );
}

// The new signals with Sieve (sieve-view.tsx); a signal picked, as the list
// with the one picked beside it.
function Body({
  data,
  app,
  testing,
  open,
  onSaid,
}: Readonly<{
  data: SignalsView;
  app: string;
  testing: boolean;
  open: string | null;
  onSaid: (said: string) => void;
}>) {
  const t = useTranslation().t;
  const now = new Date();
  const [asked, setAsked] = useState(false);
  // Gone once the live app is connected.
  const connecting = asked && !data.sync.connected;
  const [adding, setAdding] = useState(false);
  const synced = data.sync.connected && (
    <Synced sync={data.sync} now={now} onSaid={onSaid} />
  );
  const addNow = () => {
    setAdding(true);
  };
  const add = (
    <AddInterview open={adding} onOpenChange={setAdding} onSaid={onSaid} />
  );
  const { handed, has } = useSortable(data);
  if (open === null && has)
    return (
      <>
        {add}
        <Sorting
          data={data}
          handed={handed}
          app={app}
          right={synced}
          onAdd={addNow}
          onSaid={onSaid}
        />
      </>
    );
  if (connecting)
    return (
      <Connecting
        app={app}
        onBack={() => {
          setAsked(false);
        }}
      />
    );
  return (
    <>
      {add}
      <Head
        title={t("shell.pages.signals")}
        right={
          <>
            {synced}
            {/* On the empty page, its own Add is the one button. */}
            {emptyOf(data) !== "never" && <AddButton onClick={addNow} />}
          </>
        }
      />
      <Shown
        data={data}
        app={app}
        testing={testing}
        open={open}
        now={now}
        onAdd={addNow}
        onConnect={() => {
          setAsked(true);
        }}
        onSaid={onSaid}
      />
    </>
  );
}

// Whether Sieve's view has anything to show: new signals, tickets (also
// those just given to Bolt) or interviews being read.
function useSortable(data: SignalsView) {
  const handed = useHanded(data);
  const has =
    data.signals.length > 0 ||
    data.sorting.groups.length > 0 ||
    handed.length > 0 ||
    data.interviews.some((one) => one.state !== "read");
  return { handed, has };
}

// The new signals with Sieve, and under them the personas in a test.
function Sorting({
  data,
  handed,
  app,
  right,
  onAdd,
  onSaid,
}: Readonly<{
  data: SignalsView;
  handed: readonly Handed[];
  app: string;
  right: ReactNode;
  onAdd: () => void;
  onSaid: (said: string) => void;
}>) {
  return (
    <SieveView
      data={data}
      handed={handed}
      right={right}
      below={
        !data.sync.connected &&
        data.tests.length > 0 && (
          <div className="mt-4">
            <BeforeLaunch app={app} tests={data.tests} />
          </div>
        )
      }
      onAdd={onAdd}
      onSaid={onSaid}
    />
  );
}

// When the live app was last read, with Sync now.
function Synced({
  sync,
  now,
  onSaid,
}: Readonly<{
  sync: SignalsView["sync"];
  now: Date;
  onSaid: (said: string) => void;
}>) {
  const t = useTranslation().t;
  return (
    <>
      <span className="text-[12.5px] text-muted-foreground">
        {syncLine(sync, now, t)}
      </span>
      <SyncNow onSaid={onSaid} />
    </>
  );
}

// A signal picked: the list with the one picked beside it, and before launch
// the personas in a test. With none: what the page is for while nothing ever
// came in, the personas in a test before launch, or that all is quiet.
function Shown({
  data,
  app,
  testing,
  open,
  now,
  onAdd,
  onConnect,
  onSaid,
}: Readonly<{
  data: SignalsView;
  app: string;
  testing: boolean;
  open: string | null;
  now: Date;
  onAdd: () => void;
  onConnect: () => void;
  onSaid: (said: string) => void;
}>) {
  const empty = emptyOf(data);
  if (empty !== null)
    return (
      <NoSignals
        empty={empty}
        data={data}
        app={app}
        testing={testing}
        onAdd={onAdd}
        onConnect={onConnect}
      />
    );
  return (
    <div className="grid gap-4">
      <Board signals={data.signals} open={open} now={now} onSaid={onSaid} />
      {!data.sync.connected && <BeforeLaunch app={app} tests={data.tests} />}
    </div>
  );
}

// The new signals, and the one picked beside them (on a phone, instead of
// them).
function Board({
  signals,
  open,
  now,
  onSaid,
}: Readonly<{
  signals: SignalRow[];
  open: string | null;
  now: Date;
  onSaid: (said: string) => void;
}>) {
  const t = useTranslation().t;
  const navigate = useNavigate();
  const all = [...signals].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  const shown = shownOf(all, open);
  const picked = open !== null && shown?.id === open;
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[430px_minmax(0,1fr)]">
      <div className={cn(picked && "max-lg:hidden")}>
        <SignalList all={all} shown={shown?.id ?? null} />
      </div>
      <div className={cn("grid gap-3.5", !picked && "max-lg:hidden")}>
        <Link
          to={signalPath(null)}
          className="inline-flex items-center gap-1 text-[13px] font-semibold text-blue lg:hidden"
        >
          <ChevronLeft aria-hidden className="size-[15px]" strokeWidth={2.2} />
          {t("shell.pages.signals")}
        </Link>
        {shown ? (
          <SignalDetail
            key={shown.id}
            signal={shown}
            now={now}
            onDone={(text) => {
              void navigate(signalPath(nextAfter(all, shown.id)));
              onSaid(text);
            }}
            onFailed={onSaid}
          />
        ) : (
          <p
            className={cn(
              CARD,
              "p-[50px] text-center text-[13px] text-muted-foreground",
            )}
          >
            {t("signals.noneNew")}
          </p>
        )}
      </div>
    </div>
  );
}
