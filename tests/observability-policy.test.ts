import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";

test("web worker keeps diagnostic logs and issues without invocation logs, tracing or export", () => {
  const { observability } = JSON.parse(readFileSync("wrangler.jsonc", "utf8"));
  assert.deepEqual(observability, {
    enabled: true,
    redact_query_string: true,
    logs: {
      enabled: true,
      head_sampling_rate: 1,
      invocation_logs: false,
      persist: true,
      destinations: []
    },
    traces: { enabled: false, destinations: [] },
    issues: { enabled: true }
  });
});
