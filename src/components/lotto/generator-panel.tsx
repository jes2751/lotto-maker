"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { ShareCard } from "@/components/lotto/share-card";

import { NumberSet } from "@/components/lotto/number-set";
import { StaticGenerationService } from "@/lib/lotto/generation";
import type {
  GeneratedSet,
  GenerationFilters,
  GenerationStrategy,
  OddEvenFilter
} from "@/types/lotto";

const STORAGE_KEY = "lotto-lab-saved-sets";

const strategies = [
  { value: "random", label: "랜덤 방식", description: "무작위 추출" },
  { value: "filter", label: "필터 방식", description: "조건 직접 설정" }
] as const;

const oddEvenOptions: Array<{ value: OddEvenFilter; label: string }> = [
  { value: "any", label: "조건 없음" },
  { value: "balanced", label: "균형형 3:3" },
  { value: "odd-heavy", label: "홀수 비중 높게" },
  { value: "even-heavy", label: "짝수 비중 높게" }
];

const localGenerationService = new StaticGenerationService([]);

interface GeneratorPanelProps {
  targetRound?: number | null;
}

function parseNumberInput(value: string) {
  return [
    ...new Set(
      value
        .split(/[,\s]+/)
        .map((item) => Number(item.trim()))
        .filter((item) => Number.isInteger(item) && item >= 1 && item <= 45)
    )
  ].sort((left, right) => left - right);
}

function formatCopyText(set: GeneratedSet) {
  return `${set.strategy}: ${set.numbers.join(", ")} + ${set.bonus}`;
}

function loadSavedSets(): GeneratedSet[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw) as GeneratedSet[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistSavedSets(nextSavedSets: GeneratedSet[]) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSavedSets));
}

