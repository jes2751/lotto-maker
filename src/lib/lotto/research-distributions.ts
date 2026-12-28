import type { Draw } from "@/types/lotto";

export function choose(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let value = 1;
  for (let i = 1; i <= k; i++) value = value * (n - i + 1) / i;
  return Math.round(value);
}

export const TOTAL_COMBINATIONS = choose(45, 6);
export const SUM_BINS = Array.from({ length: 8 }, (_, i) => ({
  min: 20 + i * 30,
  max: 49 + i * 30
}));

export function exactSumCounts(): number[] {
  const dp = Array.from({ length: 7 }, () => Array<number>(256).fill(0));
  dp[0][0] = 1;
  for (let number = 1; number <= 45; number++) {
    for (let k = 6; k >= 1; k--) {
      for (let sum = 255; sum >= number; sum--) {
        dp[k][sum] += dp[k - 1][sum - number];
      }
    }
  }
  return dp[6];
}

const theoreticalSums = exactSumCounts();

export interface DistributionCategory {
  label: string;
  observedCount: number;
  observedPercent: number | null;
  theoreticalPercent: number;
}

export function computeResearchDistributions(draws: readonly Draw[]) {
  const rounds = new Map<number, Draw>();
  for (const draw of draws) {
    if (!Number.isSafeInteger(draw.round) || draw.round < 1 ||
        draw.numbers.length !== 6 || new Set(draw.numbers).size !== 6 ||
        draw.numbers.some(n => !Number.isInteger(n) || n < 1 || n > 45)) continue;
    if (!rounds.has(draw.round)) rounds.set(draw.round, draw);
  }
  const valid = [...rounds.values()].sort((a, b) => a.round - b.round);
  const sample = valid.length;
  const oddCounts = Array<number>(7).fill(0);
  const sumCounts = Array<number>(8).fill(0);
  let consecutiveCount = 0;
  let totalSum = 0;
  for (const draw of valid) {
    const nums = [...draw.numbers].sort((a,b) => a-b);
    if (nums.some((n,i) => i > 0 && n - nums[i-1] === 1)) consecutiveCount++;
    oddCounts[nums.filter(n => n % 2 === 1).length]++;
    const sum = nums.reduce((a,b) => a+b, 0);
    sumCounts[Math.floor((sum-20)/30)]++;
    totalSum += sum;
  }
  const category = (label: string, observedCount: number, theoreticalCount: number): DistributionCategory => ({
    label,
    observedCount,
    observedPercent: sample ? observedCount * 100 / sample : null,
    theoreticalPercent: theoreticalCount * 100 / TOTAL_COMBINATIONS
  });
  const noConsecutive = choose(40, 6);
  return {
    sample,
    excluded: draws.length - sample,
    first: valid[0] ?? null,
    last: valid.at(-1) ?? null,
    observedMean: sample ? totalSum / sample : null,
    theoreticalMean: 138,
    consecutive: [
      category("포함", consecutiveCount, TOTAL_COMBINATIONS - noConsecutive),
      category("미포함", sample - consecutiveCount, noConsecutive)
    ],
    oddEven: oddCounts.map((count, k) => category(`${k}:${6-k}`, count, choose(23,k)*choose(22,6-k))),
    sums: SUM_BINS.map(({min,max}, i) => category(`${min}–${max}`,sumCounts[i], theoreticalSums.slice(min, max+1).reduce((a,b) => a+b,0)))
  };
}
