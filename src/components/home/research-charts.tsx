import Link from "next/link";
import type { DistributionCategory, computeResearchDistributions } from "@/lib/lotto/research-distributions";

export type ResearchDistribution = ReturnType<typeof computeResearchDistributions>;

const pct = (value: number | null) => value === null ? "정보 없음" : `${value.toFixed(1)}%`;

function DataTable({ rows, label }: { rows: DistributionCategory[]; label: string }) {
  return (
    <details className="research-chart-details">
      <summary>수치 표</summary>
      <table className="research-frequency w-full">
        <caption className="sr-only">{label} 수치 (단위: 회, %)</caption>
        <thead><tr><th scope="col">구분</th><th scope="col">관측 회차</th><th scope="col">관측 %</th><th scope="col">이론 %</th></tr></thead>
        <tbody>{rows.map(row => <tr key={row.label}><th scope="row">{row.label}</th><td>{row.observedPercent === null ? "–" : row.observedCount.toLocaleString("ko-KR")}</td><td>{pct(row.observedPercent)}</td><td>{pct(row.theoreticalPercent)}</td></tr>)}</tbody>
      </table>
    </details>
  );
}

function Donut({ label, value, theory = false }: { label: string; value: number | null; theory?: boolean }) {
  return (
    <div className="research-donut-item">
      <svg viewBox="0 0 120 120" role="img" aria-label={`${label}, 연속번호 포함 ${pct(value)}`}>
        <circle cx="60" cy="60" r="45" fill="none" stroke="var(--lab-chart-track, #334155)" strokeWidth="15" />
        {value !== null && <circle cx="60" cy="60" r="45" fill="none" stroke={theory ? "var(--lab-theory, #94a3b8)" : "var(--lab-observed, #41c9c0)"} strokeWidth="15" pathLength="100" strokeDasharray={`${value} ${100-value}`} transform="rotate(-90 60 60)" />}
        <text x="60" y="65" fill="currentColor" fontSize="20" fontWeight="700" textAnchor="middle">{value === null ? "–" : pct(value)}</text>
      </svg>
      <strong>{label}</strong>
    </div>
  );
}

function GroupedBars({ rows, axis }: { rows: DistributionCategory[]; axis: string }) {
  const max = Math.max(...rows.flatMap(row => [row.observedPercent ?? 0, row.theoreticalPercent]));
  const limit = Math.max(5, Math.ceil(max/5)*5);
  return (
    <div role="img" aria-label={`${axis}별 관측 및 이론 비율 비교, 단위 %. 정확한 값은 아래 수치 표 참조.`}>
      <div className="research-bars-scale" aria-hidden="true"><span>0%</span><span>{limit/2}%</span><span>{limit}%</span></div>
      <div className="research-bars" aria-hidden="true">
        {rows.map(row => (
          <div key={row.label} className="research-bar-row">
            <span>{row.label}</span>
            <div className="research-bar-track">
              {row.observedPercent !== null && <i className="observed-bar" style={{ width: `${row.observedPercent/limit*100}%` }} />}
              {row.theoreticalPercent > 0 && <i className="theory-bar" style={{ width: `${row.theoreticalPercent/limit*100}%` }} />}
            </div>
            <span className="research-bar-value"><span>{row.observedPercent === null ? "–" : row.observedPercent.toFixed(1)}</span><span>{row.theoreticalPercent.toFixed(1)}</span></span>
          </div>
        ))}
      </div>
    </div>
  );
}

