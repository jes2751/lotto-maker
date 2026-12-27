import Link from "next/link";

import { NumberSet } from "@/components/lotto/number-set";
import { getStrategyLabel, type GeneratedStatsSnapshot } from "@/lib/generated-stats/shared";

interface GeneratedStatsDashboardProps {
  snapshot: GeneratedStatsSnapshot;
}

function formatGeneratedAt(value: string) {
  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return parsed.toLocaleString("ko-KR", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Seoul"
  });
}

function formatSnapshotTime(value: string | null) {
  if (!value) {
    return "-";
  }

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return parsed.toLocaleString("ko-KR", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Seoul"
  });
}

function getSourceLabel(source: GeneratedStatsSnapshot["source"]) {
  switch (source) {
    case "aggregate":
      return "저장된 집계";
    case "recomputed":
      return "서버 재계산";
    default:
      return "데이터 없음";
  }
}

function getSourceTone(source: GeneratedStatsSnapshot["source"]) {
  switch (source) {
    case "aggregate":
      return "border-teal/30 bg-teal/10 text-teal-200";
    case "recomputed":
      return "border-amber-400/30 bg-amber-400/10 text-amber-100";
    default:
      return "border-white/10 bg-white/5 text-slate-200";
  }
}

export function GeneratedStatsDashboard({ snapshot }: GeneratedStatsDashboardProps) {
  const view = snapshot.view;
  const sourceLabel = getSourceLabel(snapshot.source);

  return (
    <div className="grid gap-6">
      <section className="panel">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow">집계 기준</p>
            <h2 className="section-subtitle mt-3 text-white">현재 회차 대상 사이트 생성 기록의 집계 기준</h2>
          </div>
          <span className={`rounded-full border px-4 py-2 text-sm font-medium ${getSourceTone(snapshot.source)}`}>
            {sourceLabel}
          </span>
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-3">
          <div className="kpi-cell">
            <p className="text-sm text-slate-400">기준 회차</p>
            <p className="mt-2 text-2xl font-semibold text-white">
              {view.currentTargetRound ? `${view.currentTargetRound}회` : "-"}
            </p>
          </div>
          <div className="kpi-cell">
            <p className="text-sm text-slate-400">생성 세트 수</p>
            <p className="mt-2 text-2xl font-semibold text-white">{view.currentTotalGenerated}</p>
          </div>
          <div className="kpi-cell">
            <p className="text-sm text-slate-400">마지막 계산 (한국시간)</p>
            <p className="mt-2 text-2xl font-semibold text-white">{formatSnapshotTime(snapshot.computedAt)}</p>
          </div>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-3">
          <div className="signal-row">
            <span className="signal-row-dot" />
            <span>집계 출처: {sourceLabel}</span>
          </div>
          <div className="signal-row">
            <span className="signal-row-dot" />
            <span>계산에 사용한 기록 수: {snapshot.sourceRecordCount}개</span>
          </div>
          <div className="signal-row">
            <span className="signal-row-dot" />
            <span>생성 기록은 구매 기록이나 고유 이용자 수가 아닙니다.</span>
          </div>
        </div>
      </section>

      <section className="grid items-start gap-6">
        <div className="panel self-start">
          <p className="eyebrow">생성 방식별 과거 관측</p>
          <h2 className="section-subtitle mt-3 text-white">직전 평가 회차에서 전략별 결과를 비교합니다</h2>
          <p className="body-small mt-3 text-slate-300">
            지난 회차 대상 생성 세트에서 추첨 결과와 일치한 번호를 방식별로 정리합니다. 표본별 관측값은 향후 당첨 확률을 의미하지 않습니다.
          </p>

          {view.strategyBoard.length > 0 ? (
            <div className="mt-6 grid gap-4">
              {view.strategyBoard.map((item) => (
                <article key={item.strategy} className="interactive-card">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-lg font-semibold text-white">{getStrategyLabel(item.strategy).replace("추천", "방식")}</p>
                      <p className="mt-2 text-sm text-slate-400">
                        생성 {item.totalGenerated}세트, 평균 적중 {item.averageMatch.toFixed(2)}개
                      </p>
                    </div>
                    <span className="rounded-full border border-white/10 px-3 py-1.5 text-sm text-teal">
                      최고 {item.bestMatch}개 적중
                    </span>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center justify-between gap-3 text-xs uppercase tracking-[0.16em] text-slate-500">
                      <span>3개 이상 적중 비율</span>
                      <span>{item.totalGenerated > 0 ? Math.round((item.threePlusHits / item.totalGenerated) * 100) : 0}%</span>
                    </div>
                    <div className="progress-track mt-2">
                      <div
                        className="progress-fill-teal"
                        style={{
                          width: `${Math.max(
                            item.totalGenerated > 0 ? Math.round((item.threePlusHits / item.totalGenerated) * 100) : 0,
                            item.threePlusHits > 0 ? 6 : 0
                          )}%`
                        }}
                      />
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-3">
                    <div className="kpi-cell">
                      <p className="text-sm text-slate-400">3개 이상</p>
                      <p className="mt-2 text-2xl font-semibold text-white">{item.threePlusHits}</p>
                    </div>
                    <div className="kpi-cell">
                      <p className="text-sm text-slate-400">4개 이상</p>
                      <p className="mt-2 text-2xl font-semibold text-white">{item.fourPlusHits}</p>
                    </div>
                    <div className="kpi-cell">
                      <p className="text-sm text-slate-400">보너스 일치</p>
                      <p className="mt-2 text-2xl font-semibold text-white">{item.bonusHits}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-3xl border border-dashed border-white/15 bg-slate-950/40 p-5 text-sm text-slate-400">
              아직 평가 가능한 지난 회차 생성 기록이 없습니다.
            </div>
          )}
        </div>

        <div className="panel">
          <p className="eyebrow text-teal">생성 기록 분포</p>
          <h2 className="section-subtitle mt-3 text-white">현재 회차 대상 세트의 번호별 출현 빈도</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {["번호별 포함 횟수", "생성 방식 비율", "최근 공개 세트"].map((item, index) => (
              <span key={item} className={index > 1 ? "spark-pill hidden md:inline-flex" : "spark-pill"}>
                {item}
              </span>
            ))}
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <div className="soft-card">
              <p className="text-base font-medium text-white">생성 세트에서 많이 포함된 번호</p>
              <p className="mt-2 text-sm leading-7 text-slate-400">
                사이트에 기록된 생성 세트 중 각 번호가 포함된 세트의 횟수와 비율입니다. 당첨 확률이나 당첨금 예측값이 아닙니다.
              </p>
              <div className="mt-4 flex flex-col gap-3">
                {view.currentTopNumbers.length > 0 ? (
                  view.currentTopNumbers.map((item) => (
                    <div key={item.number} className="flex items-center justify-between rounded-xl bg-black/40 px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-sm font-bold text-white">
                          {item.number}
                        </span>
                        <span className="text-sm text-slate-300">{item.count}세트</span>
                      </div>
                      <span className="text-xs text-slate-300">{item.percentage}%</span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-400">표시할 집계가 없습니다.</p>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <div className="soft-card">
                <p className="text-base font-medium text-white">생성 방식 비율</p>
                <div className="mt-4 space-y-4">
                  {view.currentStrategyTotals.length > 0 ? (
                    view.currentStrategyTotals.map((item) => (
                      <div key={item.strategy}>
                        <div className="flex items-center justify-between gap-3 text-sm">
                          <span className="text-slate-200">{getStrategyLabel(item.strategy).replace("추천", "방식")}</span>
                          <span className="text-slate-400">
                            {item.totalGenerated}세트 · {item.sharePercentage}%
                          </span>
                        </div>
                        <div className="progress-track mt-2">
                          <div className="progress-fill-teal" style={{ width: `${item.sharePercentage}%` }} />
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-400">표시할 생성 기록이 없습니다.</p>
                  )}
                </div>
              </div>

            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/stats" className="secondary-button">
              공식 통계 보기
            </Link>
            <Link href="/generate" className="secondary-button">
              생성기 보기
            </Link>
          </div>
        </div>
      </section>

      <section className="grid items-start gap-6">
        <div className="panel self-start">
          <p className="eyebrow">적중 분포</p>
          <h2 className="section-subtitle mt-3 text-white">직전 평가 회차의 적중 분포입니다</h2>
          <p className="mt-3 text-sm leading-7 text-slate-400">
            지난 회차를 대상으로 생성됐던 세트가 몇 개씩 맞았는지 분포로 보여줍니다.
          </p>
          <div className="mt-6 space-y-4">
            {view.matchDistribution.map((item) => (
              <div key={item.label}>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-slate-200">{item.label}</span>
                  <span className="text-slate-400">
                    {item.count}세트 · {item.percentage}%
                  </span>
                </div>
                <div className="progress-track mt-2">
                  <div
                    className="progress-fill-amber"
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">최근 공개 세트</p>
              <h2 className="section-subtitle mt-3 text-white">이번 회차에서 최근 생성된 공개 세트입니다</h2>
            </div>
            <Link href="/generate" className="secondary-button w-full sm:w-auto">
              번호 생성하러 가기
            </Link>
          </div>

          <div className="mt-6 space-y-4">
            {view.recentRecords.map((record) => (
              <article key={record.id} className="interactive-card">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-white">{getStrategyLabel(record.strategy).replace("추천", "방식")}</p>
                    <p className="mt-1 text-xs text-slate-400">
                      {record.targetRound ? `${record.targetRound}회 대상` : "대상 회차 없음"} · {formatGeneratedAt(record.generatedAt)}
                    </p>
                  </div>
                </div>
                <div className="mt-4">
                  <NumberSet
                    numbers={record.numbers}
                    bonus={record.bonus ?? undefined}
                    hrefBuilder={(value) => `/stats/numbers/${value}`}
                  />
                </div>

              </article>
            ))}
            {view.recentRecords.length === 0 ? (
              <div className="rounded-3xl border border-white/10 bg-slate-950/40 p-5 text-sm text-slate-400">
                표시할 공개 생성 기록이 없습니다.
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
}
