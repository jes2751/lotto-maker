import { choose, TOTAL_COMBINATIONS } from "./research-distributions";

export const SYNTHETIC_SAMPLE_SIZE = 100_000;
export const MATCH_COUNTS = Array.from({ length: 7 }, (_, k) => choose(6, k) * choose(39, 6-k));
export const MATCH_PROBABILITIES = MATCH_COUNTS.map(count => count / TOTAL_COMBINATIONS);

type Random = () => number;

// Deterministic, separately seeded streams for repeatable educational simulations.
// Not cryptographically random and not a utility for producing playable selections.
function createRandom(seed: number): Random {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// Only internal ephemeral samples; exported results contain counts, never selections.
function uniformSample(random: Random): number[] {
  const pool = Array.from({length:45}, (_,i)=>i+1);
  for(let i=0;i<6;i++) {
    const j=i+Math.floor(random()*(45-i));
    [pool[i],pool[j]]=[pool[j],pool[i]];
  }
  return pool.slice(0,6);
}

function overlap(a:number[],b:number[]):number {
  const set=new Set(b);
  return a.reduce((n,value)=>n+Number(set.has(value)),0);
}

export function runSyntheticResearch(sample = SYNTHETIC_SAMPLE_SIZE) {
  if (!Number.isSafeInteger(sample) || sample <= 0 || sample > SYNTHETIC_SAMPLE_SIZE) throw new RangeError("Invalid simulation sample");
  const selections = createRandom(0x176B1234);
  const referencesA = createRandom(0xA57F2468);
  const referencesB = createRandom(0x489C1357);
  // Fixed artificial six-element set (not displayed) illustrates invariance under
  // relabeling. It is not chosen using history or matched to a reference result.
  const fixed = [1,2,3,4,5,6];
  const uniformMatches=Array<number>(7).fill(0);
  const fixedMatches=Array<number>(7).fill(0);
  let oddTotal=0, sumTotal=0, consecutive=0;
  for(let i=0;i<sample;i++) {
    const selected=uniformSample(selections);
    const sorted=[...selected].sort((a,b)=>a-b);
    uniformMatches[overlap(selected,uniformSample(referencesA))]++;
    fixedMatches[overlap(fixed,uniformSample(referencesB))]++;
    oddTotal+=selected.filter(n=>n%2===1).length;
    sumTotal+=selected.reduce((a,b)=>a+b,0);
    if(sorted.some((n,i)=>i>0&&n-sorted[i-1]===1)) consecutive++;
  }
  return {
    sample,
    uniformMatches,
    fixedMatches,
    uniformFeatures: { meanOdd:oddTotal/sample,meanSum:sumTotal/sample,consecutivePercent:consecutive*100/sample },
    theoreticalMatchProbabilities: [...MATCH_PROBABILITIES]
  };
}
