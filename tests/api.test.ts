import assert from "node:assert/strict";
import test from "node:test";

import { GET as getDrawByRound } from "../src/app/api/v1/draws/[round]/route";
import { GET as getDraws } from "../src/app/api/v1/draws/route";
import { POST as postGenerate } from "../src/app/api/v1/generate/route";
import { GET as getFrequencyStats } from "../src/app/api/v1/stats/frequency/route";

test("draws api returns success payload", async () => {
  const response = await getDraws(new Request("http://localhost/api/v1/draws?limit=5"));
  const payload = await response.json();

  assert.equal(response.status, 200);
  assert.equal(payload.success, true);
  assert.equal(payload.data.draws.length, 5);
});

test("draw by round api returns 404 for unknown rounds", async () => {
  const response = await getDrawByRound(new Request("http://localhost/api/v1/draws/9999"), {
    params: Promise.resolve({ round: "9999" })
  });
  const payload = await response.json();

  assert.equal(response.status, 404);
  assert.equal(payload.success, false);
  assert.equal(payload.error.code, "NOT_FOUND");
});

test("draw by round api returns success for known rounds", async () => {
  const response = await getDrawByRound(new Request("http://localhost/api/v1/draws/1169"), {
    params: Promise.resolve({ round: "1169" })
  });
  const payload = await response.json();

  assert.equal(response.status, 200);
  assert.equal(payload.success, true);
  assert.equal(payload.data.round, 1169);
});

test("legacy generation endpoint refuses requests without reading bodies or contacting storage", async () => {
  const originalFetch = global.fetch;
  global.fetch = async () => { throw new Error("unexpected network"); };
  try {
    const request = new Request("http://localhost/api/v1/generate", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ anonymous_id: "synthetic-session", request_id: "synthetic-request", filters: {fixed_numbers:[1,2]} })
    });
    const response = await postGenerate(request);
    assert.equal(response.status, 410);
    assert.equal(request.bodyUsed, false);
    assert.equal((await response.json()).error.code, "LOCAL_GENERATION_ONLY");
  } finally { global.fetch = originalFetch; }
});

test("stats api returns top level metadata", async () => {
  const response = await getFrequencyStats(new Request("http://localhost/api/v1/stats/frequency?period=recent_10&type=main&limit=5"));
  const payload = await response.json();

  assert.equal(response.status, 200);
  assert.equal(payload.success, true);
  assert.equal(payload.data.period, "recent_10");
  assert.equal(payload.data.limit, 5);
  assert.equal(payload.data.stats.length, 5);
});
