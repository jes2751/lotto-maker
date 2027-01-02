import type { Metadata } from "next";

import { CheckerPanel } from "@/components/lotto/checker-panel";
import { JsonLd } from "@/components/seo/json-ld";
import { drawRepository } from "@/lib/lotto";
import { createPageMetadata, getSiteUrl, siteConfig } from "@/lib/site";
import { getRequestPreferences } from "@/lib/server-preferences";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getRequestPreferences();

  return createPageMetadata({
    locale,
    path: "/check",
    titleKo: "내 당첨 확인기",
    titleEn: "Lotto Winning Checker",
    descriptionKo:
      "내가 구매한 로또 번호를 입력하면 특정 회차의 당첨번호와 비교하여 당첨 여부와 등수를 즉시 확인할 수 있습니다.",
    descriptionEn:
      "Enter your lotto numbers and instantly check your winning status and prize rank against any draw round."
  });
}

export default async function CheckPage() {
  const draws = (await drawRepository.getAll()).map(({ round, drawDate, numbers, bonus }) => ({ round, drawDate, numbers, bonus }));
  const latestDraw = draws[0] ?? null;
  const siteUrl = getSiteUrl();

  if (!latestDraw) {
    return (
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-4 sm:px-6 sm:py-6">
        <section className="panel">
          <p className="eyebrow">내 당첨 확인기</p>
          <h1 className="mt-4 text-4xl font-semibold text-white">
            당첨 데이터 준비 중
          </h1>
          <p className="mt-4 leading-8 text-slate-300">
            아직 당첨번호 데이터가 준비되지 않았습니다. 잠시 후 다시 시도해주세요.
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-4 sm:px-6 sm:py-6">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "내 당첨 확인기",
          description:
            "로또 번호를 입력하면 특정 회차의 당첨번호와 비교하여 당첨 여부를 즉시 확인합니다.",
          url: `${siteUrl}/check`,
          applicationCategory: "Utility",
          operatingSystem: "All",
          isPartOf: {
            "@type": "WebSite",
            name: siteConfig.name,
            url: siteUrl
          }
        }}
      />

      <div>
        <h1 className="text-2xl font-semibold text-white sm:text-3xl">
          내 당첨 확인기
        </h1>
        <p className="mt-1 text-sm text-slate-300">
          회차와 번호 6개를 입력해 기기에서 비교합니다.
        </p>
      </div>

      <CheckerPanel latestDraw={latestDraw} draws={draws} />
      <p className="text-xs leading-relaxed text-slate-300">
        티켓 QR·검증번호는 공유하지 마세요. 실물 티켓과 <a href="https://m.dhlottery.co.kr/guide/wnrGuide" className="underline underline-offset-2" rel="noreferrer">동행복권 공식 안내</a>를 확인하세요.
      </p>

    </div>
  );
}
