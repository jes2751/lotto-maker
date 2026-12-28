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
      <div className="mx-auto flex max-w-5xl flex-col gap-8 px-6 py-12">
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
    <div className="mx-auto flex max-w-5xl flex-col gap-8 px-6 py-12">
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
        <p className="eyebrow">Winning Checker</p>
        <h1 className="mt-4 text-4xl font-semibold text-white">
          내 당첨 확인기
        </h1>
        <p className="mt-4 leading-8 text-slate-300">
          구매한 로또 번호를 입력하면 해당 회차의 당첨번호와 비교하여 당첨 여부와 등수를 즉시 확인할 수 있습니다.
        </p>
      </div>

      <section className="research-panel info-reading">
        <h2 className="text-xl font-semibold text-white">QR 판독 준비 중</h2>
        <p className="research-caption mt-2">공식 티켓 형식과 실제 기기 검증이 완료되지 않아 QR 사진 및 카메라 판독은 제공하지 않습니다. 아래에서 회차와 번호를 직접 입력해 주세요.</p>
        <p className="research-caption mt-3">티켓 QR 사진·코드와 검증번호를 다른 사람과 공유하지 마세요. 실물 티켓과 공식 추첨 결과를 대조하세요.</p>
        <a href="https://m.dhlottery.co.kr/guide/wnrGuide" className="research-text-link mt-2" rel="noreferrer">동행복권 공식 당첨금 안내 →</a>
      </section>
      <p className="research-caption">보관된 공식 회차 {draws.length}건을 기기 안에서 대조합니다. 입력 번호는 서버로 전송하거나 저장하지 않습니다.</p>
      <CheckerPanel latestDraw={latestDraw} draws={draws} />
    </div>
  );
}
