import assert from "node:assert/strict";
import { test } from "node:test";

import { picturesOf } from "../src/extensions/explorations/board-look.ts";

const asked = { page: "http://localhost:1", exploration: "X-1" };
const picture = Buffer.from("a picture");
const words = (seen: Awaited<ReturnType<typeof picturesOf>>) =>
  seen.map((one) => (one.type === "text" ? one.text : one.type)).join("\n");

void test("look shows the board and the card asked for as pictures, and says when a card is not there", async () => {
  const seen = await picturesOf(
    () => Promise.resolve({ board: picture, thing: picture }),
    { ...asked, thing: "card-1" },
  );
  assert.equal(seen.filter((one) => one.type === "image").length, 2);
  assert.match(words(seen), /card-1 at its own size/);

  const gone = await picturesOf(
    () => Promise.resolve({ board: picture, thing: null }),
    { ...asked, thing: "card-9" },
  );
  assert.equal(gone.filter((one) => one.type === "image").length, 1);
  assert.match(words(gone), /card-9 is not on the board/);
});

void test("when no picture can be taken, look says the drawing was not seen", async () => {
  const seen = await picturesOf(
    () => Promise.reject(new Error("No browser here.\nmore")),
    asked,
  );
  assert.equal(seen.length, 1);
  assert.match(words(seen), /have not seen it.*\(No browser here\.\)/);
});
