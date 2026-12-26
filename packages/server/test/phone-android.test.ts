import assert from "node:assert/strict";
import { request } from "node:http";
import { test } from "node:test";

import { freePort } from "../../../scripts/test-ports.ts";
import { startAndroid } from "../src/extensions/factory/phone/android.ts";
import { openOutDoor } from "../src/extensions/factory/phone/door.ts";
import { iphoneOf } from "../src/extensions/factory/phone/ios.ts";
import { macAvailable } from "../src/extensions/factory/phone/memory.ts";
import { computerWith } from "./phone-fixtures.ts";
import { madeUpPhone, QUICK, type Shows } from "./phone-screen.ts";

// The emulator: read-only, closed to the outside, shut after a failure (#996).

// adb and the emulator, made up, over a made-up screen.
function madeUp(expoGo: boolean, shows?: Shows[]) {
  const made = madeUpPhone(expoGo, shows);
  return { ...made, using: { ...made.using, ...QUICK } };
}

const start = (made: ReturnType<typeof madeUp>, path?: string) =>
  startAndroid(
    computerWith("linux"),
    { port: 4100, ports: [4100, 4101], ...(path ? { path } : {}) },
    false,
    made.using,
  );

test("opens the app at the copy's ports, read-only and closed outside", async () => {
  const made = madeUp(true, ["menu", "tools", "app"]);
  const device = await start(made, "/notes");
  const [args = []] = made.spawned;
  assert.ok(args.includes("-read-only") && args.includes("-no-window"));
  assert.match(args[args.indexOf("-http-proxy") + 1] ?? "", /^http:\/\/127/);
  const said = made.asked.join("\n");
  assert.match(said, /reverse tcp:4101 tcp:4101/);
  assert.match(said, /exp:\/\/127\.0\.0\.1:4100\/--\/notes/);
  // Its developer menu is shut: Continue, then back while it still shows.
  assert.match(said, /input tap 50 20[\s\S]*keyevent 4/);
  assert.equal(
    made.asked.filter((one) => one.endsWith("keyevent 4")).length,
    1,
  );
  assert.equal(device.id, "Phone_1");
  await device.close();
  assert.match(made.asked.join("\n"), /kill-server/);
});

test("waits until the old app is gone before it opens it", async () => {
  const made = madeUp(true, ["app"]);
  made.lingers(3);
  const device = await start(made);
  const said = made.asked;
  const stop = said.findIndex((one) => one.includes("force-stop"));
  const open = said.findIndex((one) => one.includes("am start"));
  const looks = said.slice(stop, open).filter((one) => one.includes("dumpsys"));
  assert.equal(looks.length, 4);
  await device.close();
});

test("presses no back where there is no menu", async () => {
  const made = madeUp(true, ["app"]);
  const device = await start(made);
  assert.ok(!made.asked.some((one) => one.includes("keyevent")));
  await device.close();
});

test("tries once more when the home screen is in front", async () => {
  const made = madeUp(true, ["home", "app"]);
  const device = await start(made);
  assert.equal(made.opens(), 2);
  await device.close();
});

for (const [shows, why] of [
  ["home", "app-home"],
  ["error", "app-error"],
  ["loading", "app-loading"],
] as const)
  test(`says ${why} when the app is not there twice, and shuts the phone`, async () => {
    const made = madeUp(true, [shows]);
    await assert.rejects(start(made), { why });
    assert.equal(made.opens(), 2);
    assert.ok(made.asked.filter((one) => one.endsWith("emu kill")).length > 1);
  });

test("a start given up leaves no phone on", async () => {
  const made = madeUp(true, ["loading"]);
  let looks = 0;
  const using = { ...made.using, cancelled: () => ++looks > 4 };
  await assert.rejects(start({ ...made, using }), {
    message: "The start was given up.",
  });
  assert.ok(made.asked.filter((one) => one.endsWith("emu kill")).length > 1);
});

test("without Expo Go it says so and shuts the phone again", async () => {
  const made = madeUp(false);
  await assert.rejects(start(made), { why: "expo-go" });
  assert.ok(made.asked.filter((one) => one.endsWith("emu kill")).length > 1);
});

const through = (door: number, url: string) =>
  new Promise<number>((done, fail) => {
    request({ host: "127.0.0.1", port: door, path: url }, (answer) => {
      answer.resume();
      done(answer.statusCode ?? 0);
    })
      .once("error", fail)
      .end();
  });

test("the simulator's way out leads to the copy's ports only", async () => {
  const port = await freePort();
  const door = await openOutDoor(new Set([port]));
  assert.equal(await through(door.port, "http://example.com/"), 403);
  assert.equal(await through(door.port, "http://127.0.0.1:1/"), 403);
  door.close();
});

test("takes the newest iOS's iPhone", () => {
  const phone = (name: string, state = "Shutdown") => ({
    name,
    state,
    udid: name,
  });
  const found = iphoneOf(
    JSON.stringify({
      devices: {
        "com.apple.CoreSimulator.SimRuntime.iOS-9-0": [phone("iPhone old")],
        "com.apple.CoreSimulator.SimRuntime.iOS-26-1": [
          phone("iPad"),
          phone("iPhone on", "Booted"),
          phone("iPhone new"),
        ],
      },
    }),
  );
  assert.equal(found?.udid, "iPhone new");
  assert.equal(iphoneOf("not a list"), null);
});

test("counts what macOS gives back as free memory", () => {
  const stat =
    "Mach Virtual Memory Statistics: (page size of 16384 bytes)\nPages free: 10.\nPages inactive: 20.\nPages speculative: 2.\n";
  assert.equal(macAvailable(stat), 32 * 16384);
});
