// What the built page's check does in the browser. Each part says what it found
// wrong, in a line that names it.

import { BROKEN_CALL, EXPLORATION } from "./demo-board.mjs";

const PAGES = [
  "/",
  "/system",
  "/docs",
  "/signals",
  "/planning",
  "/factory",
  "/testing",
  "/shipping",
  "/marketplace",
  "/settings",
];

// Longer than the page waits before it stops a running card gone silent.
const CARD_MS = 8000;
const PAGE_MS = 1500;
const WAIT_MS = 30_000;

const PRETEND_APP = "/__pretend-app";
// The errors that are a fault of the page's own code.
const CODE_ERRORS =
  /ReferenceError|TypeError|SyntaxError|is not defined|is not a function|Doodle's notes/;

const node = (page, id) => page.locator(`.react-flow__node[data-id="${id}"]`);
// The sketch's own frame: inside Kobble's, inside the thing's node.
const sketch = (page, id) =>
  node(page, id).frameLocator("iframe").frameLocator("iframe");

// The prototype's run, pretended: its frame is what is checked.
async function pretendRun(context, address) {
  await context.route(`**${PRETEND_APP}`, (route) =>
    route.fulfill({
      contentType: "text/html",
      body: "<!doctype html><h1>Pretend app</h1>",
    }),
  );
  await context.route("**/api/kobble/exploration?*", async (route) => {
    const answer = await route.fetch();
    const body = await answer.json();
    const run = {
      idea: EXPLORATION,
      version: "B",
      state: "running",
      making: false,
      url: `${address}${PRETEND_APP}`,
      phone: null,
      activity: null,
      doing: null,
      since: null,
      steps: [],
      problem: null,
      output: [],
      startProblem: null,
      start: null,
    };
    await route.fulfill({ response: answer, json: { ...body, runs: [run] } });
  });
}

// The speech models take hundreds of megabytes: their two workers are
// pretended, so that what is checked, the microphone's worklet, runs.
async function pretendSpeech(context) {
  const worker = (body) => (route) =>
    route.fulfill({ contentType: "text/javascript", body });
  await context.route(
    "**/assets/whisper-worker-*.js",
    worker(`onmessage=()=>postMessage({type:"prepared"})`),
  );
  await context.route(
    "**/assets/piper-worker-*.js",
    worker(
      `onmessage=({data})=>postMessage({id:data.id,error:"pretended",fatal:true})`,
    ),
  );
}

// A generated tone stands in for the computer's microphone: on some
// computers a test browser never gets an answer when it opens one, even a
// pretended one.
function toneForMicrophone() {
  navigator.mediaDevices.getUserMedia = async () => {
    const context = new AudioContext();
    const tone = context.createOscillator();
    const out = context.createMediaStreamDestination();
    tone.connect(out);
    tone.start();
    return out.stream;
  };
}

// Said when the microphone's worklet is made and hands over sound.
function watchWorklet() {
  globalThis.__worklet = { frames: 0, failed: false };
  const Real = globalThis.AudioWorkletNode;
  globalThis.AudioWorkletNode = class extends Real {
    constructor(context, name, options) {
      super(context, name, options);
      this.port.addEventListener("message", () => {
        globalThis.__worklet.frames += 1;
      });
      this.addEventListener("processorerror", () => {
        globalThis.__worklet.failed = true;
      });
    }
  };
}

async function openContext(browser, address) {
  const context = await browser.newContext({
    viewport: { width: 1600, height: 1000 },
    locale: "en-US",
  });
  // Nothing the page would change reaches the server; what was sent is kept.
  const sent = [];
  await context.route("**/api/**", (route) => {
    const request = route.request();
    if (request.method() === "GET") return route.fallback();
    sent.push(request.postData() ?? "");
    return route.fulfill({ json: {} });
  });
  await pretendRun(context, address);
  await pretendSpeech(context);
  await context.addInitScript(toneForMicrophone);
  await context.addInitScript(watchWorklet);
  return { context, sent };
}

async function pageProblems(page, address, say) {
  for (const path of PAGES) {
    say.where = `the page ${path}`;
    await page.goto(`${address}${path}`);
    await page.waitForTimeout(PAGE_MS);
    if (!(await page.locator("#root").innerText()).trim())
      say.problem("shows nothing");
  }
}

// What a thing with a script says of itself, out of sight: "starting",
// "running" or "stopped"; "starting" too while it is not drawn at all.
async function sketchState(page, id) {
  const mark = node(page, id).locator("[data-sketch]");
  if ((await mark.count()) === 0) return "starting";
  return mark.first().getAttribute("data-sketch");
}

// Waits until none is starting, as long as anything here is waited for, then
// long enough for one gone silent to be stopped.
async function settle(page, ids) {
  const until = Date.now() + WAIT_MS;
  for (const id of ids)
    while ((await sketchState(page, id)) === "starting" && Date.now() < until)
      await page.waitForTimeout(250);
  await page.waitForTimeout(CARD_MS);
}

// Whether it runs; if not, which of the two it is.
async function runs(page, id, say) {
  const state = await sketchState(page, id);
  if (state === "running") return true;
  say.problem(state === "stopped" ? "stopped" : "was not drawn yet");
  return false;
}

