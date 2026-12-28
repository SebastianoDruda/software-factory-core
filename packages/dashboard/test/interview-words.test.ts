import assert from "node:assert/strict";
import { test } from "node:test";

import type { TFunction } from "i18next";

import type { InterviewView } from "../src/api/client.ts";
import { farOf, nowWords, whyWords } from "../src/lib/interview-words.ts";

// An interview's row says what happens now and how far it is, and never
// makes up how far when that cannot be known.

// The key and what was put into it.
const t = ((key: string, values?: object) =>
  values ? `${key} ${JSON.stringify(values)}` : key) as unknown as TFunction;

const one = (over: Partial<InterviewView>): InterviewView => ({
  id: "I-0001",
  title: "anna.m4a",
  at: "2026-12-01T10:00:00.000Z",
  medium: "audio",
  file: "anna.m4a",
  state: "transcribing",
  problem: null,
  signals: 0,
  system: "linux",
  doing: null,
  ...over,
});

const doing = (
  step: NonNullable<InterviewView["doing"]>["step"],
  done: number | null,
  of: number | null,
) => ({ step, done, of, since: "2026-12-01T10:00:00.000Z" });

test("the transcription says minutes of the recording, the download gigabytes", () => {
  const transcribing = one({ doing: doing("transcribing", 740, 2820) });
  assert.equal(
    nowWords(transcribing, t, "en"),
    'signals.interview.transcribed {"done":12,"count":47}',
  );
  assert.deepEqual(farOf(transcribing.doing), {
    step: "transcribing",
    done: 740,
    of: 2820,
  });
  const downloading = one({ doing: doing("downloading", 6.1e8, 1.6e9) });
  assert.equal(
    nowWords(downloading, t, "de"),
    'signals.interview.downloaded {"done":"0,6","of":"1,6"}',
  );
});

test("when how far is not known, there is no amount and no line", () => {
  for (const step of ["downloading", "transcribing", "sound"] as const) {
    const row = one({ doing: doing(step, null, null) });
    assert.equal(farOf(row.doing), null);
    assert.equal(nowWords(row, t, "en"), `signals.interview.${step}`);
  }
});

test("why it failed is said in the page's words, what to install for its system", () => {
  assert.equal(
    whyWords(one({ state: "failed", why: "no-whisper" }), t),
    "signals.interview.why.no-whisper.linux",
  );
  assert.equal(
    whyWords(one({ state: "failed", why: "stalled" }), t),
    "signals.interview.why.stalled",
  );
  assert.equal(
    whyWords(one({ state: "failed", problem: "It stopped: x" }), t),
    "It stopped: x",
  );
});
