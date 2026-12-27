import type { Metadata } from "next";

import { siteConfig } from "@/lib/site";
import { AD_REVIEW_HOLD } from "@/components/ads/review-hold";

export const metadata: Metadata = {
  title: `광고 정책 | ${siteConfig.name}`,
  description: `${siteConfig.name}의 광고 노출 원칙, Google AdSense 사용 기준, 광고와 콘텐츠 분리 원칙을 안내합니다.`
};

const principles = [
  "광고 영역은 항상 '광고'로 표시하고, 일반 콘텐츠와 명확히 구분합니다.",
  "광고를 클릭하도록 유도하는 문구, 버튼, 오해를 줄 수 있는 인터페이스는 사용하지 않습니다.",
  "추천 결과, 통계 데이터, 회차 조회 같은 핵심 기능 앞을 광고로 막지 않습니다.",
  "내용이 없거나 정보가 충분하지 않은 화면, 미리보기·테스트 환경에는 광고를 표시하지 않습니다."
];

export default function AdsPolicyPage() {
  return (
    <div className="mx-auto flex max-w-4xl info-reading flex-col gap-4 px-4 py-6 sm:gap-8 sm:px-6 sm:py-12">
      <section className="panel">
        <p className="eyebrow">Ads Policy</p>
        <h1 className="mt-4 text-3xl font-semibold sm:text-4xl text-white">광고 정책</h1>
        <p className="mt-4 leading-8 text-slate-300">
          {siteConfig.name}은 Google AdSense 운영 정책과 사용자 경험을 함께 고려해 광고를
          검토합니다. 광고를 표시하는 경우에도 콘텐츠를 방해하거나 조회·통계 기능을 가리지 않는 원칙을 적용합니다.
        </p>
      </section>

      <section className="panel">
        <h2 className="text-xl font-semibold sm:text-2xl text-white">운영 원칙</h2>
        <ul className="mt-4 space-y-3 text-sm leading-7 text-slate-300">
          {principles.map((item) => (
            <li key={item}>- {item}</li>
          ))}
        </ul>
      </section>

      <section className="panel">
        <h2 className="text-xl font-semibold sm:text-2xl text-white">현재 상태</h2>
        <ul className="mt-4 space-y-3 text-sm leading-7 text-slate-300">
          <li>- 광고 관련 코드와 ads.txt 파일이 있습니다. 이 사실 자체가 광고 심사 통과를 의미하지 않습니다.</li>
          {AD_REVIEW_HOLD && (
            <li>- 광고 표시와 광고 스크립트 실행은 검토를 마칠 때까지 비활성화되어 있습니다.</li>
          )}
          <li>- 광고 운영 방식이 바뀌면 이 페이지와 개인정보처리방침을 함께 갱신합니다.</li>
          <li>- <a className="underline" href="https://support.google.com/adsense/answer/10502938?hl=ko">Google 게시자 정책</a> 및 <a className="underline" href="https://support.google.com/publisherpolicies/answer/48182?hl=ko">AdSense 프로그램 정책</a>을 참고합니다.</li>
        </ul>
      </section>
    </div>
  );
}
