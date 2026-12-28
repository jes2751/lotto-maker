import assert from "node:assert/strict";
import test from "node:test";

import { createPageMetadata, getAbsoluteUrl, siteConfig } from "../src/lib/site";
import { metadata as adsPolicyMetadata } from "../src/app/policies/ads/page";
import { metadata as homeMetadata } from "../src/app/page";
import { metadata as researchMetadata } from "../src/app/research/page";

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

test("research and homepage use consistent Korean brand and accurate canonical metadata", () => {
  assert.equal(siteConfig.seoNameKo, "로또 데이터 연구소");
  assert.match(siteConfig.descriptionKo, /공식 로또 추첨 기록/);
  assert.match(siteConfig.descriptionKo, /기기에서 처리/);
  assert.doesNotMatch(siteConfig.descriptionKo, /사람들 선택 비교|추천/);
  assert.ok(siteConfig.keywordsKo.includes("로또 확률"));
  assert.ok(!siteConfig.keywordsKo.includes("사람들 선택"));
  const cases = [
    { metadata: homeMetadata, path: "/" },
    { metadata: researchMetadata, path: "/research" }
  ];
  for (const { metadata, path } of cases) {
    const url = getAbsoluteUrl(path);
    assert.equal(metadata.alternates?.canonical, url);
    assert.equal(metadata.alternates?.languages?.["ko-KR"], url);
    assert.ok(metadata.openGraph && "url" in metadata.openGraph);
    assert.equal(metadata.openGraph.url, url);
    assert.equal(metadata.openGraph.siteName, siteConfig.seoNameKo);
    assert.match(String(metadata.title), /로또 데이터 연구소$/);
    assert.equal(String(metadata.title).split(siteConfig.seoNameKo).length - 1, 1);
    assert.doesNotMatch(String(metadata.title), /로또 메이커 랩/);
  }
});
