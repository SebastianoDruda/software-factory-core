// What the Signals page has to say (said.ts), as a toast until OK. It goes
// with the page and comes back with it.

import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { mayPressNow, onMayPress } from "@/api/page-key";
import { KoboldHead } from "@/components/kobold-face";

import { say, useSaid } from "./said";

export function useSaidToast() {
  const t = useTranslation().t;
  const said = useSaid();
  // "This browser can't press yet" goes once it is let in, also when the page
  // is not loaded again for something typed.
  useEffect(
    () =>
      onMayPress(() => {
        if (mayPressNow() && said === t("shell.cannotPress")) say(null);
      }),
    [said, t],
  );
  useEffect(() => {
    if (said === null) return;
    const id = toast(said, {
      duration: Infinity,
      icon: <KoboldHead size={20} />,
      action: {
        label: t("signals.ok"),
        onClick: () => {
          say(null);
        },
      },
    });
    return () => {
      toast.dismiss(id);
    };
  }, [said, t]);
}
