import type { Metadata } from "next";
import Link from "next/link";
import { ExperimentCard } from "@/components/lotto/experiment-card";
import { listResearchReports, reportPath, comparisonTotal } from "@/lib/research/reports";
import { createPageMetadata } from "@/lib/site";
import styles from "./reports.module.css";

export const metadata: Metadata = createPageMetadata({
  locale: "ko",
  path: "/research/reports",
  titleKo: "로또 연구 리포트",
  titleEn: "Research reports",
  descriptionKo: "공식 추첨 기록과 확률 이론을 활용한 데이터 연구 리포트 모음입니다.",
  descriptionEn: "Research reports on historical draw records and probability."
});

export default function ReportsPage() {
  return (
    <div className="research-home mx-auto flex max-w-4xl flex-col gap-5 px-4 py-6 sm:px-6 sm:py-10">
      <nav aria-label="경로" className={styles.breadcrumbs}>
        <Link href="/research" className="research-text-link">← 표본 비교 연구</Link>
      </nav>
      <header className="research-intro">
        <p className="research-kicker">RESEARCH · REPORTS</p>
        <h1>연구 리포트</h1>
        <p>실제 추첨 기록에서 발견한 질문을 수치, 그래프와 확률 이론으로 검토합니다.</p>
      </header>
      <section aria-label="연구 리포트 목록" className={styles.reportList}>
        {listResearchReports().map(report => (
          <article key={report.slug}>
            <Link href={reportPath(report.slug)} className={styles.reportCard}>
              <span className="research-kicker">데이터 분석 · <time dateTime={report.publicationDate}>{report.publicationDate}</time></span>
              <h2 className="mt-2">{report.title}</h2>
              <p>{report.description}</p>
              <p className="research-caption">표본 {comparisonTotal(report.observed).toLocaleString("ko-KR")}회 · 데이터 기준 {report.dataEnd}</p>
              <span className="research-text-link mt-2">리포트 읽기 →</span>
            </Link>
          </article>
        ))}
      </section>
      <ExperimentCard />
      <aside className="research-note">연구 리포트는 데이터와 확률의 이해를 돕기 위한 자료입니다. 추첨 결과를 예측하거나 특정 번호를 추천하지 않습니다.</aside>
    </div>
  );
}
