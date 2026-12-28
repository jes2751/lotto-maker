import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  researchReports, getResearchReport, reportPath, comparisonTotal, includedPercent,
  type ReportComparison
} from "@/lib/research/reports";
import { createPageMetadata } from "@/lib/site";
import styles from "../reports.module.css";

interface ReportPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return researchReports.map(report => ({ slug: report.slug }));
}

export async function generateMetadata({ params }: ReportPageProps): Promise<Metadata> {
  const report = getResearchReport((await params).slug);
  if (!report) notFound();

  return createPageMetadata({
    locale: "ko",
    path: reportPath(report.slug),
    titleKo: report.title,
    titleEn: report.titleEn,
    descriptionKo: report.description,
    descriptionEn: report.descriptionEn
  });
}

const fmt = (n: number) => n.toLocaleString("ko-KR");
const percent = (n: number) => `${n.toFixed(2)}%`;

function ComparisonRow({ comparison, includedLabel, excludedLabel }: { comparison: ReportComparison; includedLabel: string; excludedLabel: string }) {
  const included = includedPercent(comparison);
  const excluded = 100 - included;
  return (
    <div className={styles.chartRow}>
      <div className={styles.chartLabels}>
        <span>{comparison.label}</span>
        <span>{includedLabel} {percent(included)} · {excludedLabel} {percent(excluded)}</span>
      </div>
      <div aria-hidden="true" className={styles.chartTrack}>
        <div className={styles.included} style={{ width: `${included}%` }} />
        <div className={styles.excluded} style={{ width: `${excluded}%` }} />
      </div>
    </div>
  );
}

export default async function ReportPage({ params }: ReportPageProps) {
  const report = getResearchReport((await params).slug);
  if (!report) notFound();
  const observed = includedPercent(report.observed);
  const theory = includedPercent(report.theoretical);
  const delta = observed - theory;

  return (
    <div className="research-home mx-auto flex max-w-4xl flex-col gap-5 px-4 py-6 sm:px-6 sm:py-10">
      <nav aria-label="경로" className={styles.breadcrumbs}>
        <Link href="/research/reports" className="research-text-link">← 전체 연구 리포트</Link>
        <Link href="/research" className="research-text-link">표본 비교 연구</Link>
      </nav>
      <article className="flex min-w-0 flex-col gap-5">
        <header className="research-intro">
          <p className="research-kicker">RESEARCH REPORT · 데이터 분석</p>
          <h1>{report.title}</h1>
          <p>{report.description}</p>
          <p className="research-caption mt-2">작성일 <time dateTime={report.publicationDate}>{report.publicationDate}</time> · 데이터 기준 <time dateTime={report.dataEnd}>{report.dataEnd}</time></p>
        </header>
        <section className="research-panel" aria-labelledby="summary-heading">
          <h2 id="summary-heading" className="text-xl font-semibold text-white">핵심 결과</h2>
          <div className={styles.metrics}>
            <div className={styles.metric}><small>{report.metricLabel}</small><strong>{fmt(report.observed.included)}회</strong><small>총 {fmt(comparisonTotal(report.observed))}회</small></div>
            <div className={styles.metric}><small>관측 비율</small><strong>{percent(observed)}</strong></div>
            <div className={styles.metric}><small>이론 확률</small><strong>{percent(theory)}</strong></div>
            <div className={styles.metric}><small>관측 − 이론</small><strong>{delta >= 0 ? "+" : "−"}{Math.abs(delta).toFixed(2)}%p</strong></div>
          </div>
          <p className="research-caption">{report.roundStart}~{fmt(report.roundEnd)}회 ({report.dataStart} ~ {report.dataEnd}) · 보너스 제외</p>
          <figure className={styles.chart}>
            <figcaption className="font-semibold text-white">{report.chartTitle} (0~100%)</figcaption>
            <div className={styles.legend}>
              <span><i className={styles.included} aria-hidden="true" /> {report.includedLabel}</span>
              <span><i className={styles.excluded} aria-hidden="true" /> {report.excludedLabel}</span>
            </div>
            {[report.observed, report.theoretical].map(comparison => (
              <ComparisonRow key={comparison.label} comparison={comparison} includedLabel={report.includedLabel} excludedLabel={report.excludedLabel} />
            ))}
          </figure>
          <table className={styles.table}>
            <caption>관측 회차 수와 이론 조합 수 (분모 구분)</caption>
            <thead><tr><th scope="col">구분</th><th scope="col">{report.includedLabel}</th><th scope="col">{report.excludedLabel}</th><th scope="col">전체</th></tr></thead>
            <tbody>
              {[report.observed, report.theoretical].map(comparison => (
                <tr key={comparison.label}>
                  <th scope="row">{comparison.label} ({comparison.unit})</th>
                  <td>{fmt(comparison.included)}</td>
                  <td>{fmt(comparison.excluded)}</td>
                  <td>{fmt(comparisonTotal(comparison))}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="research-caption mt-3">비율 차이는 반올림 전 값으로 계산했습니다.</p>
        </section>
        {report.sections.map(section => (
          <section key={section.heading} className={`research-panel ${styles.articleSection}`}>
            <h2>{section.heading}</h2>
            {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          </section>
        ))}
        <section className={`research-panel ${styles.articleSection}`}>
          <h2>자료 출처</h2>
          <ul className={styles.sources}>
            {report.sources.map(source => (
              <li key={source.url}><a href={source.url}>{source.label}</a></li>
            ))}
          </ul>
        </section>
        <aside className="research-note">통계는 예측이 아닙니다. 공정한 추첨에서 과거 기록은 다음 추첨의 개별 조합 확률을 바꾸지 않습니다.</aside>
      </article>
    </div>
  );
}
