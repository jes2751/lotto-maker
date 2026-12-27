import type { Metadata } from "next";
import Link from "next/link";

import { GeneratedStatsDashboard } from "@/components/generated-stats/generated-stats-dashboard";
import { JsonLd } from "@/components/seo/json-ld";
import { getGeneratedStatsSnapshot } from "@/lib/generated-stats/server";
import { buildGeneratedStatsViewModel, type GeneratedStatsSnapshot } from "@/lib/generated-stats/shared";
import { drawRepository } from "@/lib/lotto";
import { getRequestPreferences } from "@/lib/server-preferences";
import { createPageMetadata, getSiteUrl, siteConfig } from "@/lib/site";

export const dynamic = "force-dynamic";

const content = {
  ko: {
    eyebrow: "사이트 생성 통계",
    title: "사이트에 기록된 생성 세트의 분포",
    description:
      "현재 회차 대상의 사이트 생성 기록을 집계합니다. 실제 구매 내역이나 고유 이용자 수가 아니며, 다음 추첨 확률과 당첨금을 예측할 수 없습니다.",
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
        href: "/generate",
        kicker: "생성",
        title: "번호를 만든 뒤 사람들 선택과 비교하기",
        body: "지금 세트를 만든 뒤 같은 회차의 전체 선택 흐름과 바로 비교할 수 있습니다."
      }
    ],
    pills: ["이번 회차 전체", "전략 점유율", "번호 집중도"]
  },
  en: {
    eyebrow: "Generated records",
    title: "Distribution of recorded generated sets",
    description:
      "These statistics describe sets generated on this site, not ticket sales or unique users. They do not predict winning odds or prizes.",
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
        href: "/generate",
        kicker: "Generate",
        title: "Create a set and compare it with the crowd",
        body: "Generate a new set, then compare it against the full current-round public flow."
      }
    ],
    pills: ["full current round", "strategy share", "number concentration"]
  }
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getRequestPreferences();

  return createPageMetadata({
    locale,
    path: "/generated-stats",
    titleKo: "사이트 생성 통계 - 유저 통계",
    titleEn: "Generated records - Generated Stats",
    descriptionKo:
      "사이트에서 생성된 세트의 번호별 포함 횟수, 생성 방식 분포와 집계 기준을 확인합니다.",
    descriptionEn:
      "View observed inclusion frequencies, generation methods, and aggregation scope for sets recorded on this site."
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
    console.error("[generated-stats] failed to load snapshot", error);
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
        </div>

        <div className="soft-card border-accent/20 bg-[linear-gradient(180deg,rgba(255,143,0,0.14)_0%,rgba(15,23,42,0.94)_100%)]">
          <p className="eyebrow">{locale === "ko" ? "집계 기준" : "Aggregation Scope"}</p>
          <div className="mt-5 grid gap-3 lg:max-w-xl lg:grid-cols-2">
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
                  ? "사이트에 저장된 현재 회차 생성 기록을 기준으로 집계하고, 최근 공개 세트는 별도로 보여줍니다."
                  : "The crowd board is computed from the full current-round record set, with recent public cards shown separately."}
              </span>
            </div>
          </div>
        </div>
      </section>

      <GeneratedStatsDashboard snapshot={snapshot} />
    </div>
  );
}
