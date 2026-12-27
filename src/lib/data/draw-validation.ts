import type { Draw } from "@/types/lotto";

export interface NewOfficialLottoDrawResponse {
  resultCode: string | null;
  resultMessage: string | null;
  data?: {
    list?: Array<{
      ltEpsd?: number;
      ltRflYmd?: string;
      tm1WnNo?: number;
      tm2WnNo?: number;
      tm3WnNo?: number;
      tm4WnNo?: number;
      tm5WnNo?: number;
      tm6WnNo?: number;
      bnsWnNo?: number;
      wholEpsdSumNtslAmt?: number;
      rnk1WnAmt?: number;
      rnk1WnNope?: number;
    }>;
  };
}

function ensureInteger(value: unknown, fieldName: string): number {
  if (!Number.isInteger(value)) {
    throw new Error(`${fieldName} must be an integer.`);
  }

  return value as number;
}

function validateNumberRange(value: number, fieldName: string) {
  if (!Number.isInteger(value) || value < 1 || value > 45) {
    throw new Error(`${fieldName} must be between 1 and 45.`);
  }
}

export function validateDraw(draw: Draw): Draw {
  if (!Number.isInteger(draw.round) || draw.round < 1) {
    throw new Error("round must be a positive integer.");
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(draw.drawDate)) {
    throw new Error("drawDate must use YYYY-MM-DD.");
  }
  const date = new Date(`${draw.drawDate}T00:00:00Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== draw.drawDate) {
    throw new Error("drawDate must be a valid calendar date.");
  }

  if (draw.numbers.length !== 6) {
    throw new Error("numbers must contain exactly six values.");
  }

  draw.numbers.forEach((number, index) => validateNumberRange(number, `numbers[${index}]`));
  validateNumberRange(draw.bonus, "bonus");

  const sortedNumbers = [...draw.numbers].sort((left, right) => left - right);
  if (sortedNumbers.some((number, index) => number !== draw.numbers[index])) {
    throw new Error("numbers must be sorted in ascending order.");
  }

  if (new Set(draw.numbers).size !== draw.numbers.length) {
    throw new Error("numbers must not contain duplicates.");
  }

  if (draw.numbers.includes(draw.bonus)) {
    throw new Error("bonus must not duplicate a main number.");
  }

  return draw;
}

export function normalizeOfficialDraw(payload: NewOfficialLottoDrawResponse): Draw {
  const list = payload.data?.list;
  if (!list || list.length === 0) {
    throw new Error("Official payload does not contain a successful draw.");
  }

  const rawDraw = list[0];
  const round = ensureInteger(rawDraw.ltEpsd, "ltEpsd");
  const numbers = [
    ensureInteger(rawDraw.tm1WnNo, "tm1WnNo"),
    ensureInteger(rawDraw.tm2WnNo, "tm2WnNo"),
    ensureInteger(rawDraw.tm3WnNo, "tm3WnNo"),
    ensureInteger(rawDraw.tm4WnNo, "tm4WnNo"),
    ensureInteger(rawDraw.tm5WnNo, "tm5WnNo"),
    ensureInteger(rawDraw.tm6WnNo, "tm6WnNo")
  ].sort((left, right) => left - right);

  const rawDate = String(rawDraw.ltRflYmd ?? "");
  const formattedDate = rawDate.length === 8
    ? rawDate.replace(/(\d{4})(\d{2})(\d{2})/, "$1-$2-$3")
    : rawDate;

  const draw: Draw = {
    id: round,
    round,
    drawDate: formattedDate,
    numbers,
    bonus: ensureInteger(rawDraw.bnsWnNo, "bnsWnNo"),
    totalPrize: rawDraw.wholEpsdSumNtslAmt ?? null,
    firstPrize: rawDraw.rnk1WnAmt ?? null,
    winnerCount: rawDraw.rnk1WnNope ?? null
  };

  return validateDraw(draw);
}
