// The card Doodle draws is known while it still writes it.

import assert from "node:assert/strict";
import { test } from "node:test";

import { Talk } from "../src/coach/talk.ts";
import { viewOf } from "../src/extensions/explorations/talk-view.ts";
import { reporting } from "./reporting-claude.ts";

const RIGHTS = { readOnly: true };
const name = "mcp__setup__card";

test("a card being written shows at once, with its title as soon as it is there, until it is on the board", async () => {
  const held = reporting();
  let changes = 0;
  const talk = new Talk({
    claude: held.claude,
    cwd: "/p",
    onChange: () => (changes += 1),
  });
  const shown = () => viewOf(talk, [], null).drawing;
  const turn = talk.answer("Hello", undefined, RIGHTS);
  held.tool({ name: "mcp__setup__ask", input: "" });
  assert.equal(shown(), null);
  held.tool({ name, input: "" });
  assert.deepEqual(shown(), { card: null, title: null });
  assert.equal(viewOf(talk, [], null).doing, "draw");
  held.tool({ name, input: '{"title": "Who is \\"mis' });
  assert.deepEqual(shown(), { card: null, title: null });
  const title = '{"title": "Who is \\"missing\\"?"';
  held.tool({ name, input: title });
  assert.deepEqual(shown(), { card: null, title: 'Who is "missing"?' });
  // The drawing itself is long: the page is not told of each part of it.
  const before = changes;
  held.tool({ name, input: `${title}, "content": "<b>` });
  assert.equal(changes, before);
  talk.drawing.done();
  assert.equal(shown(), null);
  // A card that is changed is known by its id; the next message ends it.
  held.tool({ name, input: "" });
  held.tool({ name, input: '{"id": "card-2"' });
  assert.deepEqual(shown(), { card: "card-2", title: null });
  held.tool(null);
  assert.equal(shown(), null);
  held.end({ ok: true, text: "Done." });
  await turn;
});
