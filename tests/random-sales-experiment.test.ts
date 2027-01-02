import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { randomSalesExperiment as experiment, randomSalesSummary as summary } from "../src/lib/research/random-sales";
import { choose } from "../src/lib/lotto/research-distributions";
import { localDraws } from "../src/lib/data/local-draws";
import RandomSalesExperimentPage from "../src/app/research/experiments/random-sales/page";
import { ExperimentCard } from "../src/components/lotto/experiment-card";
import sitemap from "../src/app/sitemap";

test("fixed histogram accounts for every simulated game and combination", () => {
  assert.equal(experiment.combinations, choose(45, 6));
  assert.equal(experiment.histogram.reduce((a, b) => a + b, 0), experiment.combinations);
  assert.equal(experiment.histogram.reduce((a, b, i) => a + b * i, 0), experiment.simulatedGames);
  assert.equal(experiment.histogram[0], 5);
  assert.equal(summary.belowMean, 4005579);
  assert.equal(summary.mode, 14);
  assert.equal(summary.maxVisits, 39);
  assert.equal(summary.mean.toFixed(2), "14.76");
  assert.equal(summary.observedVariance.toFixed(2), "15.28");
  assert.equal(summary.bins.reduce((a, b) => a + b.count, 0), experiment.combinations);
});

test("100-round baseline reproduces corrected historical snapshot", () => {
  const draws = localDraws.filter(draw => draw.round >= experiment.roundStart && draw.round <= experiment.roundEnd);
  assert.equal(draws.length, 100);
  assert.equal(new Set(draws.map(draw => draw.round)).size, 100);
  assert.equal(draws[0].drawDate, experiment.dataEnd);
  assert.equal(draws.at(-1)?.drawDate, experiment.dataStart);
  // PR36 corrected round 1220 in the archive; validate the actual integrated data.
  assert.equal(draws.find(draw => draw.round === 1220)?.totalPrize, 121958822000);
  const sales = draws.map(draw => draw.totalPrize! / 1000);
  assert.ok(sales.every(n => Number.isSafeInteger(n) && n > 0));
  assert.equal(sales.reduce((a,b)=>a+b), experiment.salesGames);
  const winners = draws.map(draw => draw.winnerCount!);
  assert.equal(winners.reduce((a,b)=>a+b), experiment.firstPrizeGames);
  assert.equal(winners.filter((w,i) => w < sales[i]/experiment.combinations).length, experiment.roundsBelowExpected);
  assert.equal(winners.filter((w,i) => w > sales[i]/experiment.combinations).length, experiment.roundsAboveExpected);
  assert.equal(Math.min(...winners), experiment.minFirstPrizeGames);
  assert.equal(Math.max(...winners), experiment.maxFirstPrizeGames);
  assert.equal(Math.round(summary.averageSalesGames), experiment.simulatedGames);
  assert.equal(summary.expectedFirstPrizeGames.toFixed(2), "1475.99");
});

test("experiment entry links are discoverable and render a labeled static educational result", async () => {
  const html = renderToStaticMarkup(RandomSalesExperimentPage());
  const card = renderToStaticMarkup(createElement(ExperimentCard));
  assert.ok(card.includes(`href="${experiment.path}"`));
  assert.match(card, /curiosity-experiment/);
  assert.match(html, /curiosity-experiment/);
  assert.match(html, /curiosity-bar-fill/);
  const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
  assert.match(css, /:root\[data-theme="light"\] \.curiosity-experiment :is\(\.research-kicker,\.research-text-link\)\s*\{\s*color: #086d68;/);
  assert.match(css, /:root\[data-theme="light"\] \.curiosity-experiment \.curiosity-bar-fill\s*\{\s*background: #086d68;/);
  for (const path of ["../src/app/research/page.tsx", "../src/app/research/reports/page.tsx"]) {
    assert.match(readFileSync(new URL(path, import.meta.url),"utf8"), /<ExperimentCard\s*\/>/);
  }
  for (const phrase of ["120,219,990", "4,005,579", "1,525", "가상 관측", "실제 자료", "의사난수", "확률은 8,145,060분의 1로 동일", "0~39회 상세 분포"]) assert.ok(html.includes(phrase), phrase);
  assert.doesNotMatch(html, /준비 중|구매하기|<form|<button/);
  const entries = (await sitemap()).filter(entry => entry.url === "https://lotto-maker.cloud" + experiment.path);
  assert.equal(entries.length, 1);
  assert.equal(entries[0].lastModified, experiment.publicationDate);
});
