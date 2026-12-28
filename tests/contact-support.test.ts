import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ContactPage from "../src/app/contact/page";
import PrivacyPage from "../src/app/privacy/page";
import { createSupportSimulation } from "./fixtures/support-simulation";

test("contact preview explicitly states non-operational status and does not expose a submission form", () => {
  const html = renderToStaticMarkup(createElement(ContactPage));
  assert.match(html, /접수 기능 미운영/);
  assert.match(html, /실제 문의가 전송되거나 저장되지 않습니다/);
  assert.match(html, /일반 건의 및 오류 신고/);
  assert.match(html, /개인정보 권리 행사/);
  assert.match(html, /접수 내역 및 처리 상태 조회/);
  assert.equal((html.match(/<fieldset disabled=""/g) ?? []).length, 3);
  assert.equal((html.match(/<button type="button" disabled=""/g) ?? []).length, 3);
  assert.doesNotMatch(html, /<form|type="submit"|type="email"|<input[^>]*name=/);
  assert.doesNotMatch(html, /접수 완료|접수되었습니다|권리 행사 처리 완료/);
});

test("privacy policy remains truthful about the unavailable rights channel", () => {
  const html = renderToStaticMarkup(createElement(PrivacyPage));
  assert.match(html, /접수 기능이 운영되고 있지 않습니다/);
  assert.match(html, /실제 접수 또는 조회를 제공하지 않습니다/);
});

test("synthetic test-only inbox isolates ticket types and uses per-ticket lookup codes", () => {
  const sim = createSupportSimulation();
  const report = sim.submitFixture("report", "test-report");
  const rights = sim.submitFixture("privacy", "test-privacy");
  assert.equal(report.simulated, true);
  assert.notEqual(report.ticket, rights.ticket);
  assert.notEqual(report.code, rights.code);
  assert.equal(sim.lookupFixture(report.ticket, rights.code), null);
  assert.equal(sim.lookupFixture(rights.ticket, report.code), null);
  assert.deepEqual(sim.lookupFixture(report.ticket, report.code), { kind: "report", status: "pending", simulated: true });
  assert.deepEqual(sim.lookupFixture(rights.ticket, rights.code), { kind: "privacy", status: "pending", simulated: true });
  assert.equal(sim.lookupFixture("unknown-ticket", rights.code), null);
  assert.equal(sim.lookupFixture(rights.ticket, ""), null);
  assert.throws(() => sim.submitFixture("privacy", "test-report"));
  assert.equal(createSupportSimulation().lookupFixture(rights.ticket, rights.code), null);
});
