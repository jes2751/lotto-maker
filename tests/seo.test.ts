import assert from "node:assert/strict";
import test from "node:test";

import robots from "../src/app/robots";
import sitemap from "../src/app/sitemap";
import { getSiteUrl } from "../src/lib/site";

test("robots points to sitemap on official domain", () => {
  const result = robots();

  assert.equal(result.sitemap, "https://lotto-maker.cloud/sitemap.xml");
  assert.deepEqual(result.rules, {
    userAgent: "*",
    allow: "/",
    disallow: ["/api/", "/internal/"]
  });
});

test("official site url matches the production domain", () => {
  assert.equal(getSiteUrl(), "https://lotto-maker.cloud");
});

test("sitemap includes seo landing and analysis routes", async () => {
  const result = await sitemap();
  const urls = result.map((entry) => entry.url);

  assert.ok(urls.includes("https://lotto-maker.cloud/stats"));
  assert.equal(urls.filter(url => url === "https://lotto-maker.cloud/research").length, 1);
  assert.ok(urls.includes("https://lotto-maker.cloud/generated-stats"));
  assert.ok(urls.includes("https://lotto-maker.cloud/guides/how-to-buy-lotto-online"));
  assert.ok(urls.includes("https://lotto-maker.cloud/privacy"));
  assert.ok(urls.includes("https://lotto-maker.cloud/terms"));
  assert.ok(urls.includes("https://lotto-maker.cloud/faq"));
  assert.ok(urls.includes("https://lotto-maker.cloud/contact"));
});


test("research report sitemap lists only registry paths with report publication dates", async () => {
  const { researchReports, reportPath } = await import("../src/lib/research/reports");
  const result = await sitemap();
  assert.ok(result.some(entry => entry.url === "https://lotto-maker.cloud/research/reports"));
  for (const report of researchReports) {
    const entries = result.filter(entry => entry.url === `https://lotto-maker.cloud${reportPath(report.slug)}`);
    assert.equal(entries.length, 1);
    assert.equal(entries[0].lastModified, report.publicationDate);
  }
});
