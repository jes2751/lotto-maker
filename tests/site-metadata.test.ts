import assert from "node:assert/strict";
import test from "node:test";

import { createPageMetadata, getAbsoluteUrl, siteConfig } from "../src/lib/site";
import { metadata as adsPolicyMetadata } from "../src/app/policies/ads/page";

test("site metadata includes Korean lottery search keywords", () => {
  const metadata = createPageMetadata({
    locale: "ko",
    path: "/generated-stats",
    titleKo: "사람들 선택 통계",
    titleEn: "Generated Stats",
    descriptionKo: "사람들 선택 통계 페이지입니다.",
    descriptionEn: "Generated stats page."
  });

  assert.equal(metadata.title, `사람들 선택 통계 | ${siteConfig.seoNameKo}`);
  assert.ok(metadata.keywords?.includes("로또"));
  assert.ok(metadata.keywords?.includes("로또 번호 생성기"));
  assert.ok(metadata.keywords?.includes("번호 생성기"));
  assert.ok(metadata.keywords?.includes("로또 통계"));
  assert.equal(metadata.alternates?.languages?.["ko-KR"], "https://lotto-maker.cloud/generated-stats");
});


test("advertising policy metadata identifies its own canonical route", () => {
  const canonical = getAbsoluteUrl("/policies/ads");
  assert.equal(adsPolicyMetadata.alternates?.canonical, canonical);
  assert.equal(adsPolicyMetadata.alternates?.languages?.["ko-KR"], canonical);
  assert.ok(adsPolicyMetadata.openGraph && "url" in adsPolicyMetadata.openGraph);
  assert.equal(adsPolicyMetadata.openGraph.url, canonical);
});
