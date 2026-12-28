import type { Metadata } from "next";
import Link from "next/link";

import { JsonLd } from "@/components/seo/json-ld";
import { getSiteUrl, siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "로또 당첨 번호 합계 구간과 이론 평균 138",
  description: "1부터 45까지 중복 없이 6개를 선택했을 때 가능한 합계와 분포의 특징을 설명합니다.",
  alternates: {
    canonical: "/guides/lotto-sum-pattern-analysis"
  }
};

export default function LottoSumPatternAnalysisPage() {
  const siteUrl = getSiteUrl();

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-12 px-6 py-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: metadata.title as string,
          description: metadata.description as string,
          url: `${siteUrl}/guides/lotto-sum-pattern-analysis`,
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
          당첨 번호 '합계 통계'의 수학적 진실: 왜 항상 비슷할까?
        </h1>
        <p className="mt-6 leading-8 text-slate-300">
          당첨 번호 6개의 합계는 조합에 따라 달라집니다. 합계가 중앙 근처에 해당하는 조합은 극단적인 합계에 해당하는 조합보다 많습니다.
        </p>
      </section>

      <div className="grid gap-8">
        <section className="panel">
          <h2 className="text-2xl font-semibold text-white">1. 최소 합계와 최대 합계의 극단적 경우</h2>
          <p className="mt-4 leading-8 text-slate-300">
            우선 1부터 45까지의 숫자 중에서 6개를 고를 때 만들 수 있는 합계의 범위를 보겠습니다.
          </p>
          <ul className="mt-4 list-inside list-disc space-y-3 text-slate-300 leading-7">
            <li><strong>최소 합계 (21):</strong> 1 + 2 + 3 + 4 + 5 + 6</li>
            <li><strong>최대 합계 (255):</strong> 40 + 41 + 42 + 43 + 44 + 45</li>
          </ul>
          <p className="mt-4 leading-8 text-slate-300">
            합계가 21이 나오는 경우는 오직 1가지(1,2,3,4,5,6)뿐이며, 합계가 255가 나오는 경우도 오직 1가지(40,41,42,43,44,45)뿐입니다. 각 극단 합계의 확률은 8,145,060분의 1이며 두 극단을 합친 확률은 2/8,145,060입니다.
          </p>
        </section>

        <section className="panel">
          <h2 className="text-2xl font-semibold text-white">2. 왜 합계의 평균은 138일까?</h2>
          <p className="mt-4 leading-8 text-slate-300">
            반면, 합계가 중간값(약 138)이 되는 번호 조합의 개수는 어떨까요? 중간 숫자를 만드는 조합은 셀 수 없이 많습니다. 예를 들어 합이 138이 되려면 작은 숫자, 중간 숫자, 큰 숫자가 골고루 섞이게 됩니다.
          </p>
          <div className="mt-6 rounded-2xl bg-slate-900/50 p-6 border border-slate-800">
            <h3 className="text-lg font-semibold text-white">합계의 이론 분포</h3>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              1부터 45까지의 평균은 23이며 여섯 수의 합계 기댓값은 138입니다. 중복 없이 여섯 개를 뽑는 합계의 분포는 이산 분포이고, 평균을 중심으로 대칭입니다.
            </p>
          </div>
          <p className="mt-6 leading-8 text-slate-300">
            과거 당첨 합계 분포는 실제 추첨 기록에서 확인할 수 있습니다.
          </p>
        </section>

        <section className="panel">
          <h2 className="text-2xl font-semibold text-white">3. 합계 구간과 개별 조합의 차이</h2>
          <p className="mt-4 leading-8 text-slate-300">
            특정 합계 구간에 해당하는 조합이 많더라도 그 안의 조합 하나가 다른 조합보다 높은 당첨 확률을 가지는 것은 아닙니다. 합계 필터를 사용해도 한 조합의 확률은 높아지지 않습니다.
          </p>
        </section>
      </div>

      <section className="panel">
        <p className="eyebrow">다음 단계</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/stats" className="cta-button">
            당첨 번호 합계 통계 확인하기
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
