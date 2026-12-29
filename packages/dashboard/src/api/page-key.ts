// The key this browser presses the page's buttons with (the server's
// app/page-door.ts). The owner's own browser on this computer gets it by
// itself; one Kobble does not know is let in once: the owner opens the link
// of `software-factory kobble page`, whose ticket after the # the page trades
// for the key. It is kept here. A press that is refused for the key asks to be
// let in again and is sent once more, so nobody is told about browsers unless
// this one really is not let in.

export const PAGE_HEADER = "x-software-factory";

const KEPT = "kobble-page-key";
const TICKET = "#let-in=";
// What the server says when it refuses for the key (its app/presser.ts).
const REFUSED = "page-key";

type Browser = {
  storage: Pick<Storage, "getItem" | "setItem">;
  location: Pick<Location, "hash" | "pathname" | "search">;
  // The address without its ticket.
  replace: (address: string) => void;
  fetch: typeof fetch;
};

const thisBrowser = (): Browser => ({
  storage: localStorage,
  location: window.location,
  replace: (address) => {
    window.history.replaceState(window.history.state, "", address);
  },
  fetch: window.fetch.bind(window),
});

// What a press sends. Without a key still something: a Kobble that is only
// tried asks for no key, only that its own page asks.
export function pageHeader(
  storage?: Pick<Storage, "getItem">,
): Record<string, string> {
  return { [PAGE_HEADER]: keptIn(storage) ?? "1" };
}

// A browser may be set to keep nothing; reading then fails.
function keptIn(storage?: Pick<Storage, "getItem">): string | null {
  try {
    return (storage ?? localStorage).getItem(KEPT);
  } catch {
    return null;
  }
}

// Whether this browser may press; null while it is not known.
let may: boolean | null = null;
const told = new Set<() => void>();

export const mayPressNow = (): boolean | null => may;
export function onMayPress(tell: () => void): () => void {
  told.add(tell);
  return () => told.delete(tell);
}
function nowMay(next: boolean | null): void {
  if (next === may) return;
  may = next;
  for (const tell of told) tell();
}

async function said<T>(
  browser: Browser,
  path: string,
  body?: unknown,
): Promise<T | null> {
  const headers = pageHeader(browser.storage);
  const response = await browser
    .fetch(`/api/page/${path}`, {
      headers,
      ...(body === undefined
        ? {}
        : { method: "POST", body: JSON.stringify(body) }),
    })
    .catch(() => null);
  return response?.ok ? ((await response.json()) as T) : null;
}

async function letIn(browser: Browser, ticket?: string): Promise<void> {
  const answer = await said<{ key?: string }>(browser, "let-in", { ticket });
  if (!answer?.key) return;
  try {
    browser.storage.setItem(KEPT, answer.key);
  } catch {
    // Set to keep nothing: it is then not let in, as `pressing` says next.
  }
}

// Asks whether this browser may press, after using the ticket it was opened
// with. The owner's own browser on this computer, and their phone or iPad (let
// in by the network's key already), then get the key by themselves. Null when
// Kobble did not answer: what was known stays.
export async function knock(browser = thisBrowser()): Promise<boolean | null> {
  const { hash, pathname, search } = browser.location;
  if (hash.startsWith(TICKET)) {
    browser.replace(`${pathname}${search}`);
    await letIn(browser, hash.slice(TICKET.length));
  }
  const ask = async () =>
    (await said<{ may: boolean }>(browser, "pressing"))?.may ?? null;
  let answer = await ask();
  if (answer === false) {
    await letIn(browser);
    answer = await ask();
  }
  if (answer !== null) nowMay(answer);
  return answer;
}

// One asking at a time: what is refused at the same moment shares it.
let asking: Promise<boolean | null> | null = null;
export function askAgain(browser?: Browser): Promise<boolean | null> {
  asking ??= knock(browser).finally(() => {
    asking = null;
  });
  return asking;
}

// Whether the answer refuses for the key; any other refusal is left as it is.
export async function refusedForKey(response: Response): Promise<boolean> {
  if (response.status !== 403) return false;
  const body = (await response
    .clone()
    .json()
    .catch(() => null)) as { code?: unknown } | null;
  return body?.code === REFUSED;
}

// A request only a browser that is let in may make. Refused for the key, the
// page asks to be let in and sends it once more, never more: a refused press
// has done nothing.
export async function pressed(
  send: () => Promise<Response>,
  browser?: Browser,
): Promise<Response> {
  const response = await send();
  if (!(await refusedForKey(response))) return response;
  return (await askAgain(browser)) === true ? send() : response;
}

// The page asks again by itself: another tab of this browser was let in, this
// one is looked at again, or a link was pasted into its address.
export function followBrowser(
  view: Window = window,
  ask: () => void = () => void askAgain(),
): void {
  view.addEventListener("storage", (event) => {
    if (event.key === KEPT) ask();
  });
  view.addEventListener("focus", () => {
    ask();
  });
  view.document.addEventListener("visibilitychange", () => {
    if (view.document.visibilityState === "visible") ask();
  });
  view.addEventListener("hashchange", () => {
    if (view.location.hash.startsWith(TICKET)) ask();
  });
}

// Somebody was told this browser can't press. Once it is let in, that line has
// to go: the page loads again, unless something typed, or a picture waiting to
// be sent, would be lost (then the next press, which works, takes it away).
let toldCannot = false;
export const saidCannot = (): void => {
  toldCannot = true;
};
export function clearsTheLine(
  page: Pick<Document, "querySelectorAll">,
  reload: () => void,
): void {
  if (!toldCannot) return;
  toldCannot = false;
  // What has no value is a mark for something unsent.
  const unsent = [
    ...page.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
      'textarea, input:not([type]), input[type="text"], [data-unsent]',
    ),
  ].some(
    (field) => typeof field.value !== "string" || field.value.trim() !== "",
  );
  if (!unsent) reload();
}
