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
  assert.equal((check.match(/prefetch=\{false\}/g) ?? []).length, 2);
  const aggregate = readFileSync("src/lib/generated-stats/server.ts","utf8");
  assert.doesNotMatch(aggregate,/listGeneratedRecords|saveGeneratedRoundStatsSnapshot/);
  assert.doesNotMatch(readFileSync("src/lib/data/firestore-draw-sync.ts","utf8"),/settleGeneratedRecordsForDraw/);
});

test("manual checker exposes accessible controls and bounded local comparison language", async () => {
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { CheckerPanel } = await import("../src/components/lotto/checker-panel");
  const draw = { round: 1, drawDate: "2026-01-01", numbers: [1, 2, 3, 4, 5, 6], bonus: 7 };
  const html = renderToStaticMarkup(createElement(CheckerPanel, { latestDraw: draw, draws: [draw] }));
  for (let index = 1; index <= 6; index++) assert.match(html, new RegExp(`aria-label="내 번호 ${index}"`));
  assert.match(html, /회차 번호/);
  assert.match(html, /회차 불러오기/);
  assert.match(html, /당첨 확인하기/);
  assert.match(html, /선택한 회차의 번호와 기기에서 비교합니다/);
  assert.match(html, /aria-label="보너스 번호 7"/);
  assert.doesNotMatch(html, /조회 방식 선택|보관된 전체 회차 대조|전체 회차 조회하기|aria-pressed=/);
  const source = readFileSync("src/components/lotto/checker-panel.tsx", "utf8");
  assert.doesNotMatch(source, /compareHistory|historyResult|checkMode|0\.01초|서버 메모리 캐시|전체 발매 기록|새로운 당첨 번호일지도/);
  assert.match(source, /setRoundInput\(e\.target\.value\);\s*setResult\(null\);\s*setError\(null\);/);
});

test("unverified historical weighting is unavailable in the local generator", async () => {
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { GeneratorPanel } = await import("../src/components/lotto/generator-panel");
  const html = renderToStaticMarkup(createElement(GeneratorPanel, {}));
  assert.doesNotMatch(html, /혼합·빈도 방식|검토 중|기초 자료 검증이 완료될 때까지 이 방식은 제공하지 않습니다/);
  assert.equal((html.match(/aria-pressed=/g) ?? []).length, 2);
  const source = readFileSync("src/components/lotto/generator-panel.tsx", "utf8");
  assert.doesNotMatch(source, /seedDraws|전체·최근 기록 참고|과거 당첨 데이터에서 자주 나온 번호 흐름/);
  assert.match(source, /new StaticGenerationService\(\[\]\)/);
  assert.match(source, /strategy !== "random" && strategy !== "filter"/);
});
