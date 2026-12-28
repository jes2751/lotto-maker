import type { Metadata } from "next";

import { createPageMetadata, siteConfig } from "@/lib/site";
import { AD_REVIEW_HOLD } from "@/components/ads/review-hold";

export const metadata: Metadata = createPageMetadata({
  locale: "ko",
  path: "/policies/ads",
  titleKo: "광고 정책",
  titleEn: "Advertising Policy",
  descriptionKo: `${siteConfig.name}의 광고 게재 기준, 무효 트래픽 방지 원칙 및 광고 기능의 운영 상태를 안내합니다.`,
  descriptionEn: `${siteConfig.name}'s ad placement, invalid traffic prevention, and advertising operation policy.`
});

const principles = [
  "광고 게재 영역에는 식별 표시를 적용하고, 본문 콘텐츠 및 서비스 인터페이스와 시각적으로 구분합니다.",
  "무효 트래픽(Invalid Traffic)을 유발할 수 있는 클릭 유도 문구, 오인 가능한 버튼 및 의도하지 않은 클릭을 일으키는 배치를 허용하지 않습니다.",
  "광고 배치는 통계 조회, 회차별 데이터 열람 등 핵심 정보에 대한 접근을 방해하지 않는 것을 원칙으로 합니다.",
  "콘텐츠가 없거나 정보가 불충분한 화면 및 미리보기·테스트 환경은 광고 게재 대상에서 제외하는 것을 원칙으로 합니다."
];

export default function AdsPolicyPage() {
  return (
    <div className="mx-auto flex max-w-4xl info-reading flex-col gap-4 px-4 py-6 sm:gap-8 sm:px-6 sm:py-12">
      <section className="panel">
        <p className="eyebrow">Ads Policy</p>
        <h1 className="mt-4 text-3xl font-semibold sm:text-4xl text-white">광고 정책</h1>
        <p className="mt-4 leading-8 text-slate-300">
          {siteConfig.name}은 Google AdSense 등 외부 광고 서비스를 검토하고 있습니다. 광고 기능을 활성화하는 경우
          콘텐츠와 광고의 구분, 무효 트래픽 방지 및 정보 접근성 확보를 운영 기준으로 삼습니다.
        </p>
      </section>

      <section className="panel">
        <h2 className="text-xl font-semibold sm:text-2xl text-white">광고 게재 및 콘텐츠 분리 원칙</h2>
        <ul className="mt-4 space-y-3 text-sm leading-7 text-slate-300">
          {principles.map((item) => (
            <li key={item}>- {item}</li>
          ))}
        </ul>
      </section>

      <section className="panel">
        <h2 className="text-xl font-semibold sm:text-2xl text-white">광고 연동 및 심사 상태</h2>
        <ul className="mt-4 space-y-3 text-sm leading-7 text-slate-300">
          <li>- 광고 연동 코드와 ads.txt(공인 디지털 판매자 정보) 파일이 구성되어 있습니다. 이는 광고 플랫폼의 심사 승인이나 실제 광고 게재를 의미하지 않습니다.</li>
          {AD_REVIEW_HOLD && (
            <li>- 광고 표시와 광고 스크립트 실행은 검토를 마칠 때까지 비활성화되어 있습니다.</li>
          )}
          <li>- 광고 플랫폼, 데이터 처리 범위 또는 게재 방식 변경 시 광고 정책과 개인정보처리방침을 함께 갱신합니다.</li>
          <li>- <a className="underline" href="https://support.google.com/adsense/answer/10502938?hl=ko">Google 게시자 정책</a> 및 <a className="underline" href="https://support.google.com/publisherpolicies/answer/10437794?hl=ko">개인정보 보호 공개 기준</a>을 참고합니다.</li>
        </ul>
      </section>
    </div>
  );
}
