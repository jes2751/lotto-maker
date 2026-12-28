"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
type Widget={render:(element:HTMLElement,options:Record<string,unknown>)=>string;remove:(id:string)=>void;reset:(id:string)=>void};
declare global {interface Window {turnstile?:Widget}}
let widgetLoader:Promise<Widget>|null=null;
function loadWidget():Promise<Widget>{
  if(window.turnstile)return Promise.resolve(window.turnstile);
  if(widgetLoader)return widgetLoader;
  widgetLoader=new Promise<Widget>((resolve,reject)=>{
    const script=document.createElement("script");
    script.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async=true;script.defer=true;script.referrerPolicy="no-referrer";
    const timer=window.setTimeout(()=>reject(new Error("widget timed out")),10000);
    script.onload=()=>{clearTimeout(timer);window.turnstile?resolve(window.turnstile):reject(new Error("widget unavailable"));};
    script.onerror=()=>{clearTimeout(timer);reject(new Error("widget unavailable"));};document.head.append(script);
  }).catch(error=>{widgetLoader=null;throw error;});
  return widgetLoader;
}
const control="mt-2 w-full rounded-xl border border-white/15 bg-slate-950/30 px-3 py-3 text-sm text-slate-300";
const states:Record<string,string>={received:"접수",verification:"본인 또는 대리인 확인 진행",verified:"확인 완료",completed:"처리 통지 완료",denied:"거절 사유 및 이의 절차 통지 완료"};
export function ContactForm({kind,sitekey}:{kind:"general"|"rights"|"status";sitekey:string}){
  const widgetRef=useRef<HTMLDivElement|null>(null),widgetId=useRef<string|null>(null),submitting=useRef(false);
  const [token,setToken]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState(""),[result,setResult]=useState<{received?:boolean;receipt?:string;code?:string;status?:string}|null>(null);
  useEffect(()=>{
    let disposed=false;setToken("");
    loadWidget().then(widget=>{
      if(disposed||!widgetRef.current)return;
      widgetId.current=widget.render(widgetRef.current,{sitekey,size:"flexible",action:"support-"+kind,callback:(value:string)=>setToken(value),"expired-callback":()=>setToken(""),"error-callback":()=>{setToken("");setError("보안 확인을 시작할 수 없습니다.");}});
    }).catch(()=>{if(!disposed)setError("보안 확인을 시작할 수 없습니다. 다시 접속해 주세요.");});
    return()=>{disposed=true;if(widgetId.current&&window.turnstile){window.turnstile.remove(widgetId.current);widgetId.current=null;}};
  },[sitekey,kind]);
  async function onSubmit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();if(submitting.current||!token)return;
    submitting.current=true;
    const form=event.currentTarget,values=new FormData(form);
    setBusy(true);setError("");setResult(null);
    try{
      const body=kind==="status"?{receipt:values.get("receipt"),code:values.get("code"),token}:kind==="general"?{kind,category:values.get("category"),screen:values.get("screen"),message:values.get("message"),token}:{kind,category:values.get("category"),message:values.get("message"),token};
      const response=await fetch(kind==="status"?"/api/support/status":"/api/support/submit",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),cache:"no-store",credentials:"same-origin",redirect:"error",signal:AbortSignal.timeout(15000)});
      const data=await response.json();
      if(!response.ok){setError(typeof data.error==="string"?data.error:"요청하지 못했습니다.");return;}
      setResult(data);form.reset();
    }catch{setError("요청을 확인할 수 없습니다. 잠시 후 다시 시도해 주세요.");}
    finally{submitting.current=false;setToken("");setBusy(false);if(widgetId.current)window.turnstile?.reset(widgetId.current);}
  }
  return (
    <form method="post" action={kind==="status"?"/api/support/status":"/api/support/submit"} onSubmit={onSubmit} className="mt-4 grid gap-4" autoComplete="off">
      {kind==="status"?<>
        <label>접수번호<input className={control} name="receipt" maxLength={32} required autoComplete="off"/></label>
        <label>비밀 조회 코드<input className={control} name="code" type="password" maxLength={64} required autoComplete="off"/></label>
      </>:<>
        <label>요청 유형<select className={control} name="category" required defaultValue=""><option value="" disabled>선택</option>{kind==="general"?<>
          <option value="display">화면 또는 접근성 오류</option><option value="data">데이터 정정 제안</option><option value="suggestion">기타 서비스 건의</option>
        </>:<>
          <option value="access">열람</option><option value="correct-delete">정정·삭제</option><option value="stop">처리정지</option><option value="withdraw-consent">동의 철회</option><option value="other">기타 개인정보 요청</option>
        </>}</select></label>
        {kind==="general"&&<label>관련 화면<select className={control} name="screen" defaultValue=""><option value="">선택하지 않음</option><option value="home">홈</option><option value="stats">통계</option><option value="research">연구</option><option value="draws">회차</option><option value="generate">생성</option><option value="check">대조</option><option value="guide">가이드</option><option value="other">기타</option></select></label>}
        <label>내용<textarea className={control} name="message" rows={4} minLength={5} maxLength={1000} required /></label>
      </>}
      <p className="text-sm text-slate-400">보안 확인을 위해 Cloudflare Turnstile을 사용합니다.</p>
      <div ref={widgetRef} className="min-w-0 overflow-auto" />
      <button type="submit" className="secondary-button min-h-11 disabled:opacity-50" disabled={busy||!token}>{kind==="status"?"상태 조회":"접수하기"}</button>
      {error&&<p role="alert" className="text-sm text-amber-200">{error}</p>}
      {result&&<div role="status" className="research-note break-all">
        {result.received&&<p>접수되었습니다.</p>}
        {result.receipt&&result.code&&<><p>접수번호: {result.receipt}</p><p>비밀 조회 코드: {result.code}</p><p>이 정보는 다시 발급되지 않습니다. 개인적으로 보관하세요. 코드는 상태 확인용이며 본인 확인 수단이 아닙니다.</p></>}
        {result.status&&<p>처리 상태: {states[result.status]??"확인 필요"}</p>}
      </div>}
    </form>
  );
}
