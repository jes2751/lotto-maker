import type { Metadata } from "next";
import Link from "next/link";

import { JsonLd } from "@/components/seo/json-ld";
import { getSiteUrl, siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "로또에서 드문 패턴과 개별 조합의 확률",
  description: "연속 번호와 번호대 집중이 무작위 추첨에 나타날 수 있는 이유를 설명합니다.",
  alternates: {
    canonical: "/guides/unusual-winning-patterns"
  }
};

export default function UnusualWinningPatternsPage() {
  const siteUrl = getSiteUrl();

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-12 px-6 py-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: metadata.title as string,
          description: metadata.description as string,
          url: `${siteUrl}/guides/unusual-winning-patterns`,
          inLanguage: "ko-KR",
          author: {
            "@type": "Organization",
            name: siteConfig.name
          },
          publisher: {
            "@type": "Organization",
            name: siteConfig.name
          }
        }}
      />

      <section className="panel">
        <p className="eyebrow">통계 가이드</p>
        <h1 className="mt-4 text-3xl font-bold leading-tight text-white md:text-4xl">
          드문 패턴도 무작위 추첨에서 나타날 수 있습니다
        </h1>
        <p className="mt-6 leading-8 text-slate-300">
          무작위 추첨이라고 해서 매 회차 번호가 고르게 분포하는 것은 아닙니다. 사람이 드물다고 느끼는 패턴도 발생할 수 있습니다.
        </p>
      </section>

      <div className="grid gap-8">
        <section className="panel">
          <h2 className="text-2xl font-semibold text-white">1. 연속된 번호</h2>
          <p className="mt-4 leading-8 text-slate-300">
            번호가 연달아 나오거나 특정 번호대에 집중될 수 있습니다. 이러한 결과 하나만으로 추첨이 공정하지 않다고 판단할 수 없습니다.
          </p>
        </section>

        <section className="panel">
          <h2 className="text-2xl font-semibold text-white">2. 범주의 확률과 조합 하나의 확률</h2>
          <p className="mt-4 leading-8 text-slate-300">
            특정 패턴의 조합이 드물어도 공정한 로또 추첨에서 각 개별 조합의 1등 확률은 동일합니다. 역대 당첨 기록은 이미 나온 결과의 예시이며, 다음 추첨의 예측 자료가 아닙니다.
          </p>
          <Link href="/draws" className="subtle-link mt-4">역대 회차 조회</Link>
        </section>
      </div>

      <section className="panel">
        <p className="eyebrow">다음 단계</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/generated-stats" className="secondary-button">
            사이트 생성 통계 보기
          </Link>
          <Link
            href="/guides"
            className="rounded-full border border-white/10 px-5 py-3 text-sm text-slate-200 transition hover:border-white/30"
          >
            모든 가이드 보기
          </Link>
        </div>
      </section>
    </div>
  );
}