function DistributionPlot({ rows }: { rows: DistributionCategory[] }) {
  const max = Math.max(...rows.flatMap(row => [row.observedPercent ?? 0, row.theoreticalPercent]));
  const limit = Math.max(5, Math.ceil(max/5)*5);
  const x = 30, y = 126, h = 105, step = 34;
  return (
    <svg className="research-histogram" viewBox="0 0 312 158" role="img" aria-label="번호 합계 30 단위 구간별 관측 및 이론 비율 비교, 단위 %. 정확한 값은 아래 수치 표 참조.">
      <defs><pattern id="lab-theory-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2.5" height="5" fill="var(--lab-theory, #94a3b8)" /></pattern></defs>
      {[0,limit/2,limit].map(v => {
        const at = y-h*v/limit;
        return <g key={v}><text x="26" y={at+3} textAnchor="end" fontSize="11" fill="var(--lab-text-soft, #94a3b8)">{v}%</text><line x1={x} x2="304" y1={at} y2={at} stroke="var(--lab-chart-track, #334155)" strokeDasharray="2 3" /></g>;
      })}
      {rows.map((row,i) => {
        const observedH = (row.observedPercent ?? 0)/limit*h, theoryH = row.theoreticalPercent/limit*h, xx=x+i*step;
        return <g key={row.label}>
          {row.observedPercent !== null && <rect x={xx+3} y={y-observedH} width="12" height={observedH} fill="var(--lab-observed, #41c9c0)" rx="1" />}
          {row.theoreticalPercent > 0 && <rect x={xx+17} y={y-theoryH} width="12" height={theoryH} fill="url(#lab-theory-hatch)" rx="1" />}
          <text x={xx+16} y="140" fontSize="10" fill="var(--lab-text-soft, #c6d3e2)" textAnchor="middle">{row.label.split("–")[0]}–</text>
          <text x={xx+16} y="151" fontSize="10" fill="var(--lab-text-soft, #c6d3e2)" textAnchor="middle">{row.label.split("–")[1]}</text>
        </g>;
      })}
    </svg>
  );
}

export function ResearchCharts({ data }: { data: ResearchDistribution }) {
  const include = data.consecutive[0];
  return (
    <section className="research-panel research-visuals">
      <div className="research-heading">
        <div><p className="research-kicker">02 · 기술 통계</p><h2>전체 회차의 공식 당첨 기록</h2></div>
        <Link href="/stats" className="research-text-link">통계 상세 →</Link>
      </div>
      <p className="research-caption mt-2">집계 기준: 전체 {data.sample.toLocaleString("ko-KR")}개 유효 회차 · 본번호 6개, 보너스 제외</p>
      {data.first && data.last ? <p className="research-caption">{data.first.round}–{data.last.round}회 · {data.first.drawDate} ~ {data.last.drawDate}</p> : <p className="research-caption">공식 관측 자료 없음. 이론 분포만 표시합니다.</p>}
      {data.excluded > 0 && <p className="research-caption">중복 또는 부적합 자료 {data.excluded}개 제외</p>}
      <div className="research-chart-legend" aria-label="차트 범례">
        <span><i className="observed-key" /> 관측 비율</span><span><i className="theory-key" /> 이론 비율</span>
      </div>
      <div className="research-chart-grid">
        <article className="research-chart-card">
          <p className="research-caption">발생 비율 · %</p>
          <h3>연속번호 포함 여부</h3>
          <div className="research-donut-pair">
            <Donut label="관측" value={include.observedPercent} />
            <Donut label="이론" value={include.theoreticalPercent} theory />
          </div>
          <p className="research-chart-caption">한 쌍 이상 포함된 회차의 비율입니다. 나머지 원호는 미포함입니다.</p>
          <DataTable rows={data.consecutive} label="연속번호 포함 여부" />
        </article>
        <article className="research-chart-card">
          <p className="research-caption">회차 비율 · %</p>
          <h3>홀수 : 짝수 구성</h3>
          <GroupedBars rows={data.oddEven} axis="홀짝 구성" />
          <p className="research-chart-caption">공정한 추첨의 조합 수와 과거 관측 비율을 비교합니다.</p>
          <DataTable rows={data.oddEven} label="홀짝 구성" />
        </article>
        <article className="research-chart-card research-chart-full">
          <p className="research-caption">본번호 합계 · 30 간격</p>
          <h3>합계 분포</h3>
          <div className="research-mean-grid">
            <div><span>관측 평균</span><strong>{data.observedMean === null ? "–" : data.observedMean.toFixed(1)}</strong></div>
            <div><span>이론 평균</span><strong>{data.theoreticalMean}</strong></div>
          </div>
          <div className="lab-desktop-plot"><DistributionPlot rows={data.sums} /></div>
          <div className="lab-mobile-plot"><GroupedBars rows={data.sums} axis="번호 합계 구간" /></div>
          <p className="research-chart-caption">합계 구간의 확률 분포이며 특정 조합의 당첨 확률 차이는 아닙니다.</p>
          <DataTable rows={data.sums} label="번호 합계 분포" />
        </article>
      </div>
      <p className="research-caption mt-3">이론: 1~45 중 6개를 균등하게 비복원 추출하는 모든 조합(8,145,060개). 관측값은 과거 기록이며 다음 추첨과 독립입니다.</p>
    </section>
  );
}
