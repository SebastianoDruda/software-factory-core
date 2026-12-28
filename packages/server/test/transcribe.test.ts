import assert from "node:assert/strict";
import {
  existsSync,
  mkdtempSync,
  statSync,
  writeFileSync,
  truncateSync,
} from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import {
  fetchModel,
  MODEL_FILE,
  type Step,
  whisperTranscriber,
} from "../src/extensions/signals/transcribe.ts";
import {
  QUIET_MS,
  runWatched,
  watchdog,
} from "../src/extensions/signals/watched-run.ts";
import { until } from "./waiting.ts";

// A recording is written down to its end however long that takes: it is
// stopped only when nothing moves on, and it says how far it is meanwhile.

const folder = () => mkdtempSync(join(tmpdir(), "transcribe-"));

test("a run that gets on is never stopped, however long; one gone silent is, after clearly longer than a slow stretch", (t) => {
  t.mock.timers.enable({ apis: ["setInterval"] });
  let hung = 0;
  const watch = watchdog(QUIET_MS, () => {
    hung += 1;
  });
  const MINUTE = 60_000;
  // Three hours, one stretch every ten minutes: far past the old hour.
  for (let minutes = 0; minutes < 180; minutes += 10) {
    t.mock.timers.tick(10 * MINUTE);
    watch.moved();
  }
  assert.equal(hung, 0);
  t.mock.timers.tick(20 * MINUTE);
  assert.equal(hung, 0);
  t.mock.timers.tick(20 * MINUTE);
  assert.equal(hung, 1);
  assert.ok(watch.stalled());
});

test("a stand-in program that runs longer than the limit but keeps saying something finishes; its lines are heard", async () => {
  const heard: string[] = [];
  await runWatched(
    process.execPath,
    [
      "-e",
      "let n = 0; const t = setInterval(() => { console.log('line ' + ++n); if (n === 60) clearInterval(t); }, 100);",
    ],
    { quietMs: 4000, hear: (line) => heard.push(line) },
  );
  assert.equal(heard.at(-1), "line 60");
});

test("a stand-in program that hangs is stopped and says why; one that fails says how", async () => {
  await assert.rejects(
    runWatched(process.execPath, ["-e", "setInterval(() => {}, 1000)"], {
      quietMs: 500,
    }),
    /Nothing had moved on for a long time/,
  );
  await assert.rejects(
    runWatched(process.execPath, [
      "-e",
      "console.error('no such model'); process.exit(3)",
    ]),
    /failed \(3\): no such model/,
  );
});

// A little server that sends half of a model, and the rest only when asked to.
async function modelServer(finishes: boolean) {
  const server = createServer((_request, response) => {
    response.writeHead(200, { "content-length": "10" });
    response.write("12345");
    if (finishes) response.end("67890");
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as { port: number };
  return {
    address: `http://127.0.0.1:${String(port)}/model`,
    close: () => {
      server.closeAllConnections();
      server.close();
    },
  };
}

test("the model's download says how much is there; one that stops coming is ended and says why", async () => {
  const whole = await modelServer(true);
  const to = join(folder(), "model.bin");
  const heard: [number, number | null][] = [];
  await fetchModel(to, (done, of) => heard.push([done, of]), {
    address: whole.address,
  });
  whole.close();
  assert.equal(statSync(to).size, 10);
  assert.deepEqual(heard.at(-1), [10, 10]);

  const stuck = await modelServer(false);
  const never = join(folder(), "model.bin");
  await assert.rejects(
    fetchModel(never, () => {}, { address: stuck.address, quietMs: 1000 }),
    /Nothing had moved on/,
  );
  stuck.close();
  assert.ok(!existsSync(never));
});

test("how far it is comes from the recording's length and the stretches Whisper writes", async () => {
  const models = folder();
  writeFileSync(join(models, MODEL_FILE), "model");
  const steps: Step[] = [];
  await whisperTranscriber({
    models,
    has: () => Promise.resolve(true),
    run: (program, args, hear) => {
      if (program === "ffmpeg") {
        // 47 minutes of sound, as ffmpeg would write it.
        const sound = args.at(-1) ?? "";
        writeFileSync(sound, "");
        truncateSync(sound, 44 + 47 * 60 * 32_000);
        return Promise.resolve();
      }
      hear("whisper_init_state: compute buffer");
      hear("[00:00:00.000 --> 00:00:07.600]   Hello.");
      hear("whisper_print_progress_callback: progress =   5%");
      hear("[00:12:00.000 --> 00:12:05.500]   The export is hidden.");
      writeFileSync(`${args.at(-1) ?? ""}.txt`, "Hello.\n");
      return Promise.resolve();
    },
    download: () => Promise.resolve(),
  })(join(models, "a.mp3"), (step) => steps.push(step));
  assert.deepEqual(
    steps.map(({ step, done, of }) => [step, done, of]),
    [
      ["sound", null, null],
      ["transcribing", 0, 2820],
      ["transcribing", 7, 2820],
      ["transcribing", 725, 2820],
    ],
  );
});

test("recordings added while the model comes wait for the one download, and each hears how far it is", async () => {
  const models = folder();
  let downloads = 0;
  let finish = () => {};
  const transcribe = whisperTranscriber({
    models,
    has: () => Promise.resolve(true),
    run: (_program, args) => {
      if (args.includes("-of"))
        writeFileSync(`${args.at(-1) ?? ""}.txt`, "Hi.");
      return Promise.resolve();
    },
    download: (to, heard) =>
      new Promise((resolve) => {
        downloads += 1;
        finish = () => {
          heard(5, 10);
          writeFileSync(to, "model");
          resolve();
        };
      }),
  });
  const heard: number[] = [];
  const one = () =>
    transcribe(join(models, "a.mp3"), (step) => {
      if (step.step === "downloading" && step.done === 5) heard.push(5);
    });
  const both = [one(), one()];
  await until(() => downloads === 1);
  await new Promise((resolve) => setTimeout(resolve, 50));
  finish();
  await Promise.all(both);
  assert.equal(downloads, 1);
  assert.deepEqual(heard, [5, 5]);
});

test("a program that fails is said in the page's words, and what it complained is kept", async () => {
  const models = folder();
  writeFileSync(join(models, MODEL_FILE), "model");
  for (const [failing, why] of [
    ["ffmpeg", "no-sound"],
    ["whisper-cli", "no-words"],
  ]) {
    const transcribe = whisperTranscriber({
      models,
      has: () => Promise.resolve(true),
      run: (program) =>
        program === failing
          ? Promise.reject(new Error("Invalid data found"))
          : Promise.resolve(),
      download: () => Promise.resolve(),
    });
    await assert.rejects(
      transcribe(join(models, "a.mp3"), () => {}),
      (error: Error & { why?: string }) =>
        error.why === why && /Invalid data found/.test(error.message),
    );
  }
});
