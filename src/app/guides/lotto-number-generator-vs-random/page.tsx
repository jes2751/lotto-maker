import type { Metadata } from "next";
import Link from "next/link";

import { JsonLd } from "@/components/seo/json-ld";
import { getSiteUrl, siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "로또 번호 생성 방식과 독립 확률",
  description: "번호를 만드는 방식이 달라도 개별 조합의 당첨 확률은 동일함을 설명합니다.",
  alternates: {
    canonical: "/guides/lotto-number-generator-vs-random"
  }
};

export default function GeneratorVsRandomGuidePage() {
  const siteUrl = getSiteUrl();

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-12 px-6 py-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: metadata.title as string,
          description: metadata.description as string,
          url: `${siteUrl}/guides/lotto-number-generator-vs-random`,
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
        <p className="eyebrow">확률 가이드</p>
        <h1 className="mt-4 text-3xl font-bold leading-tight text-white md:text-4xl">
          랜덤과 조건형 생성: 당첨 확률은 어떻게 다를까?
        </h1>
        <p className="mt-6 leading-8 text-slate-300">
          로또 번호는 무작위 또는 조건형 방식으로 만들 수 있습니다. 그러나 공정한 추첨에서 각 조합의 1등 당첨 확률은 동일합니다.
        </p>
      </section>

      <div className="grid gap-8">
        <section className="panel">
          <h2 className="text-2xl font-semibold text-white">1. 독립 시행과 당첨 확률의 진실</h2>
          <p className="mt-4 leading-8 text-slate-300">
            로또 추첨은 대표적인 '독립 시행(Independent Trial)'입니다. 지난 주에 1, 2, 3번이 나왔다고 해서 이번 주에 1, 2, 3번이 나올 확률이 낮아지는 것은 아닙니다. 공정한 추첨에서 각 번호가 당첨번호 6개에 포함될 확률은 6/45입니다.
          </p>
          <p className="mt-4 leading-8 text-slate-300">
            따라서, 어떤 기계나 알고리즘을 사용하더라도 "다음에 확실히 당첨될 번호"를 예측하는 것은 수학적으로 불가능합니다. 완전 무작위 자동(Random)을 선택하든, 통계 기반 생성기를 사용하든 1등 당첨 확률은 <strong className="text-white">8,145,060분의 1</strong>로 절대 변하지 않습니다.
          </p>
        </section>

        <section className="panel">
          <h2 className="text-2xl font-semibold text-white">2. 조합을 만드는 방식과 추첨 결과</h2>
          <p className="mt-4 leading-8 text-slate-300">
            무작위 생성과 조건형 생성은 서로 다른 방식으로 조합을 만듭니다. 생성 방식이 결과의 모양을 바꿀 수는 있지만 추첨 기계의 결과를 바꾸지는 않습니다.
          </p>
        </section>
        <section className="panel">
          <h2 className="text-2xl font-semibold text-white">3. 패턴의 확률과 조합의 확률은 다릅니다</h2>
          <p className="mt-4 leading-8 text-slate-300">
            홀짝 비율과 합계가 특정 범위에 해당하는 조합은 많을 수 있습니다. 그 범위에 포함된 특정 조합 하나가 다른 특정 조합보다 더 자주 당첨된다는 뜻은 아닙니다. 사이트에 기록된 생성 세트로 실제 판매 조합이나 당첨금을 예측할 수도 없습니다.
          </p>
        </section>
      </div>

      <section className="panel">
        <p className="eyebrow">다음 단계</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/stats" className="cta-button">
            공식 추첨 통계 보기
          </Link>
          <Link
            href="/guides"
            className="rounded-full border border-white/10 px-5 py-3 text-sm text-slate-200 transition hover:border-white/30"
          >
            다른 가이드 보기
          </Link>
        </div>
      </section>
    </div>
  );
}
