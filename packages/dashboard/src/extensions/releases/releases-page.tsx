// Shipping: the last release on its way out, the coming release Parcel keeps
// ready, and the ones shipped. Releases are tags and releases on the
// connected GitHub repository; what Parcel packed is kept on this computer.

import { LoaderCircle } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";

import { useRead } from "@/api/query";
import { releasesViewSchema } from "@/api/schemas/releases";
import { PageHead } from "@/components/layout/page-head";
import { ProblemBox } from "@/components/layout/problem-box";
import { CARD } from "@/components/page-bits";
import { cn } from "@/lib/utils";

import { ConnectLine } from "./connect-line";
import { NotStarted } from "./not-started";
import { ParcelHead } from "./parcel-head";
import { PastReleases } from "./past-releases";
import { ReadyBox } from "./ready-box";
import { StepsBox } from "./steps-box";
import { goingOf, neverStarted, shownOf } from "./view";
import type { ReleasesView } from "@/api/client";

type Connected = Extract<ReleasesView, { connected: true }>;

export function ReleasesPage() {
  const t = useTranslation().t;
  const shown = shownOf(useRead("/api/releases", releasesViewSchema));
  return (
    <>
      <PageHead title={t("shell.pages.releases")} about={t("releases.about")} />
      {shown.state === "loading" && (
        <p
          role="status"
          className="flex items-center gap-2 text-[13px] text-muted-foreground"
        >
          <LoaderCircle aria-hidden className="size-4 animate-spin" />
          {t("releases.reading")}
        </p>
      )}
      {shown.state === "problem" && (
        <ProblemBox title={t("releases.couldNotRead")} text={shown.text} />
      )}
      {shown.state === "no-repository" && (
        <ProblemBox
          title={t("releases.needsRepository.title")}
          text={`${t("releases.needsRepository.text")} [${t("releases.needsRepository.link")}](/settings)`}
        />
      )}
      {shown.state === "ready" && <Ready view={shown.view} />}
    </>
  );
}

function Ready({ view }: Readonly<{ view: Connected }>) {
  // What was shipped from this page, so its steps show once it is out.
  const [shipped, setShipped] = useState<string | null>(null);
  // Past the empty page without Start; in the address, so back works.
  const [params, setParams] = useSearchParams();
  const coming = view.coming.next !== null;
  const justShipped = view.last !== null && shipped === view.last;
  const onItsWay = view.last !== null && goingOf(view) !== "shipped";
  if (neverStarted(view) && !params.has("first"))
    return (
      <NotStarted
        onFirstVersion={() => {
          setParams({ first: "" });
        }}
      />
    );
  return (
    <div className="grid gap-6">
      {(onItsWay || justShipped) && <StepsBox view={view} />}
      {coming && <ReadyBox view={view} onShipped={setShipped} />}
      {!coming && !onItsWay && !justShipped && <Nothing />}
      {view.connect.line && <ConnectLine line={view.connect.line} />}
      <PastReleases past={view.past} />
    </div>
  );
}

function Nothing() {
  const t = useTranslation().t;
  return (
    <section className={cn(CARD, "flex flex-wrap items-center gap-4 p-6")}>
      <ParcelHead size={48} />
      <div className="grid min-w-0 flex-1 basis-48 gap-1">
        <h2 className="text-[15px] font-semibold">{t("releases.nothing")}</h2>
        <p className="text-[13px] text-muted-foreground">
          {t("releases.nothingAbout")}
        </p>
      </div>
    </section>
  );
}
