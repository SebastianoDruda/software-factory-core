import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { JSDOM } from "jsdom";
import { build, type Rollup } from "vite";

// A release build shortens names, and Doodle's notes are functions put into
// a card's script as text (drawing-notes.ts): built, they must still find
// each other.

const ENTRY = fileURLToPath(
  new URL("../../core/src/kobble/drawing-notes.ts", import.meta.url),
);

async function built(): Promise<typeof import("@software-factory/core")> {
  const made = (await build({
    configFile: false,
    logLevel: "silent",
    build: {
      write: false,
      minify: true,
      lib: { entry: ENTRY, formats: ["es"] },
    },
  })) as Rollup.RollupOutput[];
  const code = made[0]?.output[0].code ?? "";
  const url = `data:text/javascript,${encodeURIComponent(code)}`;
  return (await import(url)) as typeof import("@software-factory/core");
}

test("the notes are drawn by a script taken from the built page", async () => {
  const { notesScript } = await built();
  const { window } = new JSDOM(
    '<!doctype html><body><p data-new="The question">Where?</p></body>',
    { runScripts: "outside-only" },
  );
  // jsdom lays nothing out: every part gets a place.
  const place = { left: 10, top: 10, right: 200, bottom: 40 };
  window.Element.prototype.getBoundingClientRect = () => place as DOMRect;
  window.Range.prototype.getClientRects = () => [] as unknown as DOMRectList;

  window.eval(notesScript());

  const notes = window.document.querySelector("doodle-notes");
  assert.match(notes?.shadowRoot?.textContent ?? "", /New: The question/);
});
