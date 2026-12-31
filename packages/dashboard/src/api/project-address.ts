// The project in the page's address: /shop/planning/X-1 is the exploration
// X-1 of the project "shop", so two tabs on two projects can be told apart,
// and a copied link opens the right one. The pages themselves never see it:
// the router takes it off (app/app.tsx).

// First parts that already mean something else. A project with such an id is
// not named in its address: it opens as the tab's own choice, and the pages'
// old links keep working. The pages' names are those of lib/routes.ts, old ones
// too (project-in-link.test.ts holds them together).
const TAKEN = new Set(
  (
    "home system docs signals explore planning build factory testing " +
    "releases shipping extensions marketplace settings team connect " +
    "explorations retrospectives personas api assets"
  ).split(" "),
);

export const isNamed = (project: string): boolean => !TAKEN.has(project);

const firstOf = (path: string): string => path.split("/")[1] ?? "";

// The project an address names, of those on the list; null when none.
export function projectIn(
  path: string,
  projects: readonly { id: string }[],
): string | null {
  const first = firstOf(path);
  return isNamed(first) && projects.some((one) => one.id === first)
    ? first
    : null;
}

// A page's address (/planning/X-1) in a project's own.
export function addressIn(project: string | null, path: string): string {
  if (project === null || !isNamed(project)) return path;
  return `/${project}${path === "/" ? "" : path}`;
}

// What the router takes off: "/shop" while the address names the open
// project, "/" otherwise (one project answering alone has no list).
export function baseOf(path: string, project: string | null): string {
  return project !== null && isNamed(project) && firstOf(path) === project
    ? `/${project}`
    : "/";
}

// The address without the project: what the page is, for whoever may not
// learn the project's name.
export function pageIn(path: string, project: string | null): string {
  const base = baseOf(path, project);
  return base === "/" ? path : path.slice(base.length) || "/";
}

// What an address opens: the project it names, else the one this tab was on,
// else the one Kobble was started in. `path` is where the page goes then; the
// page of a project that is no longer on the list opens Home.
export function openedBy(
  path: string,
  kept: string | null,
  list: {
    projects: readonly { id: string; running: boolean }[];
    opening: string | null;
  },
): { project: string | null; path: string } {
  const named = projectIn(path, list.projects);
  if (named !== null) return { project: named, path };
  const known = (id: string | null) =>
    list.projects.some((one) => one.id === id);
  const first = list.projects.find((one) => one.running) ?? list.projects[0];
  const other = known(list.opening) ? list.opening : (first?.id ?? null);
  if (known(kept)) return { project: kept, path: addressIn(kept, path) };
  const gone = baseOf(path, kept) !== "/";
  return { project: other, path: addressIn(other, gone ? "/" : path) };
}