export function GeneratorPanel({ targetRound = null }: GeneratorPanelProps) {
  const [strategy, setStrategy] = useState<GenerationStrategy>("random");
  const [count, setCount] = useState(5);
  const [fixedNumbersInput, setFixedNumbersInput] = useState("");
  const [excludedNumbersInput, setExcludedNumbersInput] = useState("");
  const [oddEven, setOddEven] = useState<OddEvenFilter>("any");
  const [sumMin, setSumMin] = useState("");
  const [sumMax, setSumMax] = useState("");
  const [allowConsecutive, setAllowConsecutive] = useState(true);
  const [sets, setSets] = useState<GeneratedSet[]>([]);
  const [savedSets, setSavedSets] = useState<GeneratedSet[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  const fixedNumbers = useMemo(() => parseNumberInput(fixedNumbersInput), [fixedNumbersInput]);
  const excludedNumbers = useMemo(() => parseNumberInput(excludedNumbersInput), [excludedNumbersInput]);

  const filters = useMemo<GenerationFilters>(
    () => ({
      fixedNumbers,
      excludedNumbers,
      oddEven,
      sumMin: sumMin ? Number(sumMin) : null,
      sumMax: sumMax ? Number(sumMax) : null,
      allowConsecutive
    }),
    [allowConsecutive, excludedNumbers, fixedNumbers, oddEven, sumMax, sumMin]
  );

  const filterSummary = useMemo(() => {
    const parts: string[] = [];

    if (fixedNumbers.length > 0) {
      parts.push(`고정수 ${fixedNumbers.join(", ")}`);
    }

    if (excludedNumbers.length > 0) {
      parts.push(`제외수 ${excludedNumbers.join(", ")}`);
    }

    if (oddEven !== "any") {
      const label = oddEvenOptions.find((item) => item.value === oddEven)?.label ?? oddEven;
      parts.push(label);
    }

    if (sumMin || sumMax) {
      parts.push(`합계 ${sumMin || "-"} ~ ${sumMax || "-"}`);
    }

    if (!allowConsecutive) {
      parts.push("연속번호 제외");
    }

    return parts.length > 0 ? parts.join(" / ") : "조건 없음";
  }, [allowConsecutive, excludedNumbers, fixedNumbers, oddEven, sumMax, sumMin]);

  async function generate() {
    setLoading(true);
    setError(null);
    try {
      if (strategy !== "random" && strategy !== "filter") throw new Error("이 방식은 현재 제공하지 않습니다.");
      if (!Number.isInteger(count) || count < 1 || count > 5) throw new Error("세트 수는 1~5개입니다.");
      if (fixedNumbers.length > 5 || excludedNumbers.length > 35 || fixedNumbers.some(n => excludedNumbers.includes(n))) throw new Error("고정수와 제외수 조건을 확인해 주세요.");
      if (filters.sumMin !== null && filters.sumMax !== null && Number(filters.sumMin) > Number(filters.sumMax)) throw new Error("합계 조건을 확인해 주세요.");
      const nextSets = (await localGenerationService.generate({ strategy, count, filters })).map(set =>
        strategy === "filter" ? { ...set, reason: "입력한 필터 조건으로 만든 참고용 조합입니다. 과거 기록은 사용하지 않습니다." } : set
      );
      setSets(nextSets);
      setCopiedId(null);
      setSavedId(null);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "번호 생성에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  }

  async function copySet(set: GeneratedSet) {
    const text = formatCopyText(set);

    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }

      setCopiedId(set.id);
      setTimeout(() => setCopiedId((current) => (current === set.id ? null : current)), 1500);
    } catch {
      setError("번호를 복사하지 못했습니다.");
    }
  }

  function saveSet(set: GeneratedSet) {
    const nextSavedSets = [set, ...savedSets.filter((item) => item.id !== set.id)].slice(0, 8);
    setSavedSets(nextSavedSets);
    persistSavedSets(nextSavedSets);
    setSavedId(set.id);
    setTimeout(() => setSavedId((current) => (current === set.id ? null : current)), 1500);
  }

  function removeSavedSet(id: string) {
    const nextSavedSets = savedSets.filter((item) => item.id !== id);
    setSavedSets(nextSavedSets);
    persistSavedSets(nextSavedSets);
  }

  useEffect(() => {
    setSavedSets(loadSavedSets());
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-4 sm:p-6" aria-label="번호 생성 설정">
        <div className="space-y-4">
          <fieldset>
            <legend className="mb-2 text-base font-semibold text-white">생성 방식 선택</legend>
            <div className="grid grid-cols-2 gap-2">
              {strategies.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setStrategy(item.value)}
                  aria-pressed={strategy === item.value}
                  className={["min-h-[56px] min-w-0 rounded-xl border px-3 py-2 text-left transition", strategy === item.value ? "border-teal bg-teal/10 text-white" : "border-white/10 bg-white/5 text-slate-300 hover:border-white/30"].join(" ")}
                >
                  <span className="block text-sm font-semibold">{item.label}{strategy === item.value ? " ✓" : ""}</span>
                  <span className="mt-1 block text-xs text-slate-300">{item.description}</span>
                </button>
              ))}
            </div>
          </fieldset>
          {strategy === "filter" ? (
            <div className="space-y-3">
              <div className="rounded-xl border border-white/10 px-3 py-2">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="eyebrow text-[0.72rem]">현재 필터 요약</p>
                  <p className="text-xs text-slate-500">
                    고정수 {fixedNumbers.length}개 / 제외수 {excludedNumbers.length}개
                  </p>
                </div>
                <p className="mt-3 text-sm leading-7 text-slate-300">{filterSummary}</p>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <label className="min-w-0 space-y-2 text-sm text-slate-300">
                  <span>고정수 입력</span>
                  <input
                    value={fixedNumbersInput}
                    onChange={(event) => setFixedNumbersInput(event.target.value)}
                    placeholder="예: 3, 11, 27"
                    className="min-h-[44px] w-full min-w-0 rounded-xl border border-white/10 bg-slate-900 px-3 py-3 text-base text-white placeholder:text-slate-500"
                  />
                  <p className="text-xs text-slate-500">숫자는 최대 5개까지 넣을 수 있습니다.</p>
                </label>

                <label className="min-w-0 space-y-2 text-sm text-slate-300">
                  <span>제외수 입력</span>
                  <input
                    value={excludedNumbersInput}
                    onChange={(event) => setExcludedNumbersInput(event.target.value)}
                    placeholder="예: 1, 2, 45"
                    className="min-h-[44px] w-full min-w-0 rounded-xl border border-white/10 bg-slate-900 px-3 py-3 text-base text-white placeholder:text-slate-500"
                  />
                  <p className="text-xs text-slate-500">제외수는 최대 35개까지 넣을 수 있습니다.</p>
                </label>

                <label className="min-w-0 space-y-2 text-sm text-slate-300">
                  <span>홀짝 조건</span>
                  <select
                    value={oddEven}
                    onChange={(event) => setOddEven(event.target.value as OddEvenFilter)}
                    className="min-h-[44px] w-full min-w-0 rounded-xl border border-white/10 bg-slate-900 px-3 py-3 text-base text-white"
                  >
                    {oddEvenOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <label className="min-w-0 space-y-2 text-sm text-slate-300">
                    <span>합계 최소값</span>
                    <input
                      value={sumMin}
                      onChange={(event) => setSumMin(event.target.value)}
                      inputMode="numeric"
                      placeholder="예: 90"
                      className="min-h-[44px] w-full min-w-0 rounded-xl border border-white/10 bg-slate-900 px-3 py-3 text-base text-white placeholder:text-slate-500"
                    />
                  </label>
                  <label className="min-w-0 space-y-2 text-sm text-slate-300">
                    <span>합계 최대값</span>
                    <input
                      value={sumMax}
                      onChange={(event) => setSumMax(event.target.value)}
                      inputMode="numeric"
                      placeholder="예: 170"
                      className="min-h-[44px] w-full min-w-0 rounded-xl border border-white/10 bg-slate-900 px-3 py-3 text-base text-white placeholder:text-slate-500"
                    />
                  </label>
                </div>
              </div>

              <label className="flex min-h-[44px] items-center gap-3 text-sm text-slate-300">
                <input
                  type="checkbox"
                  checked={allowConsecutive}
                  onChange={(event) => setAllowConsecutive(event.target.checked)}
                  className="h-4 w-4 accent-accent"
                />
                연속번호 허용
              </label>
            </div>
          ) : null}

          <label className="flex min-h-[44px] items-center justify-between gap-3 text-sm text-slate-300">
            <span><span className="block font-semibold">생성할 세트 수</span><span className="block text-xs text-slate-400">보너스 번호 포함</span></span>
            <select
              value={count}
              onChange={(event) => setCount(Number(event.target.value))}
              className="min-h-[44px] rounded-xl border border-white/10 bg-slate-900 px-4 py-2 text-base font-semibold text-white"
            >
              {[1, 2, 3, 4, 5].map((option) => <option key={option} value={option}>{option}세트</option>)}
            </select>
          </label>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => void generate()}
              className="cta-button min-h-[52px] w-full text-base"
              disabled={loading}
            >
              {loading ? "번호 생성 중..." : "번호 생성하기"}
            </button>
            <p className="text-xs leading-relaxed text-slate-400">생성 결과는 서버에 저장되지 않습니다.</p>
          </div>
          <details className="text-sm text-slate-400"><summary className="flex min-h-[44px] cursor-pointer items-center">혼합·빈도 방식 검토 중</summary><p className="pb-2">기초 자료 검증이 완료될 때까지 이 방식은 제공하지 않습니다.</p></details>
          {error ? <div role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-3 text-sm text-rose-200">{error}</div> : null}
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.35fr_0.65fr]">
        <section className="panel">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-white">생성된 번호</h2>
            </div>
            <span className="rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-[0.22em] text-slate-400">
              {sets.length}세트
            </span>
          </div>


          <div className="mt-3 grid gap-3 lg:grid-cols-2">
            {sets.map((set) => (
              <article key={set.id} className="min-w-0 rounded-2xl border border-white/10 bg-slate-900/70 p-3 sm:p-5">
                <ShareCard id={`share-card-${set.id}`} set={set} targetRound={targetRound} />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-[0.22em] text-teal">
                    {set.strategy}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-500">{new Date(set.generatedAt).toLocaleString("ko-KR")}</span>
                  </div>
                </div>
                <div className="mt-4">
                  <NumberSet numbers={set.numbers} bonus={set.bonus} />
                </div>
                <p className="mt-4 text-sm leading-7 text-slate-400">이 조합의 당첨 확률은 다른 조합과 동일합니다.</p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Link
                    href="/stats" prefetch={false}
                    className="inline-flex min-h-[44px] items-center rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
                  >
                    공식 통계 보기
                  </Link>
                  <button
                    type="button"
                    onClick={() => saveSet(set)}
                    className="inline-flex min-h-[44px] items-center rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
                  >
                    {savedId === set.id ? "✓ 저장 완료" : "저장"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void copySet(set)}
                    className="inline-flex min-h-[44px] items-center rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
                  >
                    {copiedId === set.id ? "✓ 복사 완료" : "복사"}
                  </button>
                </div>
              </article>
            ))}
          </div>

          {!error && sets.length === 0 ? (
            <p className="mt-2 text-sm text-slate-400">생성된 번호가 이곳에 표시됩니다.</p>
          ) : null}
        </section>

        <details className="panel">
          <summary className="min-h-[44px] cursor-pointer text-lg font-semibold text-white">이 기기에 저장한 번호 ({savedSets.length})</summary>
          <p className="mt-2 text-sm text-slate-400">저장 버튼으로 이 기기에 최대 8세트를 보관할 수 있습니다.</p>

          <div className="mt-3 space-y-3">
            {savedSets.map((set) => (
              <article key={set.id} className="rounded-3xl border border-white/10 bg-slate-900/70 p-5">
                <ShareCard id={`share-card-${set.id}`} set={set} targetRound={targetRound} />
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-[0.22em] text-teal">
                    {set.strategy}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => removeSavedSet(set.id)}
                      className="min-h-[44px] rounded-full border border-white/10 px-3 py-1 text-xs text-slate-200 transition hover:border-white/30"
                    >
                      삭제
                    </button>
                  </div>
                </div>
                <div className="mt-4">
                  <NumberSet numbers={set.numbers} bonus={set.bonus} />
                </div>
                <p className="mt-4 text-xs text-slate-500">{new Date(set.generatedAt).toLocaleString("ko-KR")}</p>
              </article>
            ))}

            {savedSets.length === 0 ? <p className="text-sm text-slate-400">저장된 번호가 없습니다.</p> : null}
          </div>
        </details>
      </section>
    </div>
  );
}
