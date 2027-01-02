// Run manually: node --import tsx scripts/reproduce-random-sales.ts
// No I/O, network or user data; not imported by the page/build.
import assert from "node:assert/strict";
import { randomSalesExperiment as experiment } from "../src/lib/research/random-sales";

const { combinations, simulatedGames, seed, histogram: expected } = experiment;
const counts = new Uint16Array(combinations);
let state = seed >>> 0;
const limit = Math.floor(2 ** 32 / combinations) * combinations;
function nextUint32(): number {
  state = (state + 0x6D2B79F5) >>> 0;
  let t = Math.imul(state ^ (state >>> 15), state | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return (t ^ (t >>> 14)) >>> 0;
}
let rejected = 0;
for (let i = 0; i < simulatedGames; i++) {
  let sample: number;
  do {
    sample = nextUint32();
    if (sample >= limit) rejected++;
  } while (sample >= limit);
  counts[sample % combinations]++;
}
const histogram: number[] = [];
for (const count of counts) histogram[count] = (histogram[count] ?? 0) + 1;
for (let i = 0; i < histogram.length; i++) histogram[i] ??= 0;
assert.deepEqual(histogram, [...expected]);
console.log(JSON.stringify({ seed, simulatedGames, combinations, rejected, histogram }, null, 2));
