import type { Metadata } from "next";
import Link from "next/link";

import { BrandMark } from "@/components/brand/brand-mark";
import { HomeDataSources, HomeGuidesAndServices } from "@/components/home/information-sections";
import { ResearchCharts } from "@/components/home/research-charts";
import { computeResearchDistributions } from "@/lib/lotto/research-distributions";
import { NumberBall } from "@/components/lotto/number-ball";
import { drawRepository } from "@/lib/lotto";
import { getGeneratedRoundStats } from "@/lib/firebase/admin";
import { createPageMetadata, siteConfig } from "@/lib/site";

export const metadata: Metadata = createPageMetadata({
  locale: "ko",
  path: "/",
  titleKo: "공식 추첨 기록 및 로또 통계",
  titleEn: "Lottery Data Lab — draw records and statistics",
  descriptionKo: siteConfig.descriptionKo,
  descriptionEn: siteConfig.descriptionEn
});

export default async function HomePage() {
  const draws = await drawRepository.getAll();
  const latestDraw = draws[0] ?? null;
  const nextRound = latestDraw ? latestDraw.round + 1 : null;
  const latestOddCount = latestDraw?.numbers.filter((number) => number % 2 !== 0).length ?? 0;
  const distributions = computeResearchDistributions(draws);

  const generatedStats = nextRound ? await getGeneratedRoundStats(nextRound).catch(() => null) : null;

  return (
    <div className="research-home mx-auto flex max-w-6xl flex-col gap-5 px-4 py-6 sm:gap-8 sm:px-6 sm:py-10">
      <section className="research-intro research-brand-hero">
        <div className="research-brand-hero-heading">
          <div className="research-brand-hero-copy">
            <p className="research-kicker">DATA &amp; STATISTICS</p>
            <h1>로또 데이터 연구소</h1>
            <p className="research-brand-hero-description">공식 추첨 기록과 확률을 데이터로 이해하는 공간입니다.</p>
          </div>
          <BrandMark className="research-brand-hero-mark" />
        </div>
        <aside className="research-note mt-3" aria-label="통계 해석 원칙">
          <p className="font-semibold text-white">통계는 예측이 아닙니다.</p>
          <p className="mt-1">공정한 추첨에서 모든 6개 번호 조합의 1등 확률은 8,145,060분의 1로 동일합니다. 과거 기록이나 사이트 생성 빈도는 다음 추첨의 확률을 높이지 않습니다.</p>
        </aside>
      </section>

      <section className="research-panel">
        <div className="research-heading">
          <div>
            <p className="research-kicker">01 · 공식 추첨 기록</p>
            <h2>최신 회차</h2>
          </div>
          <Link href="/draws" className="research-text-link">전체 회차 →</Link>
        </div>
        {latestDraw ? (
          <>
            <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="text-xl font-semibold text-white">{latestDraw.round}회 당첨번호</h3>
              <time dateTime={latestDraw.drawDate} className="text-sm text-slate-400 tabular-nums">{latestDraw.drawDate}</time>
            </div>
            <div className="research-ball-groups mt-4">
              <div className="min-w-0">
                <p className="research-caption mb-2">추첨 번호 6개</p>
                <div className="research-ball-grid" role="list" aria-label="추첨 번호 6개">
                  {latestDraw.numbers.map((number) => (
                    <div key={number} role="listitem">
                      <Link href={`/stats/numbers/${number}`} aria-label={`${number}번 번호 통계 보기`} className="research-ball-link">
                        <NumberBall value={number} size="compact" />
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
              <div className="research-bonus">
                <span className="research-caption">보너스 번호</span>
                <Link href={`/stats/numbers/${latestDraw.bonus}`} aria-label={`보너스 번호 ${latestDraw.bonus} 통계 보기`} className="research-ball-link">
                  <NumberBall value={latestDraw.bonus} size="compact" bonus />
                </Link>
              </div>
            </div>
            <p className="research-caption mt-3">이번 회차 홀수 {latestOddCount}개 · 짝수 {latestDraw.numbers.length - latestOddCount}개</p>
            <div className="research-actions mt-4">
              <Link href={`/draws/${latestDraw.round}`}>회차 상세 보기</Link>
              <Link href="/check">당첨 확인</Link>
            </div>
          </>
        ) : (
          <p className="mt-3 text-slate-300">최신 당첨번호를 확인할 수 없습니다.</p>
        )}
      </section>

      <ResearchCharts data={distributions} />
      <section className="research-panel">
        <p className="research-kicker">확률 교육 실험</p>
        <h2 className="text-xl font-semibold text-white">표본 비교 연구</h2>
        <p className="research-caption mt-2">공식 기록과 합성 표본을 구분해 살펴보고 독립 가상 추첨과의 교집합 분포를 비교합니다. 실제 이용자 표본 수집은 미운영입니다.</p>
        <Link href="/research" className="research-text-link mt-2">연구 자료 보기 →</Link>
      </section>
      <HomeDataSources
        nextRound={nextRound}
        totalGenerated={generatedStats?.view.currentTotalGenerated ?? null}
        computedAt={generatedStats?.computedAt ?? null}
      />
      <HomeGuidesAndServices />
    </div>
  );
}
