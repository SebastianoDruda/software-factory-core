// What the Signals page shows with no signals: what it is for while nothing
// ever came in (nothing-yet.tsx), the personas in a test before launch, or
// that all is quiet. And how to connect the live app, opened from it.

import { PageHead } from "@/components/layout/page-head";
import { ArrowLeft } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { SignalsView } from "@/api/client";

import { Button } from "@/components/ui/button";
import type { emptyOf } from "@/lib/signals-view";

import { BeforeLaunch } from "./before-launch";
import { AllQuiet, ConnectSignals } from "./empty";
import { NothingYet } from "./nothing-yet";

export function NoSignals({
  empty,
  data,
  app,
  testing,
  onAdd,
  onConnect,
}: Readonly<{
  empty: NonNullable<ReturnType<typeof emptyOf>>;
  data: SignalsView;
  app: string;
  testing: boolean;
  onAdd: () => void;
  onConnect: () => void;
}>) {
  const t = useTranslation().t;
  const connect = data.sync.connected ? undefined : onConnect;
  if (empty === "never")
    return <NothingYet testing={testing} onAdd={onAdd} onConnect={connect} />;
  if (data.sync.connected)
    return <AllQuiet app={app} sync={data.sync} now={new Date()} />;
  return (
    <>
      {empty === "sorted" && (
        <p className="mx-1 text-[13px] text-muted-foreground">
          {t("signals.quietTitle")}
        </p>
      )}
      <BeforeLaunch app={app} tests={data.tests} onConnect={connect} />
    </>
  );
}

// How to connect the live app, with the way back.
export function Connecting({
  app,
  onBack,
}: Readonly<{ app: string; onBack: () => void }>) {
  const t = useTranslation().t;
  return (
    <>
      <PageHead
        title={t("shell.pages.signals")}
        actions={
          <Button variant="ring" onClick={onBack}>
            <ArrowLeft aria-hidden />
            {t("signals.empty.back")}
          </Button>
        }
      />
      <ConnectSignals app={app} />
    </>
  );
}
