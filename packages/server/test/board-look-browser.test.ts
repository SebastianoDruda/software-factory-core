import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import { test, type TestContext } from "node:test";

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

// A page with the board, and where it answers.
async function served(t: TestContext, board: string): Promise<string> {
  const server = createServer((_request, response) => {
    response.writeHead(200, { "content-type": "text/html" }).end(board);
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : 0;
  return `http://127.0.0.1:${String(port)}`;
}

// A board with one running card, whose script says it is alive `beats` times.
// Seven seconds on, the page paints what shows that it was waited for.
const withCard = (beats: number) => `<!doctype html><style>
body{margin:0}.react-flow{width:800px;height:600px;background:#fff}
</style><div class="react-flow"><div class="react-flow__node" data-id="card-1">
<span hidden data-sketch="running"></span><iframe sandbox="allow-scripts"
srcdoc="<script>let n=0;const say=()=>{if(n++<${String(beats)})parent.postMessage({type:'beat'},'*')};say();setInterval(say,50)</script>"></iframe>
</div></div><script>setTimeout(()=>{
document.querySelector(".react-flow").style.width="400px"},7000)</script>`;

void test("a board is pictured as soon as its cards run on, and one gone silent is waited for", async (t) => {
  const browser = await browserOr(t);
  if (!browser) return;
  await browser.close();
  const look = async (beats: number) => {
    const page = await served(t, withCard(beats));
    return sizeOf((await lookAtBoard({ page, exploration: "X-1" })).board)[0];
  };
  assert.equal(await look(100), 800);
  assert.equal(await look(1), 400);
});

void test("a card on a zoomed-out board is pictured whole, at its own size", async (t) => {
  const browser = await browserOr(t);
  if (!browser) return;
  await browser.close();

  const seen = await lookAtBoard({
    page: await served(t, BOARD),
    exploration: "X-1",
    thing: "card-1",
  });

  assert.ok(seen.thing);
  assert.deepEqual(sizeOf(seen.thing), [480, 250]);
});
