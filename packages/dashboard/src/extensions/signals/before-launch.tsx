// Signals before launch (the live app not connected): the personas in a test
// now, each with the moment they are at, and a line for after launch that
// opens how to connect the live app. With new signals there is no such line.
// A page that never had anything says so instead (nothing-yet.tsx).

import { Link } from "react-router";
import { useTranslation } from "react-i18next";

import type { TestNow } from "@/api/client";
import { PersonaFace } from "@/components/kobold-face";
import { CARD } from "@/components/page-bits";
import { testingPath } from "@/lib/routes";
import { testWords } from "@/lib/signals-view";

export function BeforeLaunch({
  app,
  tests,
  onConnect,
}: Readonly<{
  app: string;
  tests: TestNow[];
  // Opens how to connect the live app; left out while there are signals.
  onConnect?: () => void;
}>) {
  if (!onConnect && tests.length === 0) return null;
  return (
    <div className="grid gap-4">
      {tests.length > 0 && <InTests tests={tests} />}
      {onConnect && <ConnectLater app={app} onConnect={onConnect} />}
    </div>
  );
}

// "After launch, connect <app>": only while there are no signals.
function ConnectLater({
  app,
  onConnect,
}: Readonly<{ app: string; onConnect: () => void }>) {
  const t = useTranslation().t;
  return (
    <p className="mx-1 mt-2 text-[12.5px] text-muted-foreground">
      {t("signals.before.afterLaunch")}{" "}
      <button
        type="button"
        onClick={onConnect}
        className="font-semibold text-blue"
      >
        {t("signals.before.connectApp", { app })}
      </button>{" "}
      {t("signals.before.toHear")}
    </p>
  );
}

function InTests({ tests }: Readonly<{ tests: TestNow[] }>) {
  const t = useTranslation().t;
  return (
    <section aria-label={t("signals.before.inTest")} className={CARD}>
      {tests.map((test) => (
        <Link
          key={test.id}
          to={testingPath({ test: test.id })}
          className="flex items-center gap-3 border-t border-border-soft px-5 py-3 text-[13px] text-foreground-2 first:border-t-0 hover:bg-surface"
        >
          <PersonaFace face={test.face} size={26} />
          <span className="font-semibold">{test.name}</span>
          <span aria-live="polite" className="truncate text-muted-foreground">
            <span className="mr-2 font-medium">
              {t("signals.before.inTest")}
            </span>
            {testWords(test, t)}
          </span>
        </Link>
      ))}
    </section>
  );
}
