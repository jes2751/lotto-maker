"use client";

import Link from "next/link";
import { useCallback, useState } from "react";

import { NumberBall } from "@/components/lotto/number-ball";
import { compareDraw, type CheckDraw, type PrizeRank } from "@/lib/lotto/local-check";

/* ── Prize logic (Korean Lotto 6/45) ──────────────────────── */

interface CheckResult {
  rank: PrizeRank;
  matchedNumbers: number[];
  bonusMatched: boolean;
  label: string;
  color: string;
}

function checkPrize(
  userNumbers: number[],
  draw: CheckDraw
): CheckResult {
  const { matchedNumbers: matched, bonusMatched } = compareDraw(userNumbers, draw);
  const matchCount = matched.length;

  if (matchCount === 6)
    return { rank: 1, matchedNumbers: matched, bonusMatched, label: "1등 기준 일치", color: "from-amber-400 to-yellow-500" };
  if (matchCount === 5 && bonusMatched)
    return { rank: 2, matchedNumbers: matched, bonusMatched, label: "2등 기준 일치", color: "from-sky-400 to-blue-500" };
  if (matchCount === 5)
    return { rank: 3, matchedNumbers: matched, bonusMatched, label: "3등 기준 일치", color: "from-rose-400 to-pink-500" };
  if (matchCount === 4)
    return { rank: 4, matchedNumbers: matched, bonusMatched, label: "4등 기준 일치", color: "from-emerald-400 to-green-500" };
  if (matchCount === 3)
    return { rank: 5, matchedNumbers: matched, bonusMatched, label: "5등 기준 일치", color: "from-violet-400 to-purple-500" };

  return { rank: null, matchedNumbers: matched, bonusMatched, label: "당첨 기준과 불일치", color: "from-slate-500 to-slate-600" };
}

/* ── Component ────────────────────────────────────────────── */

interface CheckerPanelProps {
  latestDraw: CheckDraw;
  draws: CheckDraw[];
}

