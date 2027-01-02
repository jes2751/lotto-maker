import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";

import DrawAnalysisHubPage from "../src/app/draw-analysis/page";
import DrawAnalysisPage from "../src/app/draw-analysis/[round]/page";
import DrawDetailPage from "../src/app/draws/[round]/page";
import DrawsPage from "../src/app/draws/page";
import GeneratePage from "../src/app/generate/page";
import GeneratedStatsPage from "../src/app/generated-stats/page";
import LottoBuyGuidePage from "../src/app/lotto-buy-guide/page";
import HomePage from "../src/app/page";
import PrivacyPage from "../src/app/privacy/page";
import AdsPolicyPage from "../src/app/policies/ads/page";
import TermsPage from "../src/app/terms/page";
import AboutPage from "../src/app/about/page";
import FAQPage from "../src/app/faq/page";
import ContactPage from "../src/app/contact/page";
import { readFileSync } from "node:fs";
import StatsPage from "../src/app/stats/page";
import NumberDetailPage from "../src/app/stats/numbers/[number]/page";
import { createElement } from "react";
import { SiteFooter } from "../src/components/layout/site-footer";
import { SiteHeader } from "../src/components/layout/site-header";
import { formatDrawMoney, formatDrawWinners } from "../src/components/lotto/draw-display";
import { generateMetadata as generateGeneratedStatsMetadata } from "../src/app/generated-stats/page";
import { localDraws } from "../src/lib/data/local-draws";

const latestRound = String(localDraws[0]?.round ?? "");

test("home page renders focused core sections", async () => {
  const html = renderToStaticMarkup(await HomePage());

  assert.match(html, /최신 회차/);
  assert.match(html, /당첨 확인/);
  assert.match(html, /사이트 생성 기록/);
  assert.match(html, /1등 확률은 8,145,060분의 1로 동일합니다/);
  const odd = localDraws[0].numbers.filter((number) => number % 2 !== 0).length;
  assert.match(html, new RegExp(`이번 회차 홀수 ${odd}개 · 짝수 ${6 - odd}개`));
  assert.doesNotMatch(html, /위험한 번호|기댓값.*극대화/);
});

test("generate page renders generator overview", async () => {
  const html = renderToStaticMarkup(await GeneratePage());

  assert.match(html, /id="generator-title"/);
  assert.match(html, /generator-panel/);
  assert.match(html, /대상 회차/);
  assert.equal((html.match(/생성 결과는 서버에 저장되지 않습니다\./g) ?? []).length, 1);
  assert.match(html, /번호 생성하기<\/button><p[^>]*>생성 결과는 서버에 저장되지 않습니다\.<\/p>/);
  assert.match(html, /저장 버튼으로 이 기기에 최대 8세트를 보관할 수 있습니다/);
  assert.doesNotMatch(html, /저장 방식|기기 내 저장|기기 내 처리 · 신규 생성 기록 수집 중단|신규 생성 결과를 서버에 보관하지 않습니다|생성 결과는 이 기기에서만 처리되며 공개 집계에 추가하지 않습니다/);
  assert.match(html, /랜덤 방식|필터 방식/);
  assert.match(html, /모든 6개 번호 조합의 1등 당첨 확률은 동일합니다/);
  assert.doesNotMatch(html, /독식 유리|재생성을 권장/);
});

test("generator opens with two active options, count, CTA and optional guide in order", async () => {
  const html = renderToStaticMarkup(await GeneratePage());
  const method = html.indexOf("생성 방식 선택");
  const count = html.indexOf("생성할 세트 수");
  const button = html.indexOf("번호 생성하기");
  const guide = html.indexOf("생성기 이용 가이드");
  assert.ok(method > 0 && method < count && count < button && button < guide);
  assert.match(html, /aria-pressed="true"[^>]*>[\s\S]*?랜덤 방식/);
  assert.match(html, /aria-pressed="false"[^>]*>[\s\S]*?필터 방식/);
  assert.equal((html.match(/aria-pressed=/g) ?? []).length, 2);
  assert.doesNotMatch(html, /고정수 입력|제외수 입력|합계 최소값/);
  assert.match(html, /<option value="5" selected="">5세트<\/option>/);
  assert.doesNotMatch(html, /혼합·빈도 방식|기초 자료 검증이 완료될 때까지 제공하지 않습니다/);
  assert.match(html, /모든 6개 번호 조합의 1등 당첨 확률은 동일합니다/);
});

