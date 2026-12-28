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
