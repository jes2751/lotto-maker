import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";

test("server route errors do not serialize arbitrary error payloads", () => {
  for (const path of [
    "src/app/api/health/route.ts",
    "src/app/api/internal/debug/firestore/route.ts",
    "src/app/api/internal/draws/sync/route.ts",
    "src/app/api/v1/check-history/route.ts",
    "src/app/api/v1/generate/route.ts",
    "src/lib/firebase/admin.ts",
    "src/lib/generated-stats/server.ts"
  ]) {
    const source = readFileSync(path, "utf8");
    assert.doesNotMatch(source, /error\.message|await response\.text\(\)|console\.(?:warn|error)\([^\n]*,\s*(?:error|err|recordError)\)/);
  }
});

test("local-only comparison and generation do not send user fields or write records", () => {
  for (const path of ["src/components/lotto/checker-panel.tsx", "src/components/lotto/generator-panel.tsx", "src/lib/lotto/local-check.ts"]) {
    const source = readFileSync(path,"utf8");
    assert.doesNotMatch(source, /fetch\s*\(|XMLHttpRequest|sendBeacon|getAnonymousId|request_id|anonymous_id/);
  }
  for (const path of ["src/app/api/v1/check-history/route.ts","src/app/api/v1/generate/route.ts"]) {
    const source = readFileSync(path,"utf8");
    assert.doesNotMatch(source,/request\.json|saveGeneratedRecords|getGeneratedRequest|headers\.get|fetch\s*\(/);
    assert.match(source,/410/);
  }
  assert.doesNotMatch(readFileSync("src/components/lotto/generator-panel.tsx", "utf8"), /hrefBuilder|stats\/numbers\//);
  const check = readFileSync("src/components/lotto/checker-panel.tsx", "utf8");
  assert.equal((check.match(/prefetch=\{false\}/g) ?? []).length, 3);
  const aggregate = readFileSync("src/lib/generated-stats/server.ts","utf8");
  assert.doesNotMatch(aggregate,/listGeneratedRecords|saveGeneratedRoundStatsSnapshot/);
  assert.doesNotMatch(readFileSync("src/lib/data/firestore-draw-sync.ts","utf8"),/settleGeneratedRecordsForDraw/);
});
