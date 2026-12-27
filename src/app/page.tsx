import type { Metadata } from "next";
import Link from "next/link";

import { HomeDataSources, HomeGuidesAndServices, HomeOfficialHistory } from "@/components/home/information-sections";
import { NumberSet } from "@/components/lotto/number-set";
import { computeDashboardSummary, computeFrequencyStats, drawRepository } from "@/lib/lotto";
import { getGeneratedRoundStats } from "@/lib/firebase/admin";
import { createPageMetadata } from "@/lib/site";

export const metadata: Metadata = {
  ...createPageMetadata({
    locale: "ko",
    path: "/",
    titleKo: "로또 번호 생성기와 당첨번호 통계를 함께 보는 곳",
    titleEn: "Latest result, generator, and core statistics",
    descriptionKo:
      "최신 로또 당첨번호와 공식 추첨 기록, 사이트 생성 통계를 구분해 확인할 수 있습니다.",
    descriptionEn:
      "Check the latest draw, generate a new set, and review the core statistics most visitors need first."
  })
};

export default async function HomePage() {
  const draws = await drawRepository.getAll();
  const latestDraw = draws[0] ?? null;
  const nextRound = latestDraw ? latestDraw.round + 1 : null;
  const summary = computeDashboardSummary(draws, "all");
  const latestOddCount = latestDraw?.numbers.filter((number) => number % 2 !== 0).length ?? 0;
  const allHotNumbers = computeFrequencyStats(draws, "all").slice(0, 5);
  const recentHotNumbers = computeFrequencyStats(draws, "recent_10").slice(0, 5);
  const oddEvenLeader = summary.oddEvenBreakdown[0]?.label ?? "-";
  
  const generatedStats = nextRound ? await getGeneratedRoundStats(nextRound).catch(() => null) : null;
  const mostPicked = generatedStats?.view.currentTopNumbers[0] ?? null;
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-12">
      <section className="panel hero-panel grid min-w-0 gap-6 lg:grid-cols-2">
        <div className="soft-card relative flex min-w-0 flex-col justify-between gap-6">
          <div className="hero-signal-field" aria-hidden="true">
            <span className="hero-signal hero-signal-one" />
            <span className="hero-signal hero-signal-two" />
            <span className="hero-signal hero-signal-three" />
          </div>
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="eyebrow">최신 회차</p>
              <span className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[0.7rem] font-semibold tracking-[0.08em] text-slate-300">
                최신 당첨번호
              </span>
            </div>
            {latestDraw ? (
              <>
                <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h1 className="text-3xl font-semibold text-gradient-silver sm:text-4xl">{latestDraw.round}회 당첨번호</h1>
                    <p className="mt-2 text-base font-medium text-slate-400">{latestDraw.drawDate}</p>
                  </div>
                  <Link href={`/draws/${latestDraw.round}`} className="subtle-link">
                    회차 상세 보기
                  </Link>
                </div>

                <div className="mt-6">
                  <NumberSet
                    numbers={latestDraw.numbers}
                    bonus={latestDraw.bonus}
                    hrefBuilder={(value) => `/stats/numbers/${value}`}
                    compact
                  />
                </div>

                <div className="mt-5 sm:mt-6">
                  <div className="signal-row">
                    <span className="signal-row-dot" />
                    <span>
                      이번 회차 홀수 {latestOddCount}개 · 짝수 {latestDraw.numbers.length - latestOddCount}개
                    </span>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-3 sm:mt-6 sm:grid-cols-2">
                  {[
                    { href: "/check", title: "당첨 확인", body: "보유한 번호와 추첨 결과 비교" },
                    { href: "/draws", title: "회차 조회", body: "역대 추첨 기록 보기" }
                  ].map((item) => (
                    <Link key={item.href} href={item.href} className="signal-link-card">
                      <span className="signal-link-title">{item.title}</span>
                      <span className="signal-link-body">{item.body}</span>
                    </Link>
                  ))}
                </div>
              </>
            ) : (
              <p className="mt-4 body-medium text-slate-300">최신 당첨번호를 확인할 수 없습니다.</p>
            )}
          </div>

        </div>
        <div className="soft-card flex min-w-0 flex-col gap-5">
          <p className="eyebrow">사이트 생성 통계</p>
          <h2 className="section-subtitle text-white">당첨 확률과 생성 기록은 별개입니다</h2>
          <p className="text-sm leading-7 text-slate-300">
            공정한 추첨에서 모든 6개 번호 조합의 1등 확률은 8,145,060분의 1로 동일합니다. 과거 기록이나 사이트 생성 빈도는 다음 추첨의 확률을 높이지 않습니다.
          </p>
          {mostPicked && generatedStats ? (
            <div className="kpi-cell">
              <p className="text-sm text-slate-400">{nextRound}회 대상 생성 기록에서 가장 많이 포함된 번호</p>
              <p className="mt-2 text-2xl font-semibold text-white">{mostPicked.number}번</p>
              <p className="mt-2 text-sm text-slate-300">
                {generatedStats.view.currentTotalGenerated}세트 중 {mostPicked.count}세트 ({mostPicked.percentage}%)
              </p>
              <p className="mt-2 text-xs text-slate-400">사이트에서 집계한 생성 세트 기준이며 고유 이용자 수나 실제 구매 내역은 아닙니다.</p>
              {generatedStats.computedAt ? (
                <p className="mt-1 text-xs text-slate-400">집계 시각: {new Date(generatedStats.computedAt).toLocaleString("ko-KR", { timeZone: "Asia/Seoul" })} (한국시간)</p>
              ) : null}
            </div>
          ) : (
            <p className="text-sm text-slate-400">현재 표시할 생성 통계가 없습니다.</p>
          )}
          <Link href="/generated-stats" className="secondary-button">생성 기록 상세 보기</Link>
        </div>
      </section>

      <HomeDataSources />
      <HomeOfficialHistory
        summary={summary}
        oddEvenLeader={oddEvenLeader}
        allHotNumbers={allHotNumbers}
        recentHotNumbers={recentHotNumbers}
      />
      <HomeGuidesAndServices />
    </div>
  );
}
