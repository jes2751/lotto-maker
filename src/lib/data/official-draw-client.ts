import type { Draw } from "@/types/lotto";
import { normalizeOfficialDraw, type NewOfficialLottoDrawResponse } from "./draw-validation";

const OFFICIAL_LOTTO_BASE_URL = "https://www.dhlottery.co.kr/lt645/selectPstLt645Info.do?srchLtEpsd=";

function looksLikeHtmlResponse(body: string): boolean {
  const trimmed = body.trimStart();
  return trimmed.startsWith("<!DOCTYPE") || trimmed.startsWith("<html") || trimmed.startsWith("<");
}

async function parseOfficialResponse(response: Response): Promise<NewOfficialLottoDrawResponse | null> {
  const contentType = response.headers.get("content-type") ?? "";
  const body = await response.text();

  if (!body.trim()) {
    return null;
  }

  if (contentType.includes("application/json")) {
    return JSON.parse(body) as NewOfficialLottoDrawResponse;
  }

  if (looksLikeHtmlResponse(body)) {
    return null;
  }

  try {
    return JSON.parse(body) as NewOfficialLottoDrawResponse;
  } catch {
    return null;
  }
}

export async function fetchOfficialDraw(round: number): Promise<Draw | null> {
  const url = `${OFFICIAL_LOTTO_BASE_URL}${round}&_=${Date.now()}`;
  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    }
  });

  if (!response.ok) {
    throw new Error(`Official draw request failed with status ${response.status}.`);
  }

  const payload = await parseOfficialResponse(response);

  if (!payload || !payload.data?.list || payload.data.list.length === 0) {
    return null;
  }

  const draw = normalizeOfficialDraw(payload);
  if (draw.round !== round) {
    throw new Error("Official response did not match the requested draw round.");
  }

  return draw;
}

export async function fetchLatestOfficialDrawSince(lastKnownRound: number, maxLookahead = 4): Promise<Draw | null> {
  let latestDraw: Draw | null = null;

  for (let round = lastKnownRound + 1; round <= lastKnownRound + maxLookahead; round += 1) {
    const draw = await fetchOfficialDraw(round);

    if (!draw) {
      break;
    }

    latestDraw = draw;
  }

  return latestDraw;
}

export async function fetchNewOfficialDraws(lastKnownRound: number): Promise<Draw[]> {
  const draws: Draw[] = [];
  let round = lastKnownRound + 1;

  while (true) {
    const draw = await fetchOfficialDraw(round);

    if (!draw) {
      break;
    }

    draws.push(draw);
    round += 1;
    // 과도한 트래픽 차단 방지를 위한 딜레이
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  return draws;
}
