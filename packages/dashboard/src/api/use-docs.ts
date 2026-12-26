// The open project's docs, read again when the page is shown or the window
// comes back, so a file changed meanwhile shows.

import { useRead } from "@/api/query";
import { docPageSchema, docsListSchema } from "@/api/schemas/docs";

export const useDocs = () =>
  useRead("/api/docs", docsListSchema, { onFocus: true });

export const useDocPage = (path: string | null) =>
  useRead(
    path === null ? null : `/api/docs/page?path=${encodeURIComponent(path)}`,
    docPageSchema,
    { onFocus: true },
  );
