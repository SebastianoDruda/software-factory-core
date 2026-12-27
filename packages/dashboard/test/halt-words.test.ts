import assert from "node:assert/strict";
import { test } from "node:test";

import { ENGLISH } from "../src/i18n/messages.ts";
import { type Halt, haltText, haltTitle } from "../src/lib/halt-words.ts";
import { reasonOf, type Stuck } from "../src/lib/stuck-view.ts";

// A stop that asks nothing: one sentence and a line under it.

const halt: Halt = {
  why: "download",
  job: "merge",
  server: "api.nuget.org",
  tries: 3,
  minutes: 10,
  detail: "npm error",
};

test("a download that did not come through is one sentence, and nothing is wrong with the card", () => {
  assert.equal(
    haltTitle(halt, ENGLISH),
    "Not merged yet: a download didn't come through.",
  );
  assert.equal(
    haltText(halt, ENGLISH),
    "Nothing is wrong with the card. Kobble tried 3 times in 10 minutes; the server api.nuget.org did not answer.",
  );
  assert.match(
    haltText({ ...halt, server: null }, ENGLISH),
    /a server did not/,
  );
});

test("any other stop names what to press, and a stuck card says the same", () => {
  const stop: Halt = { ...halt, why: "error", job: "build" };
  assert.equal(haltTitle(stop, ENGLISH), "Stopped: something went wrong.");
  assert.equal(
    haltText(stop, ENGLISH),
    "Try again puts the card back in To do.",
  );
  assert.equal(
    reasonOf({ halt: stop } as Stuck, ENGLISH),
    "Stopped: something went wrong.",
  );
});
