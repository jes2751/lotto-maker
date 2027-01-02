import type { Metadata } from "next";
import Link from "next/link";
import { ExperimentCard } from "@/components/lotto/experiment-card";
import { drawRepository } from "@/lib/lotto";
import { computeResearchDistributions } from "@/lib/lotto/research-distributions";
import { runSyntheticResearch } from "@/lib/lotto/synthetic-research";
import { createPageMetadata } from "@/lib/site";

export const metadata: Metadata = createPageMetadata({
  locale:"ko", path:"/research", titleKo:"표본 비교 및 확률 연구", titleEn:"Sample comparison and probability",
  descriptionKo:"합성 자료와 공식 과거 추첨 기록의 구분 및 무작위 교집합 분포에 관한 확률교육 자료.",
  descriptionEn:"Educational comparison of synthetic samples and historical draws."
});

const fmt=(n:number)=>n.toLocaleString("ko-KR");
const percent=(n:number)=>n===0?"0%":n<0.01?`${n.toFixed(6)}%`:`${n.toFixed(2)}%`;

export default async function ResearchPage() {
  const draws=await drawRepository.getAll();
  const historical=computeResearchDistributions(draws);
  const sim=runSyntheticResearch();
  const rows=sim.theoreticalMatchProbabilities.map((theory,k)=>({
    k, theory:theory*100, random:sim.uniformMatches[k]*100/sim.sample, fixed:sim.fixedMatches[k]*100/sim.sample
  }));
  const max=50;
  return (
    <div className="research-home mx-auto flex max-w-6xl flex-col gap-5 px-4 py-6 sm:px-6 sm:py-10">
      <section className="research-intro">
        <p className="research-kicker">RESEARCH · SAMPLE COMPARISON</p>
        <h1>표본 비교 연구</h1>
        <p>공식 추첨과 합성 표본의 통계적 특성을 살펴보는 교육용 실험입니다.</p>
        <aside className="research-note mt-3">모든 6개 번호 조합의 추첨 확률은 동일합니다. 이 자료는 구매 내역이나 당첨자 수가 아니며, 번호 선택·추천·예측에 사용하지 않습니다.</aside>
      </section>
      <section className="research-panel">
        <div className="research-heading">
          <div><p className="research-kicker">RESEARCH · REPORTS</p><h2>연구 리포트</h2></div>
          <Link href="/research/reports" className="research-text-link">전체 리포트 →</Link>
        </div>
        <p className="research-caption mt-2">추첨 데이터와 확률 이론으로 검증한 연구 결과를 날짜별로 확인하세요.</p>
      </section>
      <ExperimentCard />
      <section className="research-panel">
        <h2 className="text-xl font-semibold text-white">자료 출처 및 표본 규모</h2>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          <article className="research-chart-card">
            <p className="research-caption">실제 · 공식 기록</p><h3>과거 추첨</h3>
            <strong className="text-2xl tabular-nums">{fmt(historical.sample)}회</strong>
            {historical.first&&historical.last&&<p className="research-caption mt-2">{historical.first.round}–{historical.last.round}회 · {historical.first.drawDate} ~ {historical.last.drawDate}</p>}
            <p className="research-chart-caption">동행복권 공식 추첨 기록 기반 · 본번호 6개</p>
          </article>
          <article className="research-chart-card">
            <p className="research-caption">합성 · 시뮬레이션</p><h3>균등 무작위 표본</h3>
            <strong className="text-2xl tabular-nums">{fmt(sim.sample)}개</strong>
            <p className="research-chart-caption">1~45 중 6개 균등 비복원 추출 · 개인 번호는 표시하거나 저장하지 않습니다.</p>
          </article>
          <article className="research-chart-card">
            <p className="research-caption">실제 · 자발적 참여 (미운영)</p><h3>이용자 선택 표본</h3>
            <strong className="text-xl">아직 관측 없음</strong>
            <p className="research-chart-caption">연구용 수집·전송·저장 기능 없음. 실제 구매 여부와 무관한 표본으로 구분할 계획이며 합성 자료와 합산하지 않습니다.</p>
          </article>
        </div>
        <p className="research-caption mt-3">자료 출처별 분모를 따로 보존합니다. 합성 표본을 실제 이용자 표본으로 해석하거나 표본 부족을 보충한 것으로 간주하지 않습니다.</p>
      </section>
      <section className="research-panel">
        <h2 className="text-xl font-semibold text-white">표본 특성 비교</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="research-frequency w-full">
            <caption className="sr-only">공식 추첨 결과와 합성 균등 표본의 기술 통계</caption>
            <thead><tr><th scope="col">특성</th><th scope="col">공식 기록</th><th scope="col">가상 표본</th></tr></thead>
            <tbody>
              <tr><th scope="row">합계 평균</th><td>{historical.observedMean?.toFixed(1)??"–"}</td><td>{sim.uniformFeatures.meanSum.toFixed(1)}</td></tr>
              <tr><th scope="row">연속번호 포함</th><td>{historical.consecutive[0].observedPercent===null?"–":percent(historical.consecutive[0].observedPercent)}</td><td>{percent(sim.uniformFeatures.consecutivePercent)}</td></tr>
            </tbody>
          </table>
        </div>
        <p className="research-caption mt-3">서로 다른 모집단의 기술 통계입니다. 관측 기간이나 작은 표본의 차이는 우연일 수 있습니다.</p>
      </section>
      <section className="research-panel">
        <p className="research-kicker">독립 가상 결과와의 교집합</p>
        <h2 className="text-xl font-semibold text-white">본번호 0~6개 일치 분포</h2>
        <p className="research-caption mt-2">각 모형 {fmt(sim.sample)}회 · 매번 별도 난수 흐름으로 참조 추첨 · 보너스 제외 · 실제 당첨 아님</p>
        <div className="research-chart-legend"><span><i className="observed-key" /> 가상 균등 표본</span><span><i className="theory-key" /> 고정 가상 모형</span><span><i style={{background:"#d6a55f"}} /> 정확 이론값</span></div>
        <div role="img" aria-label="교집합 원소 개수별 합성 표본과 이론 확률 비교, 정확한 값은 수치 표 참조">
          <div className="research-bars-scale" aria-hidden="true"><span>0%</span><span>25%</span><span>50%</span></div>
          <div className="research-bars">
            {rows.map(row=><div key={row.k} className="research-bar-row" aria-hidden="true">
              <span>{row.k}개</span>
              <div className="research-match-track">
                <i className="observed-bar" style={{width:`${row.random/max*100}%`}}/>
                <i className="theory-bar" style={{width:`${row.fixed/max*100}%`}}/>
                <i style={{background:"#d6a55f",width:`${row.theory/max*100}%`}}/>
              </div><span className="research-bar-value">{row.theory.toFixed(1)}</span>
            </div>)}
          </div>
        </div>
        <details className="research-chart-details">
          <summary>정확한 수치 표 (회, %)</summary>
          <table className="research-frequency w-full"><caption className="sr-only">교집합 크기에 따른 가상 모형별 회차수와 이론 확률</caption>
            <thead><tr><th scope="col">일치</th><th scope="col">균등 회수</th><th scope="col">고정 회수</th><th scope="col">이론 확률</th></tr></thead>
            <tbody>{rows.map(row=><tr key={row.k}><th scope="row">{row.k}개</th><td>{fmt(sim.uniformMatches[row.k])}</td><td>{fmt(sim.fixedMatches[row.k])}</td><td>{percent(row.theory)}</td></tr>)}</tbody>
          </table>
        </details>
        <p className="research-chart-caption">고정 모형은 사전에 고정된 인공 원소 집합이며 결과나 과거 기록을 보고 고르지 않습니다. 두 모형과 참조 표본은 독립 난수 흐름을 사용합니다. 차이는 유한 표본의 변동이며 실제 결과를 예측하거나 선택 방법의 우열을 뜻하지 않습니다.</p>
        <p className="research-caption mt-2">이론: P(K=k) = C(6,k)·C(39,6−k) / C(45,6). 고정된 임의의 6개 원소와 독립 균등 비복원 참조 추첨 사이의 교집합 분포입니다.</p>
      </section>
      <Link href="/" className="research-text-link">← 연구소 홈</Link>
    </div>
  );
}
