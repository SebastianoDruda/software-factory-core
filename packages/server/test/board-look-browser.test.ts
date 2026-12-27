import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import { test } from "node:test";

import { lookAtBoard } from "../src/extensions/explorations/board-look.ts";
import { browserOr } from "./sketch-browser.ts";

// A board zoomed out far, as a full one is, that shows a move only a moment
// later, as the real one does: a busy page's next frame is not there at once.
const BOARD = `<!doctype html><style>
body{margin:0}
*{transition-duration:.01ms!important;transition-delay:.3s}
.react-flow{width:800px;height:600px;overflow:hidden;position:relative}
.react-flow__viewport{transform-origin:0 0;transform:translate(40px,40px) scale(.2)}
.react-flow__node{position:absolute;width:480px;height:250px;background:#000;transform:translate(900px,1600px)}
</style><div class="react-flow"><div class="react-flow__viewport">
<div class="react-flow__node" data-id="card-1"></div></div></div>`;

// The width and height a JPEG says it has.
function sizeOf(jpeg: Buffer): [number, number] {
  const frame = jpeg.indexOf(Buffer.from([0xff, 0xc0]));
  return [jpeg.readUInt16BE(frame + 7), jpeg.readUInt16BE(frame + 5)];
}

void test("a card on a zoomed-out board is pictured whole, at its own size", async (t) => {
  const browser = await browserOr(t);
  if (!browser) return;
  await browser.close();
  const server = createServer((_request, response) => {
    response.writeHead(200, { "content-type": "text/html" }).end(BOARD);
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : 0;

  const seen = await lookAtBoard({
    page: `http://127.0.0.1:${String(port)}`,
    exploration: "X-1",
    thing: "card-1",
  });

  assert.ok(seen.thing);
  assert.deepEqual(sizeOf(seen.thing), [480, 250]);
});
