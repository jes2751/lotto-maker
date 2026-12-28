import assert from "node:assert/strict";
import test from "node:test";
import { GET as getHealth } from "../src/app/api/health/route";
import { POST as checkHistory } from "../src/app/api/v1/check-history/route";
import { getArchiveFreshness, isArchiveUpdateDue } from "../src/lib/data/archive-freshness";
import { fetchOfficialDraw, validateDraw } from "../src/lib/data/draw-sync";
import { planArchiveUpdate } from "../src/lib/data/archive-sync-plan";
import { localDraws } from "../src/lib/data/local-draws";

function postHistory(body: string) {
  return checkHistory(new Request("http://localhost/api/v1/check-history", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body
  }));
}

test("history check rejects malformed requests, duplicates and non-integer numbers", async () => {
  for (const body of [
    "{",
    "null",
    "{}",
    JSON.stringify({ numbers: [1, 2, 3, 4, 5, 5] }),
    JSON.stringify({ numbers: [1, 2, 3, 4, 5, 6.5] }),
    JSON.stringify({ numbers: ["1", 2, 3, 4, 5, 6] }),
    JSON.stringify({ numbers: [true, 2, 3, 4, 5, 6] }),
    JSON.stringify({ numbers: [0, 2, 3, 4, 5, 6] }),
    JSON.stringify({ numbers: [46, 2, 3, 4, 5, 6] })
  ]) {
    const response = await postHistory(body);
    assert.equal(response.status, 400, body);
    assert.equal((await response.json()).success, false);
  }
});

test("history check compares a valid past draw accurately", async () => {
  const historicalDraw = localDraws.at(-1)!;
  const response = await postHistory(JSON.stringify({ numbers: historicalDraw.numbers }));
  const payload = await response.json();
  assert.equal(response.status, 200);
  assert.equal(payload.success, true);
  assert.equal(payload.data.matches.find((match: {round: number}) => match.round === historicalDraw.round)?.rank, 1);
});

test("archive freshness uses KST and leaves the weekly update window open", () => {
  assert.equal(getArchiveFreshness("2026-12-26", new Date("2026-12-27T03:00:00Z")), "within_update_window");
  assert.equal(getArchiveFreshness("2026-12-26", new Date("2027-01-03T14:59:59Z")), "within_update_window");
  assert.equal(getArchiveFreshness("2026-12-26", new Date("2027-01-03T15:00:00Z")), "stale");
});

test("archive freshness rejects missing, invalid, and future draw dates", () => {
  const now = new Date("2026-12-27T00:00:00Z");
  for (const date of [null, "2026-02-30", "2026-13-01", "2026-12-28", "not a date"]) {
    assert.equal(getArchiveFreshness(date, now), "unavailable");
  }
});

test("health describes the local archive source without inventing a remote check", async () => {
  const response = await getHealth();
  const payload = await response.json();
  const draw = localDraws[0];
  const freshness = getArchiveFreshness(draw.drawDate);
  assert.equal(response.status, freshness === "unavailable" ? 503 : 200);
  if (freshness !== "unavailable") {
    assert.equal(payload.data.dataSource, "local_archive");
    assert.equal(payload.data.dataFreshness, freshness);
    assert.equal(payload.data.status, freshness === "stale" ? "degraded" : "healthy");
    assert.equal(payload.data.latestDrawRound, draw.round);
    assert.equal(payload.data.lastDrawUpdate, draw.drawDate);
    assert.equal(payload.data.lastDrawUpdateMeaning, "draw_date");
  }
});

test("validation rejects invalid calendar dates and non-integer draw numbers", () => {
  const valid = localDraws[0];
  assert.throws(() => validateDraw({ ...valid, drawDate: "2026-02-30" }));
  assert.throws(() => validateDraw({ ...valid, numbers: [1, 2, 3, 4, 5, 6.5] }));
  assert.throws(() => validateDraw({ ...valid, bonus: Number.NaN }));
});

test("official response must match the requested draw round", async () => {
  const originalFetch = global.fetch;
  const draw = localDraws[0];
  global.fetch = async () => new Response(JSON.stringify({
    resultCode: null,
    data: { list: [{
      ltEpsd: draw.round,
      ltRflYmd: draw.drawDate,
      tm1WnNo: draw.numbers[0],
      tm2WnNo: draw.numbers[1],
      tm3WnNo: draw.numbers[2],
      tm4WnNo: draw.numbers[3],
      tm5WnNo: draw.numbers[4],
      tm6WnNo: draw.numbers[5],
      bnsWnNo: draw.bonus
    }] }
  }), { status: 200, headers: { "Content-Type": "application/json" } });

  try {
    assert.equal((await fetchOfficialDraw(draw.round))?.round, draw.round);
    await assert.rejects(() => fetchOfficialDraw(draw.round + 1), /did not match/);
  } finally {
    global.fetch = originalFetch;
  }
});

test("a missing newer draw is due for investigation once the weekly update starts", () => {
  assert.equal(isArchiveUpdateDue("2026-12-26", new Date("2027-01-03T01:14:59Z")), false);
  assert.equal(isArchiveUpdateDue("2026-12-26", new Date("2027-01-03T01:15:00Z")), true);
});

test("partial archive candidates stay incomplete when another weekly result is due", () => {
  const base = localDraws.filter(draw => draw.round <= 1254);
  const partial = localDraws.find(draw => draw.round === 1255)!;
  const final = localDraws.find(draw => draw.round === 1256)!;
  const now = new Date("2026-12-27T01:15:00Z");

  const incomplete = planArchiveUpdate(base, [partial], now);
  assert.equal(incomplete.complete, false);
  assert.equal(incomplete.draws[0].round, 1255);
  assert.equal(base[0].round, 1254);

  const completed = planArchiveUpdate(base, [partial, final], now);
  assert.equal(completed.complete, true);
  assert.equal(completed.draws[0].round, 1256);

  assert.throws(() => planArchiveUpdate(base, [final], now), /sequence/);
});