async function boardProblems(page, address, say, sent) {
  say.where = "the board";
  await page.goto(`${address}/planning/${EXPLORATION}`);
  await node(page, "card-1").waitFor({ timeout: WAIT_MS });
  await settle(page, ["card-1", "drawing-1", "card-3"]);

  say.where = "the card with buttons";
  if (await runs(page, "card-1", say)) {
    await sketch(page, "card-1")
      .getByRole("button", { name: "At home" })
      .click({ timeout: WAIT_MS });
    await page.waitForTimeout(PAGE_MS);
    if (!sent.some((one) => one.includes('"words":"At home"')))
      say.problem("a tap on its button sent no answer");
  }

  say.where = "the sketch with a control";
  if (await runs(page, "drawing-1", say))
    await sketch(page, "drawing-1")
      .locator("doodle-notes")
      .first()
      .waitFor({ state: "attached", timeout: WAIT_MS })
      .catch(() => say.problem("Doodle's notes are not drawn"));

  say.where = "the broken card";
  const broken = await sketchState(page, "card-3");
  if (broken === "running") say.problem("did not stop");
  else if (broken !== "stopped") say.problem("was not drawn yet");
  else {
    const still = await node(page, "card-3")
      .locator('iframe[sandbox="allow-same-origin"]')
      .getAttribute("srcdoc", { timeout: WAIT_MS });
    if (!still?.includes("--on-strong")) say.problem("has lost its look");
  }

  say.where = "the prototype's frame";
  const app = node(page, "card-2")
    .frameLocator(`iframe[src$="${PRETEND_APP}"]`)
    .getByRole("heading", { name: "Pretend app" });
  await app
    .waitFor({ timeout: WAIT_MS })
    .catch(() => say.problem("does not show the app"));
}

async function microphoneProblems(page, say) {
  say.where = "the microphone";
  await page.locator("button:has(svg.lucide-mic)").first().click({
    timeout: WAIT_MS,
  });
  const heard = await page
    .waitForFunction(() => globalThis.__worklet.frames > 0, undefined, {
      timeout: WAIT_MS,
    })
    .then(
      () => true,
      () => false,
    );
  if (!heard) say.problem("its worklet hands over no sound");
  if (await page.evaluate(() => globalThis.__worklet.failed))
    say.problem("its worklet failed");
}

// A phone's page scrolls only up and down: the longest words are German and
// Italian.
const PHONE = { width: 390, height: 844 };

// A name with nothing to break it at: a popup cuts it off, and does not grow
// past the screen with it (#1339).
const LONG_FILE = {
  name: `${"Interview_with_a_customer_".repeat(4)}.txt`,
  mimeType: "text/plain",
  buffer: Buffer.from("Said."),
};

// How far Signals' heading sticks out of its own space, and so under the
// button beside it (#1354).
async function headingOverflow(page, address) {
  await page.goto(`${address}/signals`);
  await page
    .locator("main header button:has(svg.lucide-plus)")
    .waitFor({ timeout: WAIT_MS });
  await page.evaluate(() => document.fonts.ready);
  return page
    .locator("main header h1")
    .evaluate((heading) => heading.scrollWidth - heading.clientWidth);
}

// On the Signals page that headingOverflow left open.
async function addPopupOverflow(page) {
  await page.locator("main button:has(svg.lucide-plus)").first().click({
    timeout: WAIT_MS,
  });
  const popup = page.getByRole("dialog");
  await popup.locator('input[type="file"]').setInputFiles(LONG_FILE);
  await popup.getByText(LONG_FILE.name).waitFor({ timeout: WAIT_MS });
  return popup.evaluate((box) => box.scrollWidth - box.clientWidth);
}

async function phoneProblems(browser, address, say) {
  for (const locale of ["de-DE", "it-IT", "en-US"]) {
    say.where = `the marketplace on a phone, ${locale}`;
    const context = await browser.newContext({ viewport: PHONE, locale });
    const page = await context.newPage();
    await page.goto(`${address}/marketplace`);
    await page.getByRole("tab").first().waitFor({ timeout: WAIT_MS });
    await page.evaluate(() => document.fonts.ready);
    const wide = await page.evaluate(
      () => document.documentElement.scrollWidth,
    );
    if (wide > PHONE.width)
      say.problem(`scrolls sideways by ${wide - PHONE.width}px`);
    say.where = `the heading of Signals on a phone, ${locale}`;
    const out = await headingOverflow(page, address);
    if (out > 0) say.problem(`is covered: ${out}px stick out of its space`);
    say.where = `the Add popup with a long file name on a phone, ${locale}`;
    const over = await addPopupOverflow(page);
    if (over > 0) say.problem(`is ${over}px too wide`);
    await context.close();
  }
}

export async function checkPages({ browser, address }) {
  const { context, sent } = await openContext(browser, address);
  const page = await context.newPage();
  const found = new Set();
  const say = {
    where: "",
    problem(what) {
      // Its first line: the stack of a built page says nothing.
      found.add(`${this.where}: ${what.split("\n")[0]}`);
    },
  };
  // The broken card's own error is meant.
  const meant = (words) => words.includes(BROKEN_CALL);
  page.on("pageerror", (error) => {
    if (!meant(error.message)) say.problem(`script error: ${error.message}`);
  });
  page.on("console", (message) => {
    const words = message.text();
    if (message.type() === "error" && CODE_ERRORS.test(words) && !meant(words))
      say.problem(`script error: ${words}`);
  });
  for (const check of [
    () => pageProblems(page, address, say),
    () => boardProblems(page, address, say, sent),
    () => microphoneProblems(page, say),
    () => phoneProblems(browser, address, say),
  ])
    await check().catch((error) => {
      say.problem(error.message.split("\n")[0]);
    });
  await context.close();
  return [...found];
}
