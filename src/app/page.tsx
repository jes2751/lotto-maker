import type { Metadata } from "next";
import Link from "next/link";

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
  const officialVsCrowd = [
    {
      href: "/stats",
      eyebrow: "공식 당첨 흐름",
      title: "과거 1등 데이터",
      body: "장기/최근 당첨 기록으로 실제로 반복된 번호와 패턴을 먼저 봅니다.",
      detail: "공식 당첨 기록 기준",
      points: ["실제로 나온 번호", "장기 + 최근 흐름", "번호별 출현 기록"]
    },
    {
      href: "/generated-stats",
      eyebrow: "사이트 생성 통계",
      title: "사이트 생성 기록",
      body: "공개 생성 기록에 어떤 번호가 포함되었는지 살펴봅니다. 실제 복권 구매 내역은 아닙니다.",
      detail: "실제 생성 기록 기준",
      points: ["번호별 포함 횟수", "생성 방식 분포", "생성 세트 수"]
    }
  ] as const;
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

      <section className="panel">
        <p className="eyebrow">두 가지 데이터 축</p>
        <h2 className="section-subtitle mt-4 text-white">공식 추첨 기록과 사이트 생성 기록을 따로 봅니다</h2>
        <div className="mt-5 grid gap-4 md:mt-6 lg:grid-cols-2">
          {officialVsCrowd.map((item) => (
            <Link key={item.title} href={item.href} className="interactive-card">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal">{item.eyebrow}</p>
              <h3 className="mt-3 text-xl font-semibold text-white">{item.title}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-300">{item.body}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {item.points.map((point, index) => (
                  <span
                    key={point}
                    className={
                      index > 1
                        ? "hidden rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-slate-300 md:inline-flex"
                        : "rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-slate-300"
                    }
                  >
                    {point}
                  </span>
                ))}
              </div>
              <div className="mt-5 flex items-center justify-between gap-3">
                <span className="hidden text-xs uppercase tracking-[0.18em] text-slate-500 md:inline">
                  {item.detail}
                </span>
                <span className="subtle-link text-white">바로 보기</span>
              </div>
            </Link>
          ))}

        </div>
      </section>

      <section className="panel">
        <p className="eyebrow">과거 1등 데이터</p>
        <h2 className="section-subtitle mt-4 text-white">전체 회차의 공식 당첨 기록</h2>

        <div className="mt-6 grid gap-3 md:grid-cols-3">
          <Link href="/stats#sum-pattern" className="kpi-cell transition hover:border-white/20">
            <p className="text-sm text-slate-400">평균 합계</p>
            <p className="mt-3 text-4xl font-semibold text-white">{summary.averageSum}</p>
          </Link>
          <Link href="/stats#recent-10-draw-analysis" className="kpi-cell transition hover:border-white/20">
            <p className="text-sm text-slate-400">연속번호 비율</p>
            <p className="mt-3 text-4xl font-semibold text-white">{summary.consecutiveSummary.percentage}%</p>
          </Link>
          <Link href="/stats#odd-even-pattern" className="kpi-cell transition hover:border-white/20">
            <p className="text-sm text-slate-400">대표 홀짝 비율</p>
            <p className="mt-3 text-4xl font-semibold text-white">{oddEvenLeader}</p>
          </Link>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <article className="soft-card">
            <p className="section-subtitle text-white">전체 회차 최다 출현 번호</p>
            <div className="mt-5 flex flex-wrap gap-3">
              {allHotNumbers.map((item) => (
                <Link
                  key={`all-hot-${item.number}`}
                  href={`/stats/numbers/${item.number}`}
                  className="chip-link"
                >
                  <span className="font-semibold text-white">{item.number}</span>
                  <span className="text-slate-400">{item.frequency}회</span>
                </Link>
              ))}
            </div>
          </article>

          <article className="soft-card">
            <p className="section-subtitle text-white">최근 10회 최다 출현 번호</p>
            <div className="mt-5 flex flex-wrap gap-3">
              {recentHotNumbers.map((item) => (
                <Link
                  key={`recent-hot-${item.number}`}
                  href={`/stats/numbers/${item.number}`}
                  className="chip-link"
                >
                  <span className="font-semibold text-white">{item.number}</span>
                  <span className="text-slate-400">{item.frequency}회</span>
                </Link>
              ))}
            </div>
          </article>
        </div>
      </section>

      <section className="panel">
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <p className="eyebrow">가이드</p>
            <h2 className="section-subtitle mt-4 text-white">로또 확률과 통계 가이드</h2>
            <p className="mt-3 text-sm leading-7 text-slate-400">
              로또의 수학적 확률부터 세금 계산, 그리고 1등 당첨 시 행동 요령까지 모든 것을 알려드립니다.
            </p>
            <div className="mt-5 grid gap-3">
              {[
                {
                  href: "/guides/what-to-do-when-winning-lotto",
                  label: "1등 당첨 시 가장 먼저 해야 할 일",
                  desc: "농협 본점 방문 시 준비물, 당첨금 수령 절차 및 비밀 유지 요령"
                },
                {
                  href: "/guides/lotto-probability-truth",
                  label: "1등 확률 814만 분의 1과 기댓값",
                  desc: "단순한 운을 넘어 수학적 확률로 파헤치는 로또 당첨의 차가운 현실"
                },
                {
                  href: "/guides/lotto-tax-and-claim-guide",
                  label: "당첨금 세금 및 실수령액 계산법",
                  desc: "소득세법 기준에 따른 3억 초과 고액 당첨금의 구간별 세율과 실제 수령 금액"
                },
                {
                  href: "/guides/recent-hot-and-cold-numbers",
                  label: "핫 넘버와 콜드 넘버 통계의 진실",
                  desc: "과거 출현 빈도와 다음 추첨 확률의 차이"
                },
                {
                  href: "/guides/lotto-number-generator-vs-random",
                  label: "번호 생성 방식과 확률",
                  desc: "생성 방식이 달라도 한 조합의 당첨 확률은 동일합니다."
                }
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex flex-col gap-1.5 rounded-xl border border-white/5 bg-white/[0.02] p-4 transition hover:border-white/10 hover:bg-white/[0.04]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-white">{item.label}</span>
                    <span className="text-xs text-teal">읽기 &rarr;</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                </Link>
              ))}
            </div>
            <div className="mt-5">
              <Link href="/guides" className="text-sm font-semibold tracking-wide text-teal hover:text-white transition-colors">
                모든 로또 가이드 보기 &rarr;
              </Link>
            </div>
          </div>

          <div>
            <p className="eyebrow">서비스 안내</p>
            <h2 className="section-subtitle mt-4 text-white">자주 묻는 질문과 데이터 안내</h2>
            <p className="mt-3 text-sm leading-7 text-slate-400">
              데이터 기준, 갱신 주기 및 사이트 이용 정보를 확인할 수 있습니다.
            </p>
            <div className="mt-5 grid gap-3">
              {[
                { href: "/privacy", label: "개인정보처리방침" },
                { href: "/about", label: "서비스 소개" },
                { href: "/faq", label: "자주 묻는 질문" }
              ].map((item) => (
                <Link key={item.href} href={item.href} className="link-list-item">
                  <span>{item.label}</span>
                  <span className="text-slate-500">이동</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