export function CheckerPanel({ latestDraw, draws }: CheckerPanelProps) {
  const [roundInput, setRoundInput] = useState(String(latestDraw.round));
  const [draw, setDraw] = useState<CheckDraw>(latestDraw);
  const [numberInputs, setNumberInputs] = useState<string[]>(["", "", "", "", "", ""]);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const updateNumber = useCallback((index: number, value: string) => {
    setNumberInputs((prev) => {
      const next = [...prev];
      next[index] = value.replace(/\D/g, "").slice(0, 2);
      return next;
    });
    setResult(null);
    setError(null);
  }, []);

  const handleKeyUp = useCallback((index: number, value: string) => {
    if (value.length === 2 && index < 5) {
      const nextInput = document.getElementById(`check-num-${index + 1}`);
      nextInput?.focus();
    }
  }, []);

  function loadRound(round: number) {
    const nextDraw = draws.find(item => item.round === round);
    setResult(null);
    if (!nextDraw) { setError("보관된 공식 회차 자료에서 해당 회차를 찾을 수 없습니다."); return; }
    setError(null);
    setDraw(nextDraw);
  }

  function handleRoundChange() {
    const round = Number.parseInt(roundInput, 10);
    if (!Number.isInteger(round) || round < 1) {
      setError("유효한 회차 번호를 입력하세요.");
      setResult(null);
      return;
    }
    loadRound(round);
  }

  function handleCheck() {
    setError(null);
    setResult(null);

    const parsed = numberInputs.map((v) => Number.parseInt(v, 10));

    if (parsed.some((n) => Number.isNaN(n) || n < 1 || n > 45)) {
      setError("모든 칸에 1~45 사이의 번호를 입력하세요.");
      return;
    }

    const unique = new Set(parsed);
    if (unique.size !== 6) {
      setError("중복되지 않는 6개의 번호를 입력하세요.");
      return;
    }

    if (Number(roundInput) !== draw.round) {
      setError("먼저 일치하는 회차 자료를 선택하세요.");
      return;
    }
    setResult(checkPrize(parsed, draw));
  }

  function handleClear() {
    setNumberInputs(["", "", "", "", "", ""]);
    setResult(null);
    setError(null);
  }

  const rankDescriptions: Record<number, string> = {
    1: "6개 번호가 일치합니다. 1등 기준 일치",
    2: "5개 + 보너스 번호가 일치합니다! 2등 기준 일치",
    3: "5개 번호가 일치합니다! 3등 기준 일치",
    4: "4개 번호가 일치합니다. 4등",
    5: "3개 번호가 일치합니다. 5등",
  };

  return (
    <div className="flex flex-col gap-3">
      <section className="panel" aria-label="당첨 확인 설정">
        <div className="grid min-w-0 items-start gap-4 md:grid-cols-2">
          <div className="min-w-0">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
              <label className="space-y-2 text-sm text-slate-300">
                <span>회차 번호</span>
                <input
                  value={roundInput}
                  onChange={(e) => {
                    setRoundInput(e.target.value);
                    setResult(null);
                    setError(null);
                  }}
                  onKeyDown={(e) => { if (e.key === "Enter") handleRoundChange(); }}
                  inputMode="numeric"
                  placeholder="예: 1217"
                  className="min-h-[44px] w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-base text-white placeholder:text-slate-500"
                />
              </label>
              <button
                type="button"
                onClick={handleRoundChange}
                className="min-h-[44px] rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-medium text-slate-200 transition hover:border-white/30 disabled:opacity-50"
              >
                회차 불러오기
              </button>
            </div>

            <div className="mt-2 rounded-xl border border-white/10 bg-slate-950/40 p-2">
              {Number(roundInput) !== draw.round && <p className="mb-3 text-sm text-slate-300" role="status">입력한 회차를 불러오기 전이며, 아래는 이전에 선택한 비교 대상입니다.</p>}
              <div className="flex flex-wrap items-center justify-between gap-x-2">
                <p className="text-sm font-semibold text-white">비교 대상 {draw.round}회 ({draw.drawDate})</p>
                <Link
                  href={`/draws/${draw.round}`} prefetch={false}
                  className="inline-flex min-h-[44px] items-center text-sm text-slate-300 underline underline-offset-4"
                >
                  회차 상세 보기
                </Link>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-1">
                {draw.numbers.map((n) => (
                  <NumberBall key={n} value={n} size="responsive" />
                ))}
                <span className="inline-flex shrink-0 items-center gap-1" role="group" aria-label={`보너스 번호 ${draw.bonus}`}>
                  <span aria-hidden="true" className="px-0.5 text-base font-semibold text-slate-400">+</span>
                  <NumberBall value={draw.bonus} bonus size="responsive" />
                </span>
              </div>
            </div>
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-white">
              내 번호 6개 입력
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              1~45 사이의 숫자 6개를 순서와 상관없이 넣으면 됩니다.
            </p>

            <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6 md:grid-cols-3">
              {numberInputs.map((value, index) => (
                <input
                  key={index}
                  id={`check-num-${index}`}
                  aria-label={`내 번호 ${index + 1}`}
                  value={value}
                  onChange={(e) => updateNumber(index, e.target.value)}
                  onKeyUp={(e) => handleKeyUp(index, (e.target as HTMLInputElement).value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && index === 5) handleCheck(); }}
                  inputMode="numeric"
                  maxLength={2}
                  placeholder={String(index + 1)}
                  className="min-h-[44px] w-full min-w-0 rounded-xl border border-white/10 bg-slate-900 text-center text-xl font-bold text-white placeholder:text-slate-600 focus:border-teal-400/50 focus:outline-none focus:ring-1 focus:ring-teal-400/30 transition"
                />
              ))}
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCheck}
                className="cta-button min-h-[44px] flex-1"
              >
                당첨 확인하기
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="min-h-[44px] rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-slate-300 transition hover:border-white/30"
              >
                초기화
              </button>
            </div>

            {error ? (
              <div role="alert" className="mt-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-4 text-sm text-rose-200">
                {error}
              </div>
            ) : null}
          </div>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-slate-300">선택한 회차의 번호와 기기에서 비교합니다. 입력 번호는 서버로 전송하거나 저장하지 않습니다.</p>
      </section>

      {/* ── Result: Single ──────────────────────── */}
      {result ? (
        <section className="panel relative overflow-hidden">
          {result.rank ? (
            <>
              <div className={`absolute -top-20 -right-20 h-80 w-80 rounded-full bg-gradient-to-br ${result.color} opacity-10 blur-[100px]`} />
              <div className={`absolute -bottom-20 -left-20 h-60 w-60 rounded-full bg-gradient-to-br ${result.color} opacity-10 blur-[80px]`} />
            </>
          ) : null}

          <div className="relative z-10">
            <p className="eyebrow">당첨 확인 결과</p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              {result.rank ? (
                <span className={`inline-flex items-center rounded-full bg-gradient-to-r ${result.color} px-6 py-2 text-lg font-bold text-white shadow-lg`}>
                  {result.label}
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-6 py-2 text-lg font-semibold text-slate-300">
                  {result.label}
                </span>
              )}
              <span className="text-sm text-slate-400">
                {draw.round}회 기준
              </span>
            </div>

            <p className="mt-4 text-base leading-relaxed text-slate-300">
              {result.rank
                ? rankDescriptions[result.rank]
                : `${result.matchedNumbers.length}개 번호가 일치합니다. 당첨 기준에는 해당하지 않습니다.`}
            </p>

            <div className="mt-8 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-5">
                <p className="text-xs uppercase tracking-[0.22em] text-slate-500">내 번호</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  {numberInputs
                    .map((v) => Number.parseInt(v, 10))
                    .filter((n) => !Number.isNaN(n))
                    .sort((a, b) => a - b)
                    .map((n) => {
                      const isMatch = result.matchedNumbers.includes(n);
                      const isBonusMatch = n === draw.bonus && result.bonusMatched;
                      return (
                         <div key={n} className="relative">
                           <NumberBall value={n} bonus={isBonusMatch} />
                           {isMatch ? (
                             <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-teal-500 text-[10px] font-bold text-white shadow">✓</span>
                           ) : null}
                         </div>
                      );
                    })}
                </div>
                <p className="mt-3 text-sm text-slate-400">
                  {result.matchedNumbers.length}개 일치
                  {result.bonusMatched ? " + 보너스 일치" : ""}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-5">
                <p className="text-xs uppercase tracking-[0.22em] text-slate-500">{draw.round}회 당첨번호</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  {draw.numbers.map((n) => {
                    const isMatch = result.matchedNumbers.includes(n);
                    return (
                      <div key={n} className="relative">
                        <NumberBall value={n} />
                        {isMatch ? <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-teal-500 text-[10px] font-bold text-white shadow">✓</span> : null}
                      </div>
                    );
                  })}
                  <span className="inline-flex shrink-0 items-center gap-1">
                    <span aria-hidden="true" className="px-0.5 text-base font-semibold text-slate-400">+</span>
                    <span className="relative" role="group" aria-label={`보너스 번호 ${draw.bonus}`}>
                      <NumberBall value={draw.bonus} bonus />
                      {result.bonusMatched ? <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-teal-500 text-[10px] font-bold text-white shadow">✓</span> : null}
                    </span>
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8 rounded-2xl border border-white/10 bg-slate-950/40 p-5">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-500">당첨 등수 안내</p>
              <div className="mt-4 grid gap-2">
                {[
                  { rank: 1, condition: "6개 번호 일치", prize: "1등" },
                  { rank: 2, condition: "5개 + 보너스 번호 일치", prize: "2등" },
                  { rank: 3, condition: "5개 번호 일치", prize: "3등" },
                  { rank: 4, condition: "4개 번호 일치", prize: "4등" },
                  { rank: 5, condition: "3개 번호 일치", prize: "5등" },
                ].map((item) => (
                  <div
                    key={item.rank}
                    className={[
                      "flex items-center justify-between rounded-xl px-4 py-3 text-sm",
                      result.rank === item.rank
                        ? "border border-teal-500/30 bg-teal-500/10 text-white font-semibold"
                        : "border border-transparent text-slate-400"
                    ].join(" ")}
                  >
                    <span>{item.prize}</span>
                    <span>{item.condition}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" onClick={handleClear} className="cta-button">
                다른 번호 확인하기
              </button>
              <Link href={`/draws/${draw.round}`} prefetch={false} className="rounded-full border border-white/10 px-5 py-3 text-sm text-slate-200 transition hover:border-white/30">
                {draw.round}회 상세 보기
              </Link>
            </div>
          </div>
        </section>
      ) : null}

    </div>
  );
}
