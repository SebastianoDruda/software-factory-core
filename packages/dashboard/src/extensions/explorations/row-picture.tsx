// An idea's one picture: its prototype as the server last photographed it,
// else Doodle's small drawing, else a quiet icon (also when a picture cannot
// be shown). The drawing is shown as an image, which runs no script and
// loads nothing.

import { Image } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { ExplorationRow } from "@/api/client";
import { inProject } from "@/api/project";

// Doodle's small drawing as an image's source.
export const drawingSource = (svg: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

export function RowPicture({ row }: Readonly<{ row: ExplorationRow }>) {
  const t = useTranslation().t;
  const [broken, setBroken] = useState<string | null>(null);
  const photo = row.picture
    ? inProject(
        `/api/kobble/explorations/version-picture?id=${encodeURIComponent(row.id)}&name=${row.picture.name}`,
      )
    : null;
  const drawing = row.drawing ? drawingSource(row.drawing) : null;
  const source = [photo, drawing].find((one) => one && one !== broken);
  if (!source)
    return (
      <span className="absolute inset-0 grid place-items-center">
        <Image aria-hidden className="size-6 text-faint" />
      </span>
    );
  return (
    <img
      src={source}
      // The drawing says nothing the title beside it does not.
      alt={source === photo ? t("explore.livePicture") : ""}
      onError={() => {
        setBroken(source);
      }}
      className={
        source === photo
          ? "absolute inset-0 size-full object-cover object-left-top"
          : "absolute inset-0 size-full object-contain p-2"
      }
    />
  );
}
