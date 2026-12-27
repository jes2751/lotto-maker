import type { Metadata } from "next";
import Link from "next/link";

import { JsonLd } from "@/components/seo/json-ld";
import { getSiteUrl, siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "로또 핫 넘버와 콜드 넘버 분석: 통계적 회귀와 군중 심리",
  description: "최근 자주 나오는 로또 번호(핫 넘버)와 안 나오는 번호(콜드 넘버)의 수학적 의미와 통계적 회귀 현상을 분석합니다.",
  alternates: {
    canonical: "/guides/recent-hot-and-cold-numbers"
  }
};

export default function RecentHotAndColdNumbersGuidePage() {
  const siteUrl = getSiteUrl();

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-12 px-6 py-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: metadata.title as string,
          description: metadata.description as string,
          url: `${siteUrl}/guides/recent-hot-and-cold-numbers`,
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
          최근 자주 나온 번호(Hot)와 쉬고 있는 번호(Cold): 통계적 진실
        </h1>
        <p className="mt-6 leading-8 text-slate-300">
          로또 분석가들이 가장 많이 살펴보는 데이터 중 하나가 바로 "최근 10회, 혹은 20회 동안 얼마나 자주 출현했는가?" 입니다. 잘 나오는 번호는 계속 나올까요, 아니면 안 나오던 번호가 이제 나올 차례일까요? 통계학의 '평균으로의 회귀(Regression to the mean)' 이론을 통해 이를 파헤쳐 봅니다.
        </p>
      </section>

      <div className="grid gap-8">
        <section className="panel">
          <h2 className="text-2xl font-semibold text-white">1. 핫 넘버(Hot Numbers)의 착시 현상</h2>
          <p className="mt-4 leading-8 text-slate-300">
            최근 10주 동안 특정 번호(예: 34번)가 4번이나 당첨되었다고 가정해 보겠습니다. 사람들은 이를 '핫 넘버'라 부르며 "흐름을 탔다"고 믿습니다. 하지만 이는 전형적인 <strong className="text-white">도박사의 오류(Gambler's Fallacy)의 반대 형태인 '뜨거운 손의 오류(Hot Hand Fallacy)'</strong>입니다.
          </p>
          <p className="mt-4 leading-8 text-slate-300">
            로또 기계는 과거를 기억하지 못합니다. 34번이 최근 자주 나왔다고 해서 다음 추첨에서 기계가 34번을 더 쉽게 뽑아주는 구조적 이유는 전혀 없습니다. 단지 한정된 짧은 기간(표본) 안에서 우연히 발생한 분산(Variance)일 뿐입니다.
          </p>
        </section>

        <section className="panel">
          <h2 className="text-2xl font-semibold text-white">2. 콜드 넘버(Cold Numbers)와 '평균으로의 회귀'</h2>
          <p className="mt-4 leading-8 text-slate-300">
            반대로 20주 넘게 단 한 번도 나오지 않은 번호도 있습니다. 이를 '콜드 넘버(장기 미출현 번호)'라고 부릅니다. 사람들은 "이제 나올 때가 되었다"고 기대하며 이 번호를 선택합니다. 이것이 바로 도박사의 오류입니다.
          </p>
          <div className="mt-6 rounded-2xl bg-slate-900/50 p-6 border border-slate-800">
            <h3 className="text-lg font-semibold text-white">평균으로의 회귀 (Regression to the mean)</h3>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              공정한 독립 추첨을 많은 회차에 걸쳐 반복하면 각 번호가 당첨번호 6개에 포함된 회차의 비율은 6/45에 수렴합니다. 오래 나오지 않은 번호가 다음 회차에 더 자주 나온다는 뜻은 아닙니다. 다음 회차의 포함 확률도 6/45입니다.
            </p>
          </div>
        </section>

        <section className="panel">
          <h2 className="text-2xl font-semibold text-white">3. 과거 출현 통계를 어떻게 읽어야 할까?</h2>
          <p className="mt-4 leading-8 text-slate-300">
            핫·콜드 번호는 이미 관측된 출현 횟수를 설명하는 이름입니다. 표본 기간이 짧으면 우연한 차이가 크게 보일 수 있습니다. 이 정보는 다음 회차의 당첨 번호나 당첨금을 예측하지 못합니다.
          </p>
        </section>
      </div>

      <section className="panel">
        <p className="eyebrow">다음 단계</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/stats" className="cta-button">
            최근 핫/콜드 통계 보기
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
