import test from "node:test";
import assert from "node:assert/strict";

import { fetchOfficialDraw, mergeDraws, normalizeOfficialDraw, shouldRunSundaySync } from "../src/lib/data/draw-sync";
import { seedDraws } from "../src/lib/data/seed-draws";

test("normalizeOfficialDraw converts official payload into Draw shape", () => {
  const draw = normalizeOfficialDraw({
    resultCode: null,
    resultMessage: null,
    data: {
      list: [
        {
          ltEpsd: 1170,
          ltRflYmd: "20260404",
          tm1WnNo: 1,
          tm2WnNo: 7,
          tm3WnNo: 15,
          tm4WnNo: 22,
          tm5WnNo: 33,
          tm6WnNo: 41,
          bnsWnNo: 12,
          wholEpsdSumNtslAmt: 1000000000,
          rnk1WnAmt: 200000000,
          rnk1WnNope: 5
        }
      ]
    }
  });

  assert.equal(draw.round, 1170);
  assert.deepEqual(draw.numbers, [1, 7, 15, 22, 33, 41]);
  assert.equal(draw.bonus, 12);
});

test("mergeDraws appends a new draw without duplicating rounds", () => {
  const merged = mergeDraws(seedDraws, {
    id: 1170,
    round: 1170,
    drawDate: "2026-04-04",
    numbers: [1, 7, 15, 22, 33, 41],
    bonus: 12
  });

  assert.equal(merged.at(-1)?.round, 1170);
  assert.equal(merged.filter((draw) => draw.round === 1170).length, 1);
});

test("shouldRunSundaySync returns true for Sunday in Asia/Seoul", () => {
  const sundayUtc = new Date("2026-04-04T16:00:00.000Z");
  assert.equal(shouldRunSundaySync(sundayUtc), true);
});

test("fetchOfficialDraw returns null when the official site responds with html", async () => {
  const originalFetch = global.fetch;

  global.fetch = async () =>
    new Response("<!DOCTYPE html><html><body>not ready</body></html>", {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=UTF-8"
      }
    });

  try {
    const draw = await fetchOfficialDraw(9999);
    assert.equal(draw, null);
  } finally {
    global.fetch = originalFetch;
  }
});

import * as drawSync from "../src/lib/data/draw-sync";
import * as drawValidation from "../src/lib/data/draw-validation";
import * as officialClient from "../src/lib/data/official-draw-client";
import * as archiveSerialization from "../src/lib/data/archive-serialization";

test("draw-sync compatibility facade preserves all public function identities", () => {
  const expected = {
    validateDraw: drawValidation.validateDraw,
    normalizeOfficialDraw: drawValidation.normalizeOfficialDraw,
    fetchOfficialDraw: officialClient.fetchOfficialDraw,
    fetchLatestOfficialDrawSince: officialClient.fetchLatestOfficialDrawSince,
    fetchNewOfficialDraws: officialClient.fetchNewOfficialDraws,
    mergeDraws: archiveSerialization.mergeDraws,
    shouldRunSundaySync: archiveSerialization.shouldRunSundaySync,
    serializeDrawsModule: archiveSerialization.serializeDrawsModule,
    serializeSeedDrawsModule: archiveSerialization.serializeSeedDrawsModule
  };
  assert.deepEqual(Object.keys(drawSync).sort(), Object.keys(expected).sort());
  for (const [name, fn] of Object.entries(expected)) {
    assert.equal(drawSync[name as keyof typeof drawSync], fn);
  }
});

test("archive serialization preserves format and optional historical fields", () => {
  const draw = { id: 1, round: 1, drawDate: "2002-12-07", numbers: [10, 23, 29, 33, 37, 40], bonus: 16, totalPrize: 0, firstPrize: null, winnerCount: 1 };
  const expected = 'import type { Draw } from "@/types/lotto";\n\nexport const localDraws: Draw[] = [\n  { id: 1, round: 1, drawDate: "2002-12-07", numbers: [10, 23, 29, 33, 37, 40], bonus: 16, totalPrize: 0, winnerCount: 1 }\n];\n';
  assert.equal(drawSync.serializeDrawsModule([draw], "localDraws"), expected);
  assert.equal(drawSync.serializeSeedDrawsModule([draw]), expected.replace("localDraws", "seedDraws"));
});
