import test from "node:test";
import assert from "node:assert/strict";

import { seedDraws } from "../src/lib/data/seed-draws";
import { computeFrequencyStats, selectDrawsByPeriod } from "../src/lib/lotto/stats";

test("recent_10 period returns 10 draws", () => {
  const selected = selectDrawsByPeriod(seedDraws.slice().sort((left, right) => right.round - left.round), "recent_10");
  assert.equal(selected.length, 10);
});

test("frequency stats count repeated numbers", () => {
  const ordered = seedDraws.slice().sort((left, right) => right.round - left.round);
  const stats = computeFrequencyStats(ordered, "all");
  const numberThree = stats.find((item) => item.number === 3);
  const numberSix = stats.find((item) => item.number === 6);

  assert.equal(numberThree?.frequency, 2);
  assert.equal(numberSix?.frequency, 2);
});

import { buildGeneratedStatsViewModel, toPublicGeneratedStatsSnapshot, type GeneratedStatsSnapshot, type StoredGeneratedRecord } from "../src/lib/generated-stats/shared";

test("public display projection retains aggregate scope but omits individual rows and unknown fields", () => {
  const row: StoredGeneratedRecord = {
    id: "synthetic-record", anonymousId: "synthetic-session", strategy: "random",
    numbers: [1, 2, 3, 4, 5, 6], bonus: null, reason: "synthetic-note",
    generatedAt: "2030-01-23T01:23:45Z", targetRound: 2,
    filters: { fixedNumbers: [], excludedNumbers: [], oddEven: "any", sumMin: null, sumMax: null, allowConsecutive: true }
  };
  const view = buildGeneratedStatsViewModel([row], null);
  view.currentTotalGenerated = 1;
  Object.assign(view, { unexpectedField: "synthetic-extra", recentRecords: [row] });
  view.currentTopNumbers = [Object.assign({ number: 1, count: 1, percentage: 100 }, { extra: "synthetic-extra" })];
  const source: GeneratedStatsSnapshot = { source: "aggregate", computedAt: "2030-01-24T00:00:00Z", sourceRecordCount: 1, view };
  const projected = toPublicGeneratedStatsSnapshot(source);
  assert.equal(projected.source, "aggregate");
  assert.equal(projected.computedAt, source.computedAt);
  assert.equal(projected.sourceRecordCount, 1);
  assert.equal(projected.view.currentTotalGenerated, 1);
  assert.deepEqual(projected.view.currentTopNumbers, [{ number: 1, count: 1, percentage: 100 }]);
  assert.doesNotMatch(JSON.stringify(projected), /synthetic-record|synthetic-session|synthetic-note|synthetic-extra|2030-01-23|recentRecords|filters/);
  assert.equal("recentRecords" in source.view, true);
});

test("public display projection retains empty-source status", () => {
  const source: GeneratedStatsSnapshot = { source: "empty", computedAt: null, sourceRecordCount: 0, view: buildGeneratedStatsViewModel([], null) };
  const projected = toPublicGeneratedStatsSnapshot(source);
  assert.equal(projected.source, "empty");
  assert.equal(projected.computedAt, null);
  assert.equal(projected.sourceRecordCount, 0);
  assert.equal("recentRecords" in projected.view, false);
});

test("aggregate builder does not retain source rows while preserving counts", () => {
  const draw = seedDraws[0];
  const record: StoredGeneratedRecord = {
    id: "fixture-record", anonymousId: "fixture-id", strategy: "random",
    numbers: [1, 2, 3, 4, 5, 6], bonus: null, reason: "fixture-private",
    generatedAt: "2030-01-23T01:23:45Z", targetRound: draw.round + 1,
    filters: { fixedNumbers: [], excludedNumbers: [], oddEven: "any", sumMin: null, sumMax: null, allowConsecutive: true }
  };
  const view = buildGeneratedStatsViewModel([record], draw);
  assert.equal(view.currentTotalGenerated, 1);
  assert.equal(view.currentTargetRound, draw.round + 1);
  assert.equal(view.currentStrategyTotals.find(i => i.strategy === "random")?.totalGenerated, 1);
  assert.equal(view.currentTopNumbers.find(i => i.number === 1)?.count, 1);
  assert.doesNotMatch(JSON.stringify(view), /fixture-|2030-01-23|recentRecords|anonymousId|filters/);
});
