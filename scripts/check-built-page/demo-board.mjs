// The exploration the built page's check opens in its demo project: a drawn card
// with buttons, a sketch with controls of its own, each with a mark for
// Doodle's notes, a broken card, and a card that runs the app (its run is pretended by the
// check: starting a real copy takes far longer than the check may).

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const EXPLORATION = "X-90";

const AT = "2026-01-05T09:00:00.000Z";

const CARD_HTML = `<p data-new="The question">Where do you want it?</p>
<button class="button" onclick="kobble.answer('At home', { at: 'home' })">At home</button>
<button class="button" onclick="kobble.answer('At work', { at: 'work' })">At work</button>`;

// A card whose own script fails: it stops alone, and keeps its look.
export const BROKEN_CALL = "nothingCalledThis";
const BROKEN_HTML = `<p>This one is broken on purpose.</p><script>${BROKEN_CALL}()</script>`;

const SKETCH_HTML = `<label data-open="Which days?">Days <input type="range" min="1" max="7" value="3"
oninput="kobble.answer(this.value + ' days', { days: this.value })"></label>`;

const thing = (rest) => ({
  agreed: false,
  place: null,
  by: "kobold",
  ...rest,
});

const card = (id, title, html, rest = {}) =>
  thing({
    id,
    kind: "card",
    title,
    versions: [{ title, content: html, format: "html", at: AT, by: "kobold" }],
    shown: 0,
    ...rest,
  });

const BOARD = {
  things: [
    thing({ id: "idea", kind: "idea" }),
    card("card-1", "A card with buttons", CARD_HTML),
    thing({
      id: "drawing-1",
      kind: "drawing",
      title: "A sketch with a control",
      drawing: { form: "html", html: SKETCH_HTML, interactive: true },
    }),
    card("card-2", "The app", "<p>The app as it runs.</p>", {
      key: "B",
      branch: "proto/X-90-b",
      tests: [],
    }),
    card("card-3", "A broken card", BROKEN_HTML),
  ],
  links: [],
};

export function writeExploration(project) {
  const folder = join(
    project,
    "factory",
    "kobble",
    "explorations",
    EXPLORATION,
  );
  mkdirSync(folder, { recursive: true });
  const write = (name, value) => {
    writeFileSync(join(folder, name), `${JSON.stringify(value, null, 2)}\n`);
  };
  write("exploration.json", {
    id: EXPLORATION,
    title: "Built page check",
    status: "exploring",
    personas: [],
    signals: [],
    heard: [],
    idea: "What the built page's check opens.",
    created: AT,
    work: null,
  });
  write("board.json", BOARD);
}
