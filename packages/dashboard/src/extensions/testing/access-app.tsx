// One app's row: how Mimic's try went, and the one button for what is
// missing.

import { AppWindow, UserPlus, Wrench } from "lucide-react";
import type { TFunction } from "i18next";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import type { Access as State } from "@/api/schemas/testing";
import { Button } from "@/components/ui/button";
import { cardPath } from "@/lib/routes";

import { Row, type Sign } from "./access-row";
import type { Access } from "./use-access";

type App = State["apps"][number];

export const usable = (app: App) =>
  app.state === "signed-in" || app.state === "open";

function signOf(app: App, state: State): Sign {
  if (app.state === "looking") {
    const first = state.apps.find((one) => one.state === "looking");
    return state.running && !state.waiting && first === app
      ? "running"
      : "todo";
  }
  return usable(app) ? "done" : "yours";
}

export function AppRow({
  app,
  state,
  access,
}: Readonly<{ app: App; state: State; access: Access }>) {
  const t = useTranslation().t;
  const lacks = app.state === "no-sign-in" || app.state === "broken";
  return (
    <Row
      sign={signOf(app, state)}
      icon={<AppWindow aria-hidden />}
      name={app.name}
      says={saysOf(app, state.running, t)}
    >
      {app.why && !usable(app) && (
        <p className="text-xs leading-snug break-words">{app.why}</p>
      )}
      {lacks && app.card !== null && (
        <Link to={cardPath(app.card)} className="text-xs underline">
          {t("testing.access.card", { n: app.card })}
        </Link>
      )}
      {lacks && app.card === null && !state.running && (
        <Button
          size="pill-sm"
          variant="outline"
          className="w-fit"
          busy={access.busy}
          onClick={() => {
            access.addCard(app.id);
          }}
        >
          {app.state === "broken" ? (
            <Wrench aria-hidden />
          ) : (
            <UserPlus aria-hidden />
          )}
          {app.state === "broken"
            ? t("testing.access.fix")
            : t("testing.access.addOne")}
        </Button>
      )}
    </Row>
  );
}

// What a row says of its app.
function saysOf(app: App, running: boolean, t: TFunction): string {
  const who = app.who ?? "";
  switch (app.state) {
    case "looking": {
      return running ? "" : t("testing.access.notTried");
    }
    case "signed-in": {
      return who
        ? t("testing.access.signedIn", { who })
        : t("testing.access.signedInPerson");
    }
    case "open": {
      return t("testing.access.open");
    }
    case "no-sign-in": {
      return who
        ? t("testing.access.noSignIn", { who })
        : t("testing.access.noSignInPerson");
    }
    case "broken": {
      return t("testing.access.broken");
    }
    default: {
      return t("testing.access.untried");
    }
  }
}
