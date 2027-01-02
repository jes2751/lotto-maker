import type { Metadata } from "next";
import Link from "next/link";
import { randomSalesExperiment as experiment, randomSalesSummary as summary } from "@/lib/research/random-sales";
import { createPageMetadata } from "@/lib/site";

export const metadata: Metadata = createPageMetadata({
  locale: "ko",
  path: experiment.path,
  titleKo: experiment.title,
  titleEn: experiment.titleEn,
  descriptionKo: experiment.description,
  descriptionEn: experiment.descriptionEn
});

const fmt = (n: number) => n.toLocaleString("ko-KR");
const pct = (n: number) => (n / experiment.combinations * 100).toFixed(2);
const peak = Math.max(...summary.bins.map(bin => bin.count));

export default function RandomSalesExperimentPage() {
  return (
    <div className="curiosity-experiment research-home mx-auto flex max-w-4xl min-w-0 flex-col gap-4 px-4 py-5 sm:px-6 sm:py-9" lang="ko">
      <nav aria-label="경로" className="flex flex-wrap gap-x-4">
        <Link href="/research" className="research-text-link">← 연구소</Link>
        <Link href="/research/reports" className="research-text-link">연구 리포트</Link>
      </nav>
      <header className="research-intro">
        <p className="research-kicker">엉뚱한 로또 실험실 · EXPERIMENT 01</p>
        <h1>{experiment.title}</h1>
        <p>그렇게 많은 게임이 있다면 모든 조합이 적어도 한 번은 등장할까요?</p>
        <p className="research-caption mt-2">가상 실험 · <time dateTime={experiment.publicationDate}>{experiment.publicationDate}</time></p>
      </header>

      <section className="research-panel min-w-0" aria-labelledby="experiment-results">
        <h2 id="experiment-results" className="text-xl font-semibold" style={{color:"var(--text-main)"}}>실험 결과</h2>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            ["가상 게임 수", fmt(experiment.simulatedGames)],
            ["조합당 평균", summary.mean.toFixed(2) + "회"],
            ["미등장 조합", fmt(experiment.histogram[0]) + "개"],
            ["최대 배정 횟수", summary.maxVisits + "회"]
          ].map(([label, value]) => (
            <div key={label} className="research-chart-card min-w-0 !p-3">
              <p className="research-caption">{label}</p>
              <strong className="mt-1 block break-words text-lg font-semibold tabular-nums" style={{color:"var(--text-main)"}}>{value}</strong>
            </div>
          ))}
        </div>
        <p className="research-caption mt-3">가능한 {fmt(experiment.combinations)}개 조합 중 평균 미만은 {fmt(summary.belowMean)}개({pct(summary.belowMean)}%)였습니다. 가장 많은 조합이 모인 배정 횟수는 {summary.mode}회였습니다.</p>
        <figure className="mt-4" aria-labelledby="distribution-caption">
          <figcaption id="distribution-caption" className="font-semibold" style={{color:"var(--text-main)"}}>배정 횟수별 조합 수</figcaption>
          <p className="research-caption mt-1">가상 관측 · 5회 간격 · 막대 길이는 조합 수에 비례</p>
          <div className="mt-3 grid gap-2 text-xs tabular-nums">
            {summary.bins.map(bin => (
              <div key={bin.from} className="grid grid-cols-[3.5rem_minmax(0,1fr)_5.4rem] items-center gap-2">
                <span style={{color:"var(--text-soft)"}}>{bin.from}–{bin.to}회</span>
                <div aria-hidden="true" className="h-3 overflow-hidden rounded-sm" style={{background:"var(--panel-soft)",border:"1px solid var(--panel-border)"}}>
                  <div className="curiosity-bar-fill h-full rounded-sm" style={{width:`${bin.count / peak * 100}%`}} />
                </div>
                <span className="text-right" style={{color:"var(--text-main)"}}>{fmt(bin.count)}개</span>
              </div>
            ))}
          </div>
          <p className="research-caption mt-3">작은 빈도는 축척상 막대가 거의 보이지 않을 수 있습니다. 모든 구간의 정확한 수치를 함께 표시했습니다.</p>
        </figure>
        <details className="research-chart-details">
          <summary className="cursor-pointer py-2">0~39회 상세 분포</summary>
          <table className="research-frequency w-full">
            <caption className="sr-only">조합별 배정 횟수에 따른 가상 관측 조합 수와 비율</caption>
            <thead><tr><th scope="col">배정 횟수</th><th scope="col">조합 수</th><th scope="col">전체 대비</th></tr></thead>
            <tbody>{experiment.histogram.map((count, visits)=><tr key={visits}><th scope="row">{visits}회</th><td>{fmt(count)}개</td><td>{count > 0 && pct(count)==="0.00" ? "0.01% 미만" : pct(count)+"%"}</td></tr>)}</tbody>
          </table>
        </details>
        <p className="research-caption mt-2">모든 조합에 같은 확률을 부여했어도 배정 횟수는 정확히 같지 않았습니다. 실제 구매 기록이 아니라 컴퓨터 가상 실험의 결과입니다.</p>
      </section>

      <section className="research-panel min-w-0" aria-labelledby="sales-basis">
        <h2 id="sales-basis" className="text-xl font-semibold" style={{color:"var(--text-main)"}}>실제 자료: 왜 1억 2천만 게임인가?</h2>
        <p className="research-caption mt-2">{experiment.roundStart}~{experiment.roundEnd}회 · {experiment.dataStart} ~ {experiment.dataEnd} · 100회</p>
        <p className="research-caption mt-2">1게임 1,000원으로 판매액을 나누면 총 {fmt(experiment.salesGames)}게임, 회차당 평균 {summary.averageSalesGames.toLocaleString("ko-KR",{minimumFractionDigits:2,maximumFractionDigits:2})}게임입니다. 이번 실험은 이 평균을 정수로 반올림해 사용했습니다.</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="research-chart-card !p-3"><p className="research-caption">이론상 1등 게임 합계</p><strong className="text-lg tabular-nums">{summary.expectedFirstPrizeGames.toLocaleString("ko-KR",{maximumFractionDigits:2})}</strong></div>
          <div className="research-chart-card !p-3"><p className="research-caption">실제 1등 게임 합계</p><strong className="text-lg tabular-nums">{fmt(experiment.firstPrizeGames)}</strong></div>
        </div>
        <p className="research-caption mt-2">각 회차 판매량을 전체 조합 수로 나눈 기대값과 실제 당첨 게임 수를 비교하면 55회는 기대 미만, 45회는 기대 초과였고 실제 당첨 게임 수는 회차당 6~36개였습니다. 당첨 게임 수는 당첨자 개인 수와 다를 수 있습니다. 이 비교만으로 추첨의 독립성이나 실제 조합별 구매 분포를 입증할 수는 없습니다.</p>
      </section>

      <section className="research-panel min-w-0" aria-labelledby="methodology">
        <h2 id="methodology" className="text-xl font-semibold" style={{color:"var(--text-main)"}}>실험 방법과 해석</h2>
        <p className="research-caption mt-2">서로 다른 6개 번호의 전체 경우의 수 C(45,6)를 0부터 시작하는 조합 인덱스로 표현하고, 컴퓨터 의사난수(Mulberry32, 시드 {experiment.seed})로 독립 균등 배정을 모의했습니다. 32비트 난수를 조합 수로 나눌 때 생기는 나머지 편향은 거부 표본추출로 제거하는 방식을 사용했습니다.</p>
        <p className="research-caption mt-2">한 번의 고정 시드 실행 결과이며 난수 모델의 이론 분산은 약 {summary.theoreticalVariance.toFixed(2)}, 이 실험의 조합별 배정 횟수 분산은 약 {summary.observedVariance.toFixed(2)}였습니다. 의사난수는 완전한 수학적 독립 난수와 동일하지 않으며, 시드를 바꾸면 결과가 달라질 수 있습니다. 개발용 재현 스크립트는 <code className="break-all">node --import tsx scripts/reproduce-random-sales.ts</code>입니다.</p>
        <p className="research-caption mt-2">실제 판매량 집계는 연구소 아카이브의 위 100회 기록을 외부 공개 집계의 판매액(만원 단위) 및 1등 게임 수와 대조했습니다. 기준 아카이브의 1220회 판매액 오류는 별도 공개 자료의 121,958,822,000원으로 보정했습니다. 공식 원자료 100건의 개별 재수집은 하지 않았습니다.</p>
        <aside className="research-note mt-3">이번 실험은 확률의 이해를 돕기 위한 자료입니다. 가상 빈도는 실제 사람들의 구매 선호나 당첨 가능성을 예측하지 않습니다. 공정한 추첨에서 모든 개별 조합의 1등 확률은 8,145,060분의 1로 동일합니다.</aside>
      </section>
      <section className="research-panel min-w-0" aria-label="자료 출처">
        <h2 className="text-xl font-semibold" style={{color:"var(--text-main)"}}>자료 출처</h2>
        <ul className="mt-2 grid gap-2">
          {experiment.sources.map(source => <li key={source.url}><a className="research-text-link inline-flex min-h-[44px] items-center" href={source.url}>{source.label}</a></li>)}
        </ul>
      </section>
    </div>
  );
}
