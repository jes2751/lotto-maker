import assert from "node:assert/strict";
import test from "node:test";
import { choose, TOTAL_COMBINATIONS, exactSumCounts, computeResearchDistributions } from "../src/lib/lotto/research-distributions";
import { localDraws } from "../src/lib/data/local-draws";
import type { Draw } from "../src/types/lotto";

test("uniform six-number model has exact combination totals and symmetric sum counts", () => {
  assert.equal(TOTAL_COMBINATIONS, 8145060);
  assert.equal(choose(40,6), 3838380);
  const dp = exactSumCounts();
  assert.equal(dp.reduce((a,b) => a+b,0), TOTAL_COMBINATIONS);
  assert.equal(dp.findIndex(x => x > 0), 21);
  assert.equal(dp.length - 1 - [...dp].reverse().findIndex(x => x > 0), 255);
  assert.equal(dp[138], 105690);
  assert.equal(dp.reduce((a,b,i) => a + b*i,0)/TOTAL_COMBINATIONS, 138);
  for (let sum=21; sum<=255; sum++) assert.equal(dp[sum],dp[276-sum]);
});

test("observational distributions count valid unique draws, not bonus numbers", () => {
  const one = { id:1, round:1, drawDate:"2020-01-01", numbers:[1,2,3,4,5,6],bonus:45 } as Draw;
  const two = {...one,id:2,round:2,numbers:[1,3,5,7,9,11],bonus:2};
  const invalid = {...one,id:3, round:3,numbers:[1,1,2,3,4,5]};
  const data = computeResearchDistributions([one,two,one,invalid]);
  assert.equal(data.sample,2);
  assert.equal(data.excluded,2);
  assert.equal(data.first?.round,1);
  assert.equal(data.last?.round,2);
  assert.equal(data.consecutive[0].observedPercent,50);
  assert.equal(data.oddEven[3].observedCount,1);
  assert.equal(data.oddEven[6].observedCount,1);
  assert.equal(data.observedMean,28.5);
  for (const set of [data.consecutive,data.oddEven,data.sums]) {
    assert.equal(set.reduce((n,r)=>n+r.observedCount,0),2);
    assert.ok(Math.abs(set.reduce((n,r)=>n+r.theoreticalPercent,0)-100)<1e-10);
  }
  assert.ok(Math.abs(data.consecutive[0].theoreticalPercent-52.8747486)<1e-5);
});

test("no valid observations remain unknown while the theory remains complete", () => {
  const empty = computeResearchDistributions([]);
  assert.equal(empty.sample,0);
  assert.equal(empty.observedMean,null);
  assert.equal(empty.first,null);
  for (const set of [empty.consecutive,empty.oddEven,empty.sums])
    assert.ok(set.every(row => row.observedPercent === null));
});

test("archived observations conserve counts and match independent consecutive and mean checks", () => {
  const data = computeResearchDistributions(localDraws);
  assert.equal(data.sample,localDraws.length);
  const expected = localDraws.filter(draw => draw.numbers.some(n => draw.numbers.includes(n+1))).length;
  assert.equal(data.consecutive[0].observedCount,expected);
  const mean = localDraws.flatMap(draw => draw.numbers).reduce((a,b)=>a+b,0)/data.sample;
  assert.equal(data.observedMean,mean);
  for (const set of [data.consecutive,data.oddEven,data.sums]) assert.equal(set.reduce((a,row)=>a+row.observedCount,0),data.sample);
});
