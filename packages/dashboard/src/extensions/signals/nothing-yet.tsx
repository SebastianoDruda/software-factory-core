// Signals that never heard anything: what the page is for, Add as the one
// button, and under it the other ways a first signal comes in (Mimic sent
// into the app, the live app connected). The faces are the personas', or
// stand-ins while there is none.

import { Plus, Send } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import type { Face } from "@/api/client";
import { useRead } from "@/api/query";
import { personasSchema } from "@/api/schemas/personas";
import { EmptyPage } from "@/components/empty-page";
import { Button } from "@/components/ui/button";
import { testingPath } from "@/lib/routes";

import { HeardPicture } from "./heard-picture";

const STAND_INS: Face[] = [
  { hat: "cap", color: "blue" },
  { hat: "toque", color: "amber" },
  { hat: "beret", color: "teal" },
];

export function NothingYet({
  testing,
  onAdd,
  onConnect,
}: Readonly<{
  // Testing is installed, so Mimic can be sent in.
  testing: boolean;
  onAdd: () => void;
  // Opens how to connect the live app; left out once it is connected.
  onConnect?: () => void;
}>) {
  const t = useTranslation().t;
  const { data } = useRead("/api/kobble/personas", personasSchema);
  const faces = data?.personas.length
    ? data.personas.slice(0, 4).map((persona) => persona.face)
    : STAND_INS;
  return (
    <EmptyPage
      picture={<HeardPicture faces={faces} />}
      title={t("signals.empty.title")}
      text={t("signals.empty.text")}
      action={
        <Button size="pill" onClick={onAdd}>
          <Plus aria-hidden />
          {t("signals.add.button")}
        </Button>
      }
      quiet={
        (testing || onConnect) && (
          <>
            {testing && (
              <Button
                asChild
                size="pill"
                variant="ghost"
                className="text-muted-foreground"
              >
                <Link to={testingPath()}>
                  <Send aria-hidden />
                  {t("signals.empty.send")}
                </Link>
              </Button>
            )}
            {onConnect && (
              <Button
                size="pill"
                variant="ghost"
                className="text-muted-foreground"
                onClick={onConnect}
              >
                {t("signals.empty.connect")}
              </Button>
            )}
          </>
        )
      }
    />
  );
}
