import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { localDraws } from "../src/lib/data/local-draws";
import { choose, computeResearchDistributions } from "../src/lib/lotto/research-distributions";
import { researchReports, listResearchReports, getResearchReport, reportPath, comparisonTotal, includedPercent } from "../src/lib/research/reports";

test("report registry requires stable unique slugs, dates and valid counts", () => {
  const slugs = new Set<string>();
  for (const report of researchReports) {
    assert.match(report.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(!slugs.has(report.slug));
    slugs.add(report.slug);
    assert.equal(getResearchReport(report.slug), report);
    assert.equal(reportPath(report.slug), `/research/reports/${report.slug}`);
    assert.ok(report.publicationDate >= report.dataEnd);
    assert.ok(report.dataEnd >= report.dataStart);
    for (const comparison of [report.observed, report.theoretical]) {
      assert.ok(Number.isSafeInteger(comparison.included) && comparison.included >= 0);
      assert.ok(Number.isSafeInteger(comparison.excluded) && comparison.excluded >= 0);
      assert.ok(comparisonTotal(comparison) > 0);
      assert.ok(includedPercent(comparison) >= 0 && includedPercent(comparison) <= 100);
    }
    assert.ok(report.sources.every(source => new URL(source.url).protocol === "https:"));
  }
  assert.equal(getResearchReport("not-a-report"), undefined);
});

test("first report snapshot reproduces the historical record and theoretical counts", () => {
  const report = getResearchReport("consecutive-numbers-1256")!;
  const draws = localDraws.filter(draw => draw.round >= report.roundStart && draw.round <= report.roundEnd);
  const stats = computeResearchDistributions(draws);
  assert.equal(stats.sample, 1256);
  assert.equal(stats.excluded, 0);
  assert.equal(stats.first?.round, report.roundStart);
  assert.equal(stats.last?.round, report.roundEnd);
  assert.equal(stats.first?.drawDate, report.dataStart);
  assert.equal(stats.last?.drawDate, report.dataEnd);
  assert.equal(stats.consecutive[0].observedCount, report.observed.included);
  assert.equal(stats.consecutive[1].observedCount, report.observed.excluded);
  assert.equal(comparisonTotal(report.theoretical), choose(45, 6));
  assert.equal(report.theoretical.excluded, choose(40, 6));
  assert.equal(report.observed.included, 650);
  assert.equal(report.observed.excluded, 606);
  assert.equal(includedPercent(report.observed).toFixed(2), "51.75");
  assert.equal(includedPercent(report.theoretical).toFixed(2), "52.87");
  assert.equal((includedPercent(report.observed)-includedPercent(report.theoretical)).toFixed(2), "-1.12");
});

test("report list is newest first without mutation and detail renderer uses report labels", () => {
  const first = getResearchReport("consecutive-numbers-1256")!;
  const second = { ...first, slug: "future-report", publicationDate: "2027-01-04" };
  const supplied = [first, second];
  assert.deepEqual(listResearchReports(supplied), [second, first]);
  assert.deepEqual(supplied, [first, second]);
  for (const report of researchReports) {
    assert.ok(report.metricLabel && report.chartTitle && report.includedLabel && report.excludedLabel);
  }
  const source = readFileSync(new URL("../src/app/research/reports/[slug]/page.tsx", import.meta.url), "utf8");
  assert.match(source, /report\.metricLabel/);
  assert.match(source, /report\.chartTitle/);
  assert.match(source, /report\.includedLabel/);
  assert.match(source, /report\.excludedLabel/);
  assert.doesNotMatch(source, /연속번호/);
});
