import assert from "node:assert/strict";
import { test } from "node:test";

import {
  addressIn,
  baseOf,
  isNamed,
  openedBy,
  pageIn,
} from "../src/api/project-address.ts";
import { ADDRESSES, MOVED_ADDRESSES, PAGES } from "../src/lib/routes.ts";

// The page's address names the project it is open on (/shop/planning/X-1).

const list = {
  projects: [
    { id: "shop", running: false },
    { id: "bakery", running: true },
    { id: "docs", running: true },
  ],
  opening: "bakery",
};

test("a link opens the project it names, whatever this tab was on", () => {
  assert.deepEqual(openedBy("/shop/planning/X-1", "bakery", list), {
    project: "shop",
    path: "/shop/planning/X-1",
  });
  assert.deepEqual(openedBy("/shop", null, list), {
    project: "shop",
    path: "/shop",
  });
});

test("an old link gets the project this tab was on, else the one Kobble started in", () => {
  assert.deepEqual(openedBy("/planning/X-1", "shop", list), {
    project: "shop",
    path: "/shop/planning/X-1",
  });
  assert.deepEqual(openedBy("/", null, list), {
    project: "bakery",
    path: "/bakery",
  });
  assert.deepEqual(openedBy("/factory", null, { ...list, opening: null }), {
    project: "bakery",
    path: "/bakery/factory",
  });
});

test("the page of a project taken off the list opens Home of another", () => {
  assert.deepEqual(openedBy("/gone/factory", "gone", list), {
    project: "bakery",
    path: "/bakery",
  });
});

test("a project called like a page is not named, so the page's links still work", () => {
  assert.equal(addressIn("docs", "/planning"), "/planning");
  assert.deepEqual(openedBy("/docs/buttons", "shop", list), {
    project: "shop",
    path: "/shop/docs/buttons",
  });
});

test("no page's address, new or old, is taken for a project", () => {
  const pages = [...PAGES, ...Object.values(ADDRESSES), ...MOVED_ADDRESSES];
  assert.deepEqual(
    pages.filter((name) => name !== undefined && isNamed(name)),
    [],
  );
});

test("the pages see their address without the project", () => {
  assert.equal(baseOf("/shop/planning", "shop"), "/shop");
  assert.equal(pageIn("/shop/planning", "shop"), "/planning");
  assert.equal(pageIn("/shop", "shop"), "/");
  // One project answering alone: nothing to take off.
  assert.equal(baseOf("/planning", null), "/");
  assert.equal(pageIn("/planning", "shop"), "/planning");
});