test("generated stats page renders public stats copy", async () => {
  const html = renderToStaticMarkup(await GeneratedStatsPage());

  assert.match(html, /사이트 생성 통계|Generated records/);
  assert.match(html, /집계 기준|Aggregation Scope/);
  assert.match(html, /집계 소스|Source/);
  assert.match(html, /신규 생성 기록 수집 및 집계 갱신은 중단/);
  assert.doesNotMatch(html, /생성 세트 수/);
  assert.doesNotMatch(html, /최근 공개 세트|최근 생성된 공개 세트|recent public cards/);
  assert.doesNotMatch(html, /예상 당첨금|위험 번호|안전 구역|스마트 vs 군중/);
});

test("draw analysis hub page renders recent analysis cards", async () => {
  const html = renderToStaticMarkup(await DrawAnalysisHubPage());

  assert.match(html, new RegExp(latestRound));
  assert.match(html, /분석|Analysis/);
});

test("draw analysis page renders article style content", async () => {
  const html = renderToStaticMarkup(await DrawAnalysisPage({ params: { round: latestRound } as never }));

  assert.match(html, new RegExp(latestRound));
  assert.match(html, /Odd \/ Even|Trend Note/);
});

test("draws page renders draw list", async () => {
  const html = renderToStaticMarkup(await DrawsPage({ searchParams: {} as never }));

  assert.match(html, new RegExp(latestRound));
  assert.match(html, /회차|Find Round|Draws/);
});

test("draw detail page renders requested round", async () => {
  const html = renderToStaticMarkup(await DrawDetailPage({ params: { round: latestRound } as never }));

  assert.match(html, new RegExp(latestRound));
  assert.match(html, /당첨번호|Winning Numbers|Analysis/);
});

