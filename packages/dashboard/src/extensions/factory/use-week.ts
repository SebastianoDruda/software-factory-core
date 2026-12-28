// The Factory's numbers for Home, as the server keeps them. Asked again
// each time the board is read, so the server looks whether something merged;
// the last answer stays on the screen meanwhile.

import { useRead } from "@/api/query";
import { homeDataSchema, type Week } from "@/api/schemas/home";

export function useWeek(read: string | null | undefined): Week | null {
  const { data, problem } = useRead(
    `/api/home?at=${encodeURIComponent(read ?? "")}`,
    homeDataSchema,
    { keep: true, again: (one) => one.blocks.factory?.state === "reading" },
  );
  if (problem) return { state: "failed" };
  return data?.blocks.factory ?? null;
}
