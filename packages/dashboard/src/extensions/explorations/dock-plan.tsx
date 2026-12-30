// The plan in Sprocket's wide window (dock.tsx), with the estimate and Hand
// off.

import { useState } from "react";
import { useTranslation } from "react-i18next";

import { type ExplorationPage, messageOf, post } from "@/api/client";
import { handOffProblem } from "@/i18n/server-texts";

import { HandOffRow } from "./dock-parts";
import { PlanView } from "./plan-view";
import { TopBarPress } from "./top-bar-press";

// Wide: the plan beside the chat (on a narrow screen, in its place), with
// the estimate and Hand off.
export function DockPlan({
  page,
  onProblem,
  onSend,
}: Readonly<{
  page: ExplorationPage;
  onProblem: (text: string | null) => void;
  // Sent to be built: the chat shows what comes of it.
  onSend: () => void;
}>) {
  const t = useTranslation().t;
  const [pending, setPending] = useState<string | null>(null);
  const press = (path: string, body: object) => {
    onProblem(null);
    setPending(path);
    onSend();
    post(`/api/kobble/explorations/${path}`, {
      id: page.exploration.id,
      ...body,
    })
      // Hand off is a turn for Doodle, answered in the chat beside; the
      // window closes (useGone) once the exploration is handed off.
      .catch((error: unknown) => {
        // The window stays open, with the problem in plain words.
        onProblem(handOffProblem(messageOf(error), t));
      })
      .finally(() => {
        setPending(null);
      });
  };
  return (
    <TopBarPress value={{ press, pending }}>
      <aside className="flex min-w-0 flex-1 flex-col border-line-soft bg-muted lg:w-[380px] lg:flex-none lg:border-l">
        <PlanView page={page} />
        <HandOffRow page={page} press={press} pending={pending} />
      </aside>
    </TopBarPress>
  );
}
