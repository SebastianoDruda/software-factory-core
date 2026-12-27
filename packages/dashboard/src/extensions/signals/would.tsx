// "What I'd do: …": Sieve's suggestion, under the description of a ticket
// that can go to Bolt. A ticket to explore has none: there the way is open.

import { useTranslation } from "react-i18next";

import type { SortGroup } from "@/api/schemas/signals";

import { KoboldFaceOf } from "./sieve-bits";
import { wouldOf } from "./way-out";

export function Would({
  group,
  small = false,
}: Readonly<{ group: SortGroup; small?: boolean }>) {
  const t = useTranslation().t;
  const would = wouldOf(group);
  if (!would) return null;
  const words = (
    <>
      <b className="font-semibold">{t("signals.sieve.would")}</b> {would}
    </>
  );
  if (small)
    return <span className="block text-[12.5px] break-words">{words}</span>;
  return (
    <div className="flex gap-2.5 rounded-xl bg-ground px-3.5 py-3 text-[14px] leading-relaxed">
      <span className="mt-px flex-none">
        <KoboldFaceOf who="sorter" size={22} />
      </span>
      <p className="m-0 min-w-0 break-words">{words}</p>
    </div>
  );
}
