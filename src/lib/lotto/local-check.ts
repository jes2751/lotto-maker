import type { Draw } from "@/types/lotto";

export type CheckDraw = Pick<Draw, "round" | "drawDate" | "numbers" | "bonus">;
export type PrizeRank = 1 | 2 | 3 | 4 | 5 | null;
export interface HistoryMatch {
  round: number;
  drawDate: string;
  rank: NonNullable<PrizeRank>;
  matchedNumbers: number[];
  winningNumbers: number[];
  bonusMatched: boolean;
  bonusNumber: number;
}

export function isValidCheckNumbers(numbers: unknown): numbers is number[] {
  return Array.isArray(numbers) && numbers.length === 6 &&
    numbers.every(n => Number.isInteger(n) && n >= 1 && n <= 45) &&
    new Set(numbers).size === 6;
}
export function compareDraw(numbers: number[], draw: CheckDraw) {
  if (!isValidCheckNumbers(numbers)) throw new Error("1부터 45 사이의 서로 다른 정수 6개를 입력해야 합니다.");
  const userSet = new Set(numbers);
  const matchedNumbers = draw.numbers.filter(n => userSet.has(n));
  const bonusMatched = userSet.has(draw.bonus);
  const count = matchedNumbers.length;
  const rank: PrizeRank = count === 6 ? 1 : count === 5 ? (bonusMatched ? 2 : 3) : count === 4 ? 4 : count === 3 ? 5 : null;
  return { rank, matchedNumbers, bonusMatched };
}
export function compareHistory(numbers: number[], draws: CheckDraw[]): HistoryMatch[] {
  if (!isValidCheckNumbers(numbers)) throw new Error("1부터 45 사이의 서로 다른 정수 6개를 입력해야 합니다.");
  const matches: HistoryMatch[] = [];
  for (const draw of draws) {
    const result = compareDraw(numbers, draw);
    if (result.rank !== null) {
      matches.push({ round: draw.round, drawDate: draw.drawDate, ...result, rank: result.rank,
        winningNumbers: [...draw.numbers], bonusNumber: draw.bonus });
    }
  }
  return matches.sort((a,b) => b.round - a.round);
}
