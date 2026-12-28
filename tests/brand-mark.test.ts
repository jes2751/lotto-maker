import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { BrandMark } from "../src/components/brand/brand-mark";
import { SiteHeader } from "../src/components/layout/site-header";
import HomePage from "../src/app/page";

test("one decorative local vector brand mark is shared by header, hero and favicon", async () => {
  const mark = renderToStaticMarkup(createElement(BrandMark));
  assert.match(mark, /src="\/brand-mark\.svg"/);
  assert.match(mark, /alt=""/);
  assert.match(mark, /aria-hidden="true"/);
  assert.match(mark, /width="64" height="64"/);
  const svg = readFileSync("public/brand-mark.svg", "utf8");
  assert.match(svg, /viewBox="0 0 64 64"/);
  assert.doesNotMatch(svg, /<script|<foreignObject|<image|href=|url\(|\son\w+=/i);
  const layout = readFileSync("src/app/layout.tsx", "utf8");
  assert.match(layout, /icons: \{ icon: \[\{ url: "\/brand-mark\.svg"/);

  const header = renderToStaticMarkup(createElement(SiteHeader));
  assert.match(header, /<a[^>]+href="\/"[^>]*>[\s\S]*?brand-mark\.svg[\s\S]*?로또 데이터 연구소[\s\S]*?Lotto Maker Lab[\s\S]*?<\/a>/);
  const home = renderToStaticMarkup(await HomePage());
  assert.equal((home.match(/<h1>로또 데이터 연구소<\/h1>/g) ?? []).length, 1);
  assert.match(home, /research-brand-hero-mark/);
  assert.match(home, /통계는 예측이 아닙니다/);
  assert.match(home, /최신 회차/);
  const css = readFileSync("src/app/globals.css", "utf8");
  assert.match(css, /\.research-brand\s*\{[^}]*min-height: 44px/);
  assert.match(css, /grid-template-columns: minmax\(0, 1fr\) auto/);
});
