import assert from "node:assert/strict";
import { test } from "node:test";

import {
  askAgain,
  clearsTheLine,
  followBrowser,
  knock,
  mayPressNow,
  onMayPress,
  PAGE_HEADER,
  pageHeader,
  pressed,
  saidCannot,
} from "../src/api/page-key.ts";

// A browser at an address, and a Kobble that knows one key and one ticket.
function browser(address: string, known = false) {
  const kept = new Map<string, string>();
  const shown: string[] = [];
  const asked: string[] = [];
  const url = new URL(address);
  const answer = (path: string, key: string, body: { ticket?: string }) => {
    if (path === "/api/page/pressing") return { may: key === "the-key" };
    return known || body.ticket === "good" ? { key: "the-key" } : null;
  };
  return {
    kept,
    shown,
    asked,
    storage: {
      getItem: (name: string) => kept.get(name) ?? null,
      setItem: (name: string, value: string) => {
        kept.set(name, value);
      },
    },
    location: url,
    replace: (to: string) => {
      shown.push(to);
    },
    fetch: ((path: string, init: RequestInit) => {
      asked.push(path);
      const headers = init.headers as Record<string, string>;
      const body = JSON.parse((init.body as string | undefined) ?? "{}") as {
        ticket?: string;
      };
      const said = answer(path, headers[PAGE_HEADER] ?? "", body);
      return Promise.resolve(
        new Response(JSON.stringify(said ?? {}), { status: said ? 200 : 403 }),
      );
    }) as typeof fetch,
  };
}

// A button's request from this browser: refused for the key without it.
function button(one: ReturnType<typeof browser>, refusal = "page-key") {
  const sent: string[] = [];
  const send = () => {
    const key = pageHeader(one.storage)[PAGE_HEADER] ?? "";
    sent.push(key);
    return Promise.resolve(
      key === "the-key" && refusal === "page-key"
        ? new Response("{}")
        : new Response(JSON.stringify({ code: refusal }), { status: 403 }),
    );
  };
  return { sent, send };
}

test("a browser nobody let in may only look", async () => {
  const one = browser("http://localhost:4300/factory");
  await knock(one);
  assert.equal(mayPressNow(), false);
  assert.deepEqual(pageHeader(one.storage), { [PAGE_HEADER]: "1" });
});

test("opened with a ticket it keeps the key, and the ticket leaves the address", async () => {
  const one = browser("http://localhost:4300/factory?project=shop#let-in=good");
  let told = 0;
  const stop = onMayPress(() => (told += 1));
  await knock(one);
  stop();
  assert.equal(mayPressNow(), true);
  assert.equal(told, 1);
  assert.deepEqual(one.shown, ["/factory?project=shop"]);
  assert.deepEqual(pageHeader(one.storage), { [PAGE_HEADER]: "the-key" });
});

test("a used ticket does not let it in", async () => {
  await knock(browser("http://localhost:4300/#let-in=used"));
  assert.equal(mayPressNow(), false);
});

test("the owner's phone, let in by the network's key, gets the key by itself", async () => {
  await knock(browser("https://192.0.2.10:4300/", true));
  assert.equal(mayPressNow(), true);
});

test("a press refused for the key works at the first try", async () => {
  // The tab got a "no" before, or its key is gone: it is not loaded again.
  const one = browser("http://localhost:4300/factory", true);
  const { send, sent } = button(one);
  assert.equal((await pressed(send, one)).status, 200);
  assert.deepEqual(sent, ["1", "the-key"]);
});

test("presses refused at the same moment share one asking", async () => {
  const one = browser("http://localhost:4300/factory", true);
  const first = button(one);
  const second = button(one);
  await Promise.all([pressed(first.send, one), pressed(second.send, one)]);
  assert.equal(first.sent.length, 2);
  assert.equal(second.sent.length, 2);
  assert.equal(
    one.asked.filter((path) => path === "/api/page/let-in").length,
    1,
  );
});

test("a press refused for another reason is sent once", async () => {
  const one = browser("http://localhost:4300/factory", true);
  const { send, sent } = button(one, "other");
  assert.equal((await pressed(send, one)).status, 403);
  assert.equal(sent.length, 1);
  assert.deepEqual(one.asked, []);
});

test("a browser that is not known is not sent twice", async () => {
  const one = browser("http://localhost:4300/factory");
  const { send, sent } = button(one);
  assert.equal((await pressed(send, one)).status, 403);
  assert.equal(sent.length, 1);
});

test("Kobble not answering leaves what was known", async () => {
  const one = browser("http://localhost:4300/factory", true);
  await askAgain(one);
  await askAgain({ ...one, fetch: () => Promise.reject(new Error("away")) });
  assert.equal(mayPressNow(), true);
});

test("asked again when the tab is looked at, or its key or address changes", () => {
  const view = Object.assign(new EventTarget(), {
    location: { hash: "" },
    document: Object.assign(new EventTarget(), {
      visibilityState: "visible",
    }),
  });
  let asked = 0;
  followBrowser(view as unknown as Window, () => (asked += 1));
  view.dispatchEvent(new Event("focus"));
  view.document.dispatchEvent(new Event("visibilitychange"));
  view.dispatchEvent(
    Object.assign(new Event("storage"), { key: "kobble-page-key" }),
  );
  view.dispatchEvent(new Event("hashchange"));
  view.location.hash = "#let-in=abc";
  view.dispatchEvent(new Event("hashchange"));
  assert.equal(asked, 4);
});

test("the line goes once the browser is let in, unless something is typed", () => {
  let reloads = 0;
  const page = (value: string) => ({
    querySelectorAll: () => [{ value }] as unknown as NodeListOf<Element>,
  });
  const reload = () => (reloads += 1);
  clearsTheLine(page(""), reload);
  assert.equal(reloads, 0, "nobody was told anything");
  saidCannot();
  clearsTheLine(page("a wish"), reload);
  assert.equal(reloads, 0);
  saidCannot();
  clearsTheLine(page(""), reload);
  assert.equal(reloads, 1);
});