test("stats page renders simplified dashboard sections", async () => {
  const html = renderToStaticMarkup(await StatsPage({ searchParams: Promise.resolve({}) }));

  assert.match(html, /#hot-numbers/);
  assert.match(html, /#cold-numbers/);
  assert.match(html, /#recent-10-draw-analysis/);
});

test("number detail page renders requested number stats", async () => {
  const html = renderToStaticMarkup(await NumberDetailPage({ params: Promise.resolve({ number: "34" }) }));

  assert.match(html, /34/);
  assert.match(html, /번호 상세|Number Detail|34번 번호 상세/);
  assert.match(html, /최근 출현 회차|href="\/draws\//);
});

test("lotto buy guide page renders official buying info", async () => {
  const html = renderToStaticMarkup(await LottoBuyGuidePage());

  assert.match(html, /구매 안내|Buying Guide/i);
  assert.match(html, /5천 원|KRW 5,000/i);
  assert.match(html, /동행복권 구매하기|Open Donghang Lottery/i);
});

test("draw display distinguishes missing information from zero and preserves exact amounts", () => {
  for (const missing of [null, undefined]) {
    assert.equal(formatDrawMoney(missing), "정보 없음");
    assert.equal(formatDrawWinners(missing), "정보 없음");
  }
  assert.equal(formatDrawMoney(0), "0원");
  assert.equal(formatDrawMoney(12_345_678_901), "12,345,678,901원");
  assert.equal(formatDrawMoney(1), "1원");
  assert.equal(formatDrawWinners(0), "0명");
  assert.equal(formatDrawWinners(15), "15명");
});

test("archive search labels and pagination do not offer disabled navigation links", async () => {
  const first = renderToStaticMarkup(await DrawsPage({ searchParams: Promise.resolve({}) }));
  assert.match(first, /<label for="archive-round"[^>]*>회차 번호<\/label>/);
  assert.match(first, /<input[^>]*id="archive-round"/);
  assert.match(first, /<label for="archive-number"[^>]*>포함 번호 \(1~45\)<\/label>/);
  assert.match(first, /<input[^>]*id="archive-number"/);
  assert.match(first, /<nav aria-label="회차 목록 페이지 이동"/);
  assert.match(first, /<span aria-disabled="true"[^>]*>이전<\/span>/);
  assert.doesNotMatch(first, /<a[^>]*>이전<\/a>/);
  assert.match(first, /<a[^>]*href="\/draws\?offset=12"[^>]*>다음<\/a>/);

  const lastOffset = Math.floor((localDraws.length - 1) / 12) * 12;
  const last = renderToStaticMarkup(await DrawsPage({ searchParams: Promise.resolve({ offset: String(lastOffset) }) }));
  assert.match(last, /<span aria-disabled="true"[^>]*>다음<\/span>/);
  assert.doesNotMatch(last, /<a[^>]*>다음<\/a>/);
});

test("detail boundary navigation and official amounts are accurately displayed", async () => {
  const latest = renderToStaticMarkup(await DrawDetailPage({ params: Promise.resolve({ round: latestRound }) }));
  assert.match(latest, /<span aria-disabled="true"[^>]*>더 최신 회차 없음<\/span>/);
  assert.doesNotMatch(latest, /<a[^>]*href="#"[^>]*>더 최신 회차 없음<\/a>/);
  assert.ok(latest.includes(formatDrawMoney(localDraws[0].totalPrize)));
  assert.ok(latest.includes(formatDrawMoney(localDraws[0].firstPrize)));
  assert.ok(latest.includes(formatDrawWinners(localDraws[0].winnerCount)));
  const oldest = renderToStaticMarkup(await DrawDetailPage({ params: Promise.resolve({ round: String(localDraws.at(-1)?.round) }) }));
  assert.match(oldest, /<span aria-disabled="true"[^>]*>더 이전 회차 없음<\/span>/);
});

test("site navigation and metadata consistently distinguish site generated records", async () => {
  const header = renderToStaticMarkup(createElement(SiteHeader));
  const footer = renderToStaticMarkup(createElement(SiteFooter));
  assert.match(header, /사이트 생성 통계/);
  assert.match(footer, /사이트 생성 통계/);
  assert.doesNotMatch(header + footer, /유저 통계|사람들 선택 비교/);
  const metadata = await generateGeneratedStatsMetadata();
  assert.match(String(metadata.title), /사이트 생성 통계/);
  assert.doesNotMatch(String(metadata.title), /유저 통계/);
});


test("informational pages use consistent mobile reading layout and preserve Korean word boundaries", async () => {
  for (const Page of [PrivacyPage, AdsPolicyPage, TermsPage, AboutPage, FAQPage, ContactPage]) {
    const html = renderToStaticMarkup(await Page());
    assert.match(html, /info-reading flex-col gap-4 px-4 py-6 sm:gap-8 sm:px-6 sm:py-12/);
  }
  const css = readFileSync("src/app/globals.css", "utf8");
  assert.match(css, /\.info-reading:lang\(ko\)\s*\{\s*word-break:\s*keep-all;\s*overflow-wrap:\s*anywhere;/);
});

test("mobile navigation keeps all links and labeled compact footer groups", () => {
  const header = renderToStaticMarkup(createElement(SiteHeader));
  const footer = renderToStaticMarkup(createElement(SiteFooter));
  assert.match(header, /<nav aria-label="주 메뉴"/);
  assert.equal((header.match(/min-h-\[44px\]/g) ?? []).length, 6);
  assert.match(header, /research-nav/);
  assert.doesNotMatch(header, /overflow-x-auto/);
  assert.match(header, /md:sticky/);
  assert.match(footer, /grid-cols-2/);
  assert.match(footer, /col-span-2 min-w-0/);
  assert.match(footer, /<nav aria-label="서비스"/);
  assert.match(footer, /<nav aria-label="정책"/);
  for (const path of ["/privacy", "/terms", "/policies/ads", "/contact", "/faq", "/about"]) {
    assert.ok(footer.includes(`href="${path}"`), path);
  }
});


test("research overview has aligned metrics, separated draw numbers and descriptive context", async () => {
  const html = renderToStaticMarkup(await HomePage());
  assert.match(html, /로또 데이터 연구소/);
  assert.match(html, /통계는 예측이 아닙니다/);
  assert.match(html, /집계 기준: 전체/);
  assert.equal((html.match(/role="listitem"/g) ?? []).length, 6);
  assert.match(html, /class="research-bonus"/);
  assert.equal((html.match(/class="research-chart-card/g) ?? []).length, 3);
  assert.match(html, /관측 비율/);
  assert.match(html, /이론 비율/);
  assert.match(html, /수치 표/);
  assert.doesNotMatch(html, /가장 많이 포함된 번호/);
  const css = readFileSync("src/app/globals.css", "utf8");
  assert.match(css, /\.research-ball-grid\s*\{[\s\S]*?repeat\(6, minmax\(0, 1fr\)\)/);
  assert.match(css, /\.research-donut-pair\s*\{[\s\S]*?repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(css, /\.research-footer:lang\(ko\)\s*\{\s*text-align: start;\s*word-break: keep-all;\s*overflow-wrap: anywhere;/);
});
