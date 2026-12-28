import type { Metadata } from "next";
import Link from "next/link";

import { JsonLd } from "@/components/seo/json-ld";
import { getSiteUrl, siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "로또 1등 당첨 확률의 수학적 진실: 814만 분의 1과 기댓값",
  description: "8,145,060분의 1이라는 로또 1등 확률을 조합론으로 설명하고 당첨 확률과 당첨금이 다른 개념임을 알아봅니다.",
  alternates: {
    canonical: "/guides/lotto-probability-truth"
  }
};

export default function LottoProbabilityTruthPage() {
  const siteUrl = getSiteUrl();

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-12 px-6 py-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: metadata.title as string,
          description: metadata.description as string,
          url: `${siteUrl}/guides/lotto-probability-truth`,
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
          로또 1등 당첨 확률의 수학적 진실과 기댓값
        </h1>
        <p className="mt-6 leading-8 text-slate-300">
          공정한 로또 6/45에서 하나의 조합이 1등에 당첨될 확률은 8,145,060분의 1입니다. 이 숫자가 어떻게 계산되는지 알아봅니다.
        </p>
      </section>

      <div className="grid gap-8">
        <section className="panel">
          <h2 className="text-2xl font-semibold text-white">1. 8,145,060분의 1은 어떻게 나왔을까?</h2>
          <p className="mt-4 leading-8 text-slate-300">
            로또는 45개의 숫자 중 순서에 상관없이 6개를 고르는 게임입니다. 이를 고등학교 수학 시간에 배우는 조합(Combination) 공식으로 표현하면 <strong className="text-white">45C6</strong>이 됩니다.
          </p>
          <div className="mt-6 rounded-2xl bg-slate-900/50 p-6 border border-slate-800">
            <p className="text-sm leading-7 text-slate-300">
              계산식: (45 × 44 × 43 × 42 × 41 × 40) ÷ (6 × 5 × 4 × 3 × 2 × 1) = <strong className="text-white">8,145,060</strong>
            </p>
          </div>
          <p className="mt-6 leading-8 text-slate-300">
            즉, 이 세상에는 정확히 814만 5,060개의 서로 다른 로또 번호 조합이 존재합니다. 당신이 어떤 기발한 숫자를 고르든, 1, 2, 3, 4, 5, 6처럼 연달아 고르든 당첨될 확률은 <strong className="text-white">1 / 8,145,060</strong> 로 동일합니다.
          </p>
        </section>

        <section className="panel">
          <h2 className="text-2xl font-semibold text-white">2. 당첨 확률과 당첨금 분배는 다른 개념입니다</h2>
          <p className="mt-4 leading-8 text-slate-300">
            당첨 확률은 특정 조합이 추첨될 가능성입니다. 수령 금액은 해당 회차의 당첨금과 당첨 게임 수 등 실제 추첨 결과에 따라 달라집니다. 사이트 생성 기록은 실제 판매 기록이 아니므로 특정 조합의 공동 당첨자 수나 수령액을 예측할 수 없습니다.
          </p>
        </section>
        <section className="panel">
          <h2 className="text-2xl font-semibold text-white">3. 기댓값의 의미와 한계</h2>
          <p className="mt-4 leading-8 text-slate-300">
            기댓값은 가능한 각 결과의 값에 그 결과의 확률을 곱해 더한 값입니다. 단일 당첨 등수만으로 전체 기대 손익을 설명할 수 없습니다. 과거 통계나 생성기를 근거로 유리한 선택이라고 판단할 수 없습니다.
          </p>
        </section>
      </div>

      <section className="panel">
        <h2 className="text-2xl font-semibold text-white">4. 공정한 추첨이라는 전제</h2>
        <p className="mt-4 leading-8 text-slate-300">
          위 계산은 가능한 모든 6개 조합이 같은 확률로 나오는 추첨을 가정합니다. 이는 추첨 장비나 운영의 공정성을 실제로 감사했다는 의미가 아닙니다. 수학에서 계산한 확률과 실제 기록에서 센 상대도수를 구분해야 합니다.
        </p>
        <p className="mt-4 text-sm leading-7 text-slate-300">
          참고 자료: <a className="underline" href="https://www.dhlottery.co.kr/lt645/intro">동행복권 로또 6/45 공식 상품 안내(당첨 확률 항목)</a>, <a className="underline" href="https://openstax.org/books/introductory-statistics/pages/3-formula-review">OpenStax Introductory Statistics, 확률 공식 정리</a>. 공식 안내는 추첨 방식 확인용이며 구매 권유가 아닙니다.
        </p>
      </section>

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
