import type { Metadata } from "next";
import Link from "next/link";

import { createPageMetadata } from "@/lib/site";

export const metadata: Metadata = {
  ...createPageMetadata({
    locale: "ko",
    path: "/contact",
    titleKo: "문의 / 운영 안내",
    titleEn: "Contact & Operations",
    descriptionKo:
      "Lotto Maker Lab의 일반 문의, 개인정보 권리 행사 및 처리 상태 조회 채널의 준비 상태를 안내합니다.",
    descriptionEn:
      "Operational notes for Lotto Maker Lab including current contact status and update principles."
  })
};

const disabledControl = "mt-2 w-full rounded-xl border border-white/15 bg-slate-950/30 px-3 py-3 text-sm text-slate-300 disabled:cursor-not-allowed disabled:opacity-70";

export default function ContactPage() {
  return (
    <div className="mx-auto flex max-w-4xl info-reading flex-col gap-4 px-4 py-6 sm:gap-8 sm:px-6 sm:py-12">
      <section className="panel">
        <p className="eyebrow">Contact</p>
        <h1 className="mt-4 text-3xl font-semibold sm:text-4xl text-white">문의 및 운영 안내</h1>
        <p className="mt-4 leading-8 text-slate-300">일반 문의와 개인정보 권리 행사를 별도로 안내합니다. 현재 두 접수 채널 모두 운영 준비 중입니다.</p>
        <p className="mt-4 rounded-xl border border-amber-400/25 bg-amber-400/10 p-3 text-sm text-amber-100" role="status">
          접수 기능 미운영 · 아래 화면은 입력 항목을 보여주는 예시입니다. 실제 문의가 전송되거나 저장되지 않습니다.
        </p>
      </section>

      <section className="panel" aria-labelledby="support-title">
        <h2 id="support-title" className="text-xl font-semibold sm:text-2xl text-white">일반 건의 및 오류 신고</h2>
        <p className="mt-3 text-sm leading-7 text-slate-300">화면 표시 오류, 통계 자료 정정 제안, 접근성 또는 서비스 이용 불편사항을 접수하기 위한 구성입니다.</p>
        <p className="mt-3 text-sm text-amber-100">성명, 전화번호, 이메일, 계정정보 등 개인정보나 비밀정보를 입력하지 마세요.</p>
        <details className="lab-disclosure"><summary className="text-sm font-semibold text-slate-300">입력 항목 예시 보기 · 미운영</summary><fieldset disabled className="mt-2 grid gap-3">
          <legend className="sr-only">일반 문의 접수 예시 · 미운영</legend>
          <label className="text-sm text-slate-300">문의 유형
            <select className={disabledControl} defaultValue="">
              <option value="">유형 선택</option>
              <option>화면 또는 접근성 오류</option>
              <option>데이터 정정 제안</option>
              <option>기타 서비스 건의</option>
            </select>
          </label>
          <label className="text-sm text-slate-300">관련 화면 (선택)
            <input className={disabledControl} type="text" placeholder="예: 통계 화면" maxLength={120} />
          </label>
          <label className="text-sm text-slate-300">문의 내용
            <textarea className={disabledControl} rows={4} maxLength={1000} placeholder="발생한 오류 또는 개선 의견을 설명하는 항목" />
          </label>
          <button type="button" disabled className="secondary-button min-h-11 w-full opacity-60 cursor-not-allowed sm:w-auto sm:justify-self-start">접수 준비 중</button>
        </fieldset></details>
      </section>

      <section className="panel" aria-labelledby="rights-title">
        <h2 id="rights-title" className="text-xl font-semibold sm:text-2xl text-white">개인정보 권리 행사</h2>
        <p className="mt-3 text-sm leading-7 text-slate-300">
          개인정보 열람, 정정·삭제, 처리정지 등 법령에 따른 권리 행사를 위한 별도 절차를 준비하고 있습니다.
          일반 문의에는 개인정보를 기재하지 마시고, 실제 접수 및 본인 또는 대리인 확인 절차가 준비될 때까지 아래 입력란을 사용하지 마세요.
        </p>
        <details className="lab-disclosure"><summary className="text-sm font-semibold text-slate-300">입력 항목 예시 보기 · 미운영</summary><fieldset disabled className="mt-2 grid gap-3">
          <legend className="sr-only">개인정보 권리 행사 접수 예시 · 미운영</legend>
          <label className="text-sm text-slate-300">요청 유형
            <select className={disabledControl} defaultValue="">
              <option value="">요청 유형 선택</option>
              <option>개인정보 열람</option>
              <option>개인정보 정정·삭제</option>
              <option>개인정보 처리정지</option>
              <option>기타 개인정보 문의</option>
            </select>
          </label>
          <button type="button" disabled className="secondary-button min-h-11 w-full opacity-60 cursor-not-allowed sm:w-auto sm:justify-self-start">권리 행사 접수 준비 중</button>
        </fieldset></details>
        <p className="mt-4 text-sm leading-7 text-slate-300">운영 개시 전에는 개인정보를 요청하거나 처리하지 않는 예시 화면입니다. 개인정보처리방침의 문의 채널 및 행사 방법 역시 실제 운영 준비가 끝난 뒤 안내합니다.</p>
        <Link href="/privacy" className="mt-3 inline-block text-teal underline">개인정보처리방침 확인</Link>
      </section>

      <section className="panel" aria-labelledby="lookup-title">
        <h2 id="lookup-title" className="text-xl font-semibold sm:text-2xl text-white">접수 내역 및 처리 상태 조회</h2>
        <p className="mt-3 text-sm leading-7 text-slate-300">향후 접수번호와 비밀 조회 코드로 접수 건의 상태를 개별 확인하는 방식입니다. 조회 코드는 다른 사람과 공유하지 않습니다. 비밀 코드가 본인 확인을 대신하는 것은 아닙니다.</p>
        <details className="lab-disclosure"><summary className="text-sm font-semibold text-slate-300">입력 항목 예시 보기 · 미운영</summary><fieldset disabled className="mt-2 grid gap-3">
          <legend className="sr-only">접수 상태 조회 예시 · 미운영</legend>
          <label className="text-sm text-slate-300">접수번호
            <input type="text" className={disabledControl} placeholder="접수번호" autoComplete="off" />
          </label>
          <label className="text-sm text-slate-300">비밀 조회 코드
            <input type="password" className={disabledControl} placeholder="비밀 조회 코드" autoComplete="off" />
          </label>
          <button type="button" disabled className="secondary-button min-h-11 w-full opacity-60 cursor-not-allowed sm:w-auto sm:justify-self-start">조회 준비 중</button>
        </fieldset></details>
        <p className="mt-4 text-sm text-slate-400">현재 접수번호 및 조회 코드는 발급되지 않으며, 접수 내역도 조회할 수 없습니다.</p>
      </section>

      <section className="panel">
        <h2 className="text-xl font-semibold sm:text-2xl text-white">운영 원칙</h2>
        <ul className="mt-4 space-y-3 text-sm leading-7 text-slate-300">
          <li>회차 자료와 통계는 외부 자료 제공 상태에 따라 반영이 지연될 수 있습니다.</li>
          <li>문의 및 개인정보 권리 행사 채널이 운영되면 실제 처리 담당자 및 이용 절차와 함께 공지합니다.</li>
        </ul>
      </section>
    </div>
  );
}
