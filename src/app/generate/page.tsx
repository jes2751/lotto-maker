import type { Metadata } from "next";

import { GeneratorPanel } from "@/components/lotto/generator-panel";
import { drawRepository } from "@/lib/lotto";
import { createPageMetadata } from "@/lib/site";

export const metadata: Metadata = {
  ...createPageMetadata({
    locale: "ko",
    path: "/generate",
    titleKo: "번호 생성기",
    titleEn: "Lotto Number Generator",
    descriptionKo:
      "번호 생성 방식과 조건을 이해하는 참고용 화면입니다. 생성 방식은 당첨 확률을 높이지 않습니다.",
    descriptionEn:
      "Generate illustrative number sets locally using random selection or input filters. Historical weighting is unavailable."
  })
};

export default async function GeneratePage() {
  const latestDraw = await drawRepository.getLatest();
  const targetRound = latestDraw ? latestDraw.round + 1 : null;
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 sm:py-8">
      <section aria-labelledby="generator-title">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <h1 id="generator-title" className="text-2xl font-semibold text-white sm:text-3xl">번호 생성기</h1>
          <p className="text-sm text-slate-300 tabular-nums">대상 회차 {targetRound ? `${targetRound}회` : "준비 중"}</p>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">모든 6개 번호 조합의 1등 당첨 확률은 동일합니다. 실제 복권 구매가 아닙니다.</p>
      </section>

      <div id="generator-panel">
        <GeneratorPanel targetRound={targetRound} />
      </div>

      <details className="rounded-2xl border border-white/10 p-4">
        <summary className="flex min-h-[44px] cursor-pointer items-center text-base font-semibold text-white">생성기 이용 가이드 · 혼합·빈도 방식 검토 중</summary>
        <div className="mt-4 grid gap-6 text-sm leading-7 text-slate-300 md:grid-cols-2">
          <div>
            <h3 className="font-semibold text-white">로또 번호 생성의 통계적 의미</h3>
            <p className="mt-2">
              과거 당첨 기록은 이미 발생한 결과를 설명합니다. 사이트 생성 통계 역시 실제 복권 판매 내역을 집계한 것이 아닙니다. 이를 통해 미래 당첨금이나 당첨 확률을 판단할 수 없습니다.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-white">생성 방식 설명</h3>
            <p className="mt-2">
              <strong className="text-white">혼합·빈도 방식:</strong> 기초 자료 검증이 완료될 때까지 제공하지 않습니다.<br />
              <strong className="text-white">랜덤 방식:</strong> 과거 기록을 사용하지 않습니다.<br />
              <strong className="text-white">필터 방식:</strong> 입력된 홀짝 비율 및 연속 번호 등 조건을 적용합니다.
            </p>
          </div>
        </div>
      </details>
    </div>
  );
}
