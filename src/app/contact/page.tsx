import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { createPageMetadata } from "@/lib/site";
import { getSupportConfig } from "@/lib/support/config";
import { ContactForm } from "@/components/support/contact-form";
export const dynamic="force-dynamic";
export const metadata: Metadata = createPageMetadata({
  locale:"ko",path:"/contact",titleKo:"문의 / 운영 안내",titleEn:"Contact & Operations",
  descriptionKo:"일반 건의와 개인정보 권리 행사 채널의 운영 상태를 안내합니다.",
  descriptionEn:"Operational notes for suggestions and privacy rights."
});
export default async function ContactPage(){
  const config=getSupportConfig();
  // Do not load forms, script or sitekey on Preview/local origins.
  const h=config?await headers():null;
  const ready=h?.get("host")===config?.hostname&&config&&(config.general||config.rights)?config:null;
  return (
    <div className="mx-auto flex max-w-4xl info-reading flex-col gap-4 px-4 py-6 sm:gap-8 sm:px-6 sm:py-12">
      <section className="panel">
        <p className="eyebrow">Contact</p>
        <h1 className="mt-4 text-3xl font-semibold sm:text-4xl text-white">문의 및 운영 안내</h1>
        <p className="mt-4 leading-8 text-slate-300">일반 건의 및 오류 신고와 개인정보 권리 행사는 별도 절차입니다.</p>
        {!ready&&<p className="mt-4 research-note" role="status">접수 기능 미운영 · 현재 실제 문의가 전송되거나 저장되지 않습니다.</p>}
        {ready&&<p className="mt-4 text-sm text-slate-300">처리 담당: {ready.operator}</p>}
      </section>
      <section className="panel" aria-labelledby="support-title">
        <h2 id="support-title" className="text-xl font-semibold sm:text-2xl text-white">일반 건의 및 오류 신고</h2>
        <p className="mt-3 text-sm leading-7 text-slate-300">화면 오류, 자료 정정 제안, 이용 불편사항을 운영 개선에 활용합니다. 일반 건의에 개별 답변을 제공하지 않습니다.</p>
        {ready?.general?<><p className="mt-3 text-sm text-slate-300">성명, 전화번호, 이메일, 계정정보, 복권 사진·코드 등 개인정보나 비밀정보를 입력하지 마세요.</p><ContactForm kind="general" sitekey={ready.sitekey}/></>:<p className="mt-3 text-sm text-slate-400">현재 접수 준비 중입니다.</p>}
      </section>
      <section className="panel" aria-labelledby="rights-title">
        <h2 id="rights-title" className="text-xl font-semibold sm:text-2xl text-white">개인정보 권리 행사</h2>
        <p className="mt-3 text-sm text-slate-300">개인정보 열람, 정정·삭제, 처리정지, 동의 철회 등 권리 행사는 일반 건의와 달리 확인 및 응답 절차를 따릅니다.</p>
        {ready?.rights?<><p className="mt-3 text-sm text-slate-300 whitespace-pre-wrap">{ready.rightsProcedure}</p>
        <p className="mt-3 text-sm text-slate-300">주민등록번호, 신분증, 비밀번호, 계정·결제·복권 비밀정보를 이 양식에 기재하지 마세요. 별도 본인 또는 대리인 확인과 안전한 응답 절차를 진행합니다.</p><ContactForm kind="rights" sitekey={ready.sitekey}/></>:<p className="mt-3 text-sm text-slate-400">본인·대리인 확인 절차와 책임자 연락 수단이 확정되기 전까지 접수 기능을 제공하지 않습니다.</p>}
        <Link href="/privacy" className="mt-3 inline-block text-teal underline">개인정보처리방침 확인</Link>
      </section>
      {ready?.rights&&<section className="panel"><h2 className="text-xl font-semibold text-white">접수 내역 및 처리 상태 조회</h2><p className="mt-3 text-sm text-slate-300">상태만 조회합니다. 조회 코드는 본인 확인 또는 개인정보 제공 수단이 아닙니다.</p><ContactForm kind="status" sitekey={ready.sitekey}/></section>}
    </div>
  );
}
