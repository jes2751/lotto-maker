import Link from "next/link";
import { ContactForm } from "@/components/support/contact-form";
import type { SupportPublicState } from "@/lib/support/config";
export function ContactView({state}:{state:SupportPublicState}){
  return (
    <div className="mx-auto flex max-w-4xl info-reading flex-col gap-4 px-4 py-6 sm:gap-8 sm:px-6 sm:py-12">
      <section className="panel">
        <p className="eyebrow">Contact</p>
        <h1 className="mt-4 text-3xl font-semibold sm:text-4xl text-white">문의 및 운영 안내</h1>
        <p className="mt-4 leading-8 text-slate-300">일반 건의 및 오류 신고와 개인정보 권리 행사는 별도 절차입니다.</p>
        {!state.policy&&<p className="mt-4 research-note" role="status">접수 기능 미운영 · 현재 실제 문의가 전송되거나 저장되지 않습니다.</p>}
        {state.policy&&<><p className="mt-4 text-sm text-slate-300">처리 담당: {state.policy.operator}</p>
          {!state.general&&!state.rights&&<p className="mt-3 research-note" role="status">신규 온라인 접수 일시 중단 · 기존 접수 건의 처리 및 필요한 권리 행사 절차는 별도로 유지됩니다.</p>}</>}
      </section>
      <section className="panel" aria-labelledby="support-title">
        <h2 id="support-title" className="text-xl font-semibold sm:text-2xl text-white">일반 건의 및 오류 신고</h2>
        <p className="mt-3 text-sm leading-7 text-slate-300">화면 오류, 자료 정정 제안, 이용 불편사항을 운영 개선에 활용합니다. 일반 건의에 개별 답변을 제공하지 않습니다.</p>
        {state.general?<><p className="mt-3 text-sm text-slate-300">성명, 전화번호, 이메일, 계정정보, 복권 사진·코드 등 개인정보나 비밀정보를 입력하지 마세요.</p><ContactForm kind="general" sitekey={state.sitekey}/></>:<p className="mt-3 text-sm text-slate-400">{state.policy?"신규 일반 건의 접수를 운영하지 않습니다.":"현재 접수 준비 중입니다."}</p>}
      </section>
      <section className="panel" aria-labelledby="rights-title">
        <h2 id="rights-title" className="text-xl font-semibold sm:text-2xl text-white">개인정보 권리 행사</h2>
        <p className="mt-3 text-sm text-slate-300">개인정보 열람, 정정·삭제, 처리정지, 동의 철회 등 권리 행사는 일반 건의와 달리 확인 및 응답 절차를 따릅니다.</p>
        {state.policy&&<div className="mt-3 text-sm text-slate-300 whitespace-pre-wrap"><p>{state.policy.rightsProcedure}</p><p className="mt-2"><strong>대체 권리 행사 연락 수단</strong><br/>{state.policy.alternateRightsChannel}</p></div>}
        {state.rights?<>
        <p className="mt-3 text-sm text-slate-300">주민등록번호, 신분증, 비밀번호, 계정·결제·복권 비밀정보를 이 양식에 기재하지 마세요. 별도 본인 또는 대리인 확인과 안전한 응답 절차를 진행합니다.</p><ContactForm kind="rights" sitekey={state.sitekey}/></>:<p className="mt-3 text-sm text-slate-400">{state.policy?"신규 온라인 접수는 중단되었습니다. 위 대체 연락 수단으로 권리 행사를 요청할 수 있습니다.":"본인·대리인 확인 절차와 책임자 연락 수단이 확정되기 전까지 접수 기능을 제공하지 않습니다."}</p>}
        <Link href="/privacy" className="mt-3 inline-block text-teal underline">개인정보처리방침 확인</Link>
      </section>
      {state.rightsStatus&&<section className="panel"><h2 className="text-xl font-semibold text-white">접수 내역 및 처리 상태 조회</h2><p className="mt-3 text-sm text-slate-300">상태만 조회합니다. 조회 코드는 본인 확인 또는 개인정보 제공 수단이 아닙니다.</p><ContactForm kind="status" sitekey={state.sitekey}/></section>}
    {state.policy&&!state.rightsStatus&&<p className="research-note">온라인 상태 조회를 운영하지 않는 동안 기존 접수 건은 위의 대체 권리 행사 연락 수단으로 확인할 수 있습니다.</p>}
    </div>
  );
}
