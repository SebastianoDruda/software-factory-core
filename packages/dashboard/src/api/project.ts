// The project this page is open on. Kobble serves several projects from one
// address; every request about one names it (?project=<id>), and the hub
// passes it on to that project's factory. The page's own address names it too
// (/shop/planning, lib/project-address.ts); the choice is also kept for this
// tab (sessionStorage), for an address that names none.

import { useSyncExternalStore } from "react";

import { addressIn, baseOf, openedBy } from "../lib/project-address.ts";

const KEY = "kobble:project";

function stored(): string | null {
  try {
    return sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
}

let current: string | null = stored();
let followed = false;
const listeners = new Set<() => void>();

export function currentProject(): string | null {
  return current;
}

// Opens another project: the page's answers are those of the new project.
export function chooseProject(id: string | null): void {
  if (id === current) return;
  current = id;
  try {
    if (id === null) sessionStorage.removeItem(KEY);
    else sessionStorage.setItem(KEY, id);
  } catch {
    // Without storage the choice lasts until the page is closed.
  }
  for (const listen of listeners) listen();
}

// Opens the project at its Home: the address the page was on belonged to
// the other project.
export function openProject(id: string): void {
  window.history.pushState({}, "", addressIn(id, "/"));
  chooseProject(id);
}

// A page of the project shown here, for a tab of its own.
export function besideHere(path: string): string {
  const base = baseOf(window.location.pathname, current);
  return base === "/" ? path : `${base}${path}`;
}

// Opens what the address names, and writes the project into an address that
// names none (an old link, the first visit).
export function followAddress(list: Parameters<typeof openedBy>[2]): void {
  const { pathname, search, hash } = window.location;
  const next = openedBy(pathname, current, list);
  if (next.path !== pathname)
    window.history.replaceState(
      window.history.state,
      "",
      `${next.path}${search}${hash}`,
    );
  chooseProject(next.project);
  if (followed) return;
  followed = true;
  for (const listen of listeners) listen();
}

// Whether the page's address was read already.
export function useAddressFollowed(): boolean {
  return useSyncExternalStore(onProjectChange, () => followed);
}

// What the hub answers itself, whatever project is open.
const HUB = /^\/api\/projects(\/|\?|$)/;

// The address with the open project named, for what the factory answers
// (its API and its look); anything else as it is.
export function inProject(
  path: string,
  project: string | null = current,
): string {
  const own = path.startsWith("/api/") || path.startsWith("/theme.css");
  if (project === null || !own || HUB.test(path)) return path;
  return `${path}${path.includes("?") ? "&" : "?"}project=${encodeURIComponent(project)}`;
}

// Tells when another project is opened; the way to stop listening back.
export function onProjectChange(listen: () => void): () => void {
  listeners.add(listen);
  return () => {
    listeners.delete(listen);
  };
}

// The open project's id, and a re-render when it changes.
export function useCurrentProject(): string | null {
  return useSyncExternalStore(onProjectChange, currentProject);
}
