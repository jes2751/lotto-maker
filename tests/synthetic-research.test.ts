import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import ResearchPage from "../src/app/research/page";
import { MATCH_COUNTS, MATCH_PROBABILITIES, runSyntheticResearch } from "../src/lib/lotto/synthetic-research";

test("hypergeometric match formula conserves exact counts and mean",()=>{
  assert.deepEqual(MATCH_COUNTS,[3262623,3454542,1233765,182780,11115,234,1]);
  assert.equal(MATCH_COUNTS.reduce((a,b)=>a+b,0),8145060);
  assert.ok(Math.abs(MATCH_PROBABILITIES.reduce((a,b)=>a+b,0)-1)<1e-12);
  assert.ok(Math.abs(MATCH_PROBABILITIES.reduce((a,b,i)=>a+b*i,0)-.8)<1e-12);
});

test("synthetic experiment is repeatable, valid and aggregate-only",()=>{
  const a=runSyntheticResearch(10000), b=runSyntheticResearch(10000);
  assert.deepEqual(a,b);
  assert.equal(a.uniformMatches.reduce((x,y)=>x+y,0),10000);
  assert.equal(a.fixedMatches.reduce((x,y)=>x+y,0),10000);
  assert.ok(Math.abs(a.uniformFeatures.meanSum-138)<2);
  assert.ok(Math.abs(a.uniformFeatures.meanOdd-6*23/45)<0.1);
  assert.ok(Math.abs(a.uniformFeatures.consecutivePercent-52.8747486)<2.5);
  for(const counts of [a.uniformMatches,a.fixedMatches]) {
    assert.ok(Math.abs(counts.reduce((x,y,i)=>x+y*i,0)/10000-.8)<.04);
  }
  assert.deepEqual(Object.keys(a).sort(),["fixedMatches","sample","theoreticalMatchProbabilities","uniformFeatures","uniformMatches"]);
  assert.throws(()=>runSyntheticResearch(0));
  assert.throws(()=>runSyntheticResearch(100001));
});

test("educational public research page separates actual and synthetic sources and has no collection forms",async()=>{
  const html=renderToStaticMarkup(await ResearchPage());
  assert.match(html,/100,000/);
  assert.match(html,/아직 관측 없음/);
  assert.match(html,/합성 자료와 합산하지 않습니다/);
  assert.match(html,/본번호 0~6개 일치 분포/);
  assert.match(html,/실제 당첨 아님/);
  assert.doesNotMatch(html,/<form|<input|<textarea|<button|<select/);
  assert.match(html,/정확한 수치 표/);
});
