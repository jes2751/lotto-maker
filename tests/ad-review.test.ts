import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import AdsPolicyPage from "../src/app/policies/ads/page";
import HotColdGuide from "../src/app/guides/recent-hot-and-cold-numbers/page";
import ProbabilityGuide from "../src/app/guides/lotto-probability-truth/page";

test("review hold prevents scripts and slots even with configured advertising IDs", async () => {
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID = "ca-pub-test";
  process.env.NEXT_PUBLIC_ADSENSE_SLOT_INLINE = "test-slot";
  try {
    const { AdSenseScript } = await import("../src/components/ads/adsense-script");
    const { AdSlot } = await import("../src/components/ads/ad-slot");
    assert.equal(renderToStaticMarkup(createElement(AdSenseScript)), "");
    assert.equal(renderToStaticMarkup(createElement(AdSlot, { slot: "test-slot" })), "");
  } finally {
    delete process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
    delete process.env.NEXT_PUBLIC_ADSENSE_SLOT_INLINE;
  }
});

test("policy states the review hold without suggesting approval", () => {
  const html = renderToStaticMarkup(createElement(AdsPolicyPage));
  assert.match(html, /광고 스크립트 실행은 검토를 마칠 때까지 비활성화/);
  assert.match(html, /Google 게시자 정책/);
  assert.doesNotMatch(html, /심사 통과했습니다/);
});

test("probability guides identify assumptions and link educational sources", () => {
  const hotCold = renderToStaticMarkup(createElement(HotColdGuide));
  const probability = renderToStaticMarkup(createElement(ProbabilityGuide));
  assert.match(hotCold, /큰 수의 법칙/);
  assert.match(hotCold, /번호 간 포함 사건이 독립인 것은 아니지만/);
  assert.match(hotCold, /https:\/\/openstax.org/);
  assert.match(probability, /실제로 감사했다는 의미가 아닙니다/);
  assert.match(probability, /https:\/\/www.dhlottery.co.kr/);
});
