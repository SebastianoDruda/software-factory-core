// Shipping before anything happened: what a person gets, Start (Parcel looks
// for the way the project deploys already) and, quietly, the way to the
// first version.

import { Play, Package } from "lucide-react";
import { useTranslation } from "react-i18next";

import { EmptyPage } from "@/components/empty-page";
import { ProblemBox } from "@/components/layout/problem-box";
import { Button } from "@/components/ui/button";

import { useAction } from "./actions";
import { LOOK_PATH } from "./connect-line";
import { ParcelHead } from "./parcel-head";

export function NotStarted({
  onFirstVersion,
}: Readonly<{ onFirstVersion: () => void }>) {
  const t = useTranslation().t;
  const action = useAction();
  return (
    <div className="grid gap-3">
      {action.said && (
        <ProblemBox
          title={t("releases.empty.didNotStart")}
          text={action.said}
        />
      )}
      <EmptyPage
        picture={<ParcelHead size={72} />}
        title={t("releases.empty.title")}
        text={t("releases.empty.text")}
        action={
          <Button
            disabled={action.working}
            onClick={() => {
              action.ask(LOOK_PATH, {});
            }}
          >
            <Play aria-hidden />
            {t("releases.empty.start")}
          </Button>
        }
        quiet={
          <Button
            variant="ghost"
            className="text-muted-foreground"
            onClick={onFirstVersion}
          >
            <Package aria-hidden />
            {t("releases.empty.first")}
          </Button>
        }
      />
    </div>
  );
}
