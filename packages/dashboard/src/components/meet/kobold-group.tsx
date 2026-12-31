// The sidebar's kobolds: one row of faces in the team's order, always there. A working face is in full colour with a
// still green dot; a resting one is a little faded. Neither moves. Pointing at a face (or
// focusing it) says its name and its job in plain words, and a screen reader
// hears the same; a click opens the team. A quiet line under the faces counts
// who is at work, and changes softly. What a kobold says is its job, so it
// changes only when a job starts or stops, never with each step of it.

import { useTranslation } from "react-i18next";

import { KoboldHead } from "@/components/kobold-face";
import { WorkDot } from "@/components/work-dot";
import { openTeam, useReports } from "@/lib/meet";
import { atWorkLine, calmJobs, faceSays, type Now } from "@/lib/meet-view";
import { TEAM } from "@/lib/kobolds";
import { cn } from "@/lib/utils";

// The words fade in again when they change, instead of jumping.
function Fading({ text }: Readonly<{ text: string }>) {
  return (
    <span
      key={text}
      className="truncate text-[11px] text-sidebar-muted motion-safe:animate-fade-in"
    >
      {text}
    </span>
  );
}

export function KoboldGroup({
  now,
  building,
  trying = null,
  onGo,
}: Readonly<{
  // What each kobold does now (a kobold with a line works).
  now: Now;
  // The card Bolt builds, when it builds one.
  building: number | null;
  // The card Mimic tries, when it tries one.
  trying?: number | null;
  onGo?: () => void;
}>) {
  const t = useTranslation().t;
  const reports = useReports();
  const testing = Boolean(reports.tester?.now);
  const jobs = calmJobs(
    now,
    building,
    t,
    { card: trying, testing },
    { sorter: reports.sorter?.job, explorer: reports.explorer?.job },
  );
  return (
    <nav
      aria-label={t("meet.title")}
      className="mb-1 grid border-t border-sidebar-border pt-2.5 pb-1"
    >
      <div className="flex items-center gap-px px-2.5 pt-0.5">
        {TEAM.map((member, at) => {
          const working = jobs[member.id] !== undefined;
          const says = faceSays(member, jobs, t);
          return (
            <button
              key={member.id}
              type="button"
              aria-label={says}
              onClick={() => {
                onGo?.();
                openTeam(member.id);
              }}
              className="group relative flex-none cursor-pointer rounded-lg p-px hover:bg-sidebar-hover focus-visible:outline-2"
            >
              <span
                className={cn(
                  "relative block motion-safe:transition-opacity motion-safe:duration-300 motion-safe:ease-out",
                  working ? "opacity-100" : "opacity-55",
                )}
              >
                <KoboldHead size={24} hat={member.hat} color={member.color} />
              </span>
              <WorkDot
                className={cn(
                  "absolute top-0 right-0 ring-2 ring-sidebar motion-safe:transition-opacity motion-safe:duration-300",
                  working ? "opacity-100" : "opacity-0",
                )}
              />
              <span
                aria-hidden
                className={cn(
                  "pointer-events-none absolute bottom-full z-50 mb-1.5 w-max max-w-31 rounded-md bg-foreground px-2 py-1 text-left text-[11px] text-card opacity-0 shadow-card motion-safe:transition-opacity motion-safe:duration-150 group-hover:opacity-100 group-focus-visible:opacity-100",
                  at >= 3 ? "right-0" : "left-0",
                )}
              >
                {says}
              </span>
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="px-2.5 pt-1.5">
        <Fading text={atWorkLine(jobs, t)} />
      </p>
    </nav>
  );
}
