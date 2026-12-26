// Which stage of the work a folder of the features is about, by its name (the
// name of the stage's page in the sidebar), with its kobold.

import type { StageLook } from "@/lib/docs-drawn";
import type { DocFolder } from "@/lib/docs-tree";
import { KOBOLDS } from "@/lib/kobolds";
import { ADDRESSES, PAGES } from "@/lib/routes";

export function stageOf(folder: DocFolder, stages: readonly StageLook[]) {
  const name = folder.path.split("/").at(-1) ?? "";
  const page = PAGES.find((one) => (ADDRESSES[one] ?? one) === name);
  if (!page) return null;
  const kobold = KOBOLDS.find((one) => one.page === page);
  if (!kobold) return null;
  return { kobold, look: stages.find((one) => one.id === page) ?? null };
}
