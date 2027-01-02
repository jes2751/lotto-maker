import type { Metadata } from "next";
import Link from "next/link";

import { GeneratedStatsDashboard } from "@/components/generated-stats/generated-stats-dashboard";
import { JsonLd } from "@/components/seo/json-ld";
import { getGeneratedStatsSnapshot } from "@/lib/generated-stats/server";
import { buildGeneratedStatsViewModel, toPublicGeneratedStatsSnapshot, type GeneratedStatsSnapshot } from "@/lib/generated-stats/shared";
import { drawRepository } from "@/lib/lotto";
import { getRequestPreferences } from "@/lib/server-preferences";
import { createPageMetadata, getSiteUrl, siteConfig } from "@/lib/site";

export const dynamic = "force-dynamic";

const content = {
  ko: {
    eyebrow: "사이트 생성 통계",
    title: "사이트에 기록된 생성 세트의 분포",
    description:
      "기존에 저장된 집계 자료만 표시합니다. 신규 생성 기록 수집 및 집계 갱신은 중단되었습니다. 실제 구매 내역이나 고유 이용자 수가 아니며, 다음 추첨 확률과 당첨금을 예측할 수 없습니다.",
    links: [
      { href: "/generate", label: "생성기 보기", primary: true },
      { href: "/stats", label: "공식 통계 보기" }
    ],
    compareCards: [
      {
        href: "/stats",
        kicker: "공식 통계",
        title: "실제 당첨 흐름부터 확인하기",
        body: "장기 통계와 회차별 결과를 먼저 보고 군중 흐름과 비교할 수 있습니다."
      },
      {
        href: "/research",
        kicker: "연구 안내",
        title: "기존 자료의 의미 확인하기",
        body: "기존 집계는 과거에 저장된 자료이며 현재 이용자 선택을 나타내지 않습니다."
      }
    ],
    pills: ["기존 집계", "전략 점유율", "번호 집중도"]
  },
  en: {
    eyebrow: "Generated records",
    title: "Distribution of recorded generated sets",
    description:
      "This archive shows existing aggregates only; new collection and updates are paused. Existing statistics describe sets previously generated on this site, not ticket sales or unique users. They do not predict winning odds or prizes.",
    links: [
      { href: "/generate", label: "View generator", primary: true },
      { href: "/stats", label: "Open stats" }
    ],
    compareCards: [
      {
        href: "/stats",
        kicker: "Official stats",
        title: "Start from actual winning history",
        body: "Check long-term and round-level draw results before comparing crowd behavior."
      },
      {
        href: "/research",
        kicker: "Research",
        title: "Understand archived statistics",
        body: "Existing aggregates do not reflect current user selections."
      }
    ],
    pills: ["archived aggregate", "strategy share", "number concentration"]
  }
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getRequestPreferences();

  return createPageMetadata({
    locale,
    path: "/generated-stats",
    titleKo: "사이트 생성 통계",
    titleEn: "Generated records - Generated Stats",
    descriptionKo:
      "이전에 저장된 생성 세트의 집계와 집계 기준을 확인합니다. 신규 수집과 갱신은 중단되었습니다.",
    descriptionEn:
      "View aggregate statistics for previously recorded sets. Collection and updates have stopped."
  });
}

export default async function GeneratedStatsPage() {
  const { locale } = await getRequestPreferences();
  const copy = content[locale];
  const siteUrl = getSiteUrl();
  let latestDraw = null;
  let snapshot: GeneratedStatsSnapshot = {
    source: "empty" as const,
    computedAt: null,
    sourceRecordCount: 0,
    view: buildGeneratedStatsViewModel([], null)
  };

  try {
    latestDraw = await drawRepository.getLatest();
    snapshot = await getGeneratedStatsSnapshot(latestDraw);
  } catch (error) {
    console.error("[generated-stats] failed to load snapshot");
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: locale === "ko" ? "사람들 선택 통계" : "Generated Stats",
          description: copy.description,
          url: `${siteUrl}/generated-stats`,
          isPartOf: {
            "@type": "WebSite",
            name: siteConfig.name,
            url: siteUrl
          }
        }}
      />

      <section className="panel hero-panel grid gap-6">
        <div>
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1 className="section-title mt-4 max-w-4xl text-gradient-silver">{copy.title}</h1>
          <p className="body-large mt-5 max-w-3xl text-slate-300">{copy.description}</p>
          {snapshot.source === "empty" ? (
            <p className="mt-4 rounded-2xl border border-amber-400/20 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">
              집계 데이터를 불러오지 못했습니다. 빈 화면은 실제 생성 기록이 없다는 의미가 아닙니다.
            </p>
          ) : null}
        </div>

        <div className="soft-card border-accent/20 bg-[linear-gradient(180deg,rgba(255,143,0,0.14)_0%,rgba(15,23,42,0.94)_100%)]">
          <p className="eyebrow">{locale === "ko" ? "집계 기준" : "Aggregation Scope"}</p>
          <div className="mt-3 grid grid-cols-2 gap-2 lg:max-w-xl">
            <div className="kpi-cell px-3 py-3 md:px-5 md:py-4">
              <p className="text-xs text-slate-400">{locale === "ko" ? "대상 회차" : "Target round"}</p>
              <p className="mt-2 text-lg font-semibold text-white md:text-2xl">
                {snapshot.view.currentTargetRound ? `${snapshot.view.currentTargetRound}회` : "-"}
              </p>
            </div>
            <div className="kpi-cell px-3 py-3 md:px-5 md:py-4">
              <p className="text-xs text-slate-400">{locale === "ko" ? "집계 소스" : "Source"}</p>
              <p className="mt-2 text-lg font-semibold text-white md:text-2xl">
                {snapshot.source === "aggregate"
                  ? locale === "ko"
                    ? "집계 문서"
                    : "aggregate doc"
                  : snapshot.source === "recomputed"
                    ? locale === "ko"
                      ? "서버 재계산"
                      : "server recompute"
                    : locale === "ko"
                      ? "데이터 없음"
                      : "no data"}
              </p>
            </div>
          </div>
          <div className="mt-5">
            <div className="signal-row">
              <span className="signal-row-dot" />
              <span>
                {locale === "ko"
                  ? "기존 집계의 회차 및 계산 시각을 확인하세요. 신규 개인 기록은 수집하지 않습니다."
                  : "Refer to the archived round and calculation timestamp."}
              </span>
            </div>
          </div>
        </div>
      </section>

      {snapshot.source !== "empty" && <GeneratedStatsDashboard snapshot={toPublicGeneratedStatsSnapshot(snapshot)} />}
      <details className="panel lab-disclosure"><summary className="font-semibold text-white">관련 연구 및 서비스</summary>
          <div className="mt-5 flex flex-wrap gap-2 md:mt-6 md:gap-2.5">
            {copy.pills.map((item, index) => (
              <span key={item} className={index > 1 ? "spark-pill hidden sm:inline-flex" : "spark-pill"}>
                {item}
              </span>
            ))}
          </div>
          <div className="mt-6 grid gap-3 lg:grid-cols-2">
            {copy.compareCards.map((item) => (
              <Link key={item.title} href={item.href} className="play-card">
                <span className="play-card-kicker">{item.kicker}</span>
                <span className="play-card-title">{item.title}</span>
                <span className="play-card-body">{item.body}</span>
              </Link>
            ))}
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {copy.links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={[
                  "primary" in item && item.primary ? "cta-button" : "secondary-button",
                  "w-full sm:w-auto"
                ].join(" ")}
              >
                {item.label}
              </Link>
            ))}
          </div>
      </details>
    </div>
  );
}
