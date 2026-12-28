import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import AdsPolicyPage from "../src/app/policies/ads/page";
import PrivacyPage from "../src/app/privacy/page";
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

test("privacy policy distinguishes processing scope, local and server data, and unconfirmed settings", () => {
  const html = renderToStaticMarkup(createElement(PrivacyPage));
  assert.match(html, /개인정보 처리의 목적 및 범위/);
  assert.match(html, /처리 항목 및 수집 방법/);
  assert.match(html, /서버에 보관된 기록까지 함께 삭제되는 것은 아닙니다/);
  assert.match(html, /Google Analytics 추적 스크립트를 실행하는 코드가 없습니다/);
  assert.match(html, /광고 스크립트 실행은 광고 운영 검토가 끝날 때까지 비활성화/);
  assert.match(html, /구체적인 보유기간, 파기 기준, 백업 및 제3자 제공 범위는 운영 환경을 확인한 후 명시/);
  assert.match(html, /https:\/\/policies.google.com\/technologies\/partner-sites/);
  assert.match(html, /https:\/\/lotto-maker.cloud\/contact/);
  assert.doesNotMatch(html, /개인정보를 수집하지 않습니다|심사 통과했습니다/);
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

test("privacy policy reflects disabled QR and separate server comparison", () => {
  const html = renderToStaticMarkup(createElement(PrivacyPage));
  assert.match(html, /QR 사진 및 카메라 판독은 공식 티켓 형식과 실제 기기 검증이 완료될 때까지 제공하지 않습니다/);
  assert.match(html, /직접 입력한 6개 번호를 결과 비교를 위해 서버에 전송합니다/);
});
