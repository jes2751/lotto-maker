"use client";
import { useState,useRef } from "react";
import type { GeneralRecord,RightsRecord,RightsState,RightsGroup,Cursor,Page,RightsAudit } from "@/lib/support/store";

const labels:Record<string,string>={display:"화면 오류",data:"데이터 정정 제안",suggestion:"서비스 건의",access:"열람","correct-delete":"정정·삭제",stop:"처리정지","withdraw-consent":"동의 철회",other:"기타",received:"접수",verification:"본인·대리인 확인 중",verified:"확인 완료",completed:"처리 통지 완료",denied:"거절 사유 및 이의 절차 통지 완료"};
const next:Record<RightsState,RightsState|null>={received:"verification",verification:"verified",verified:"completed",completed:null,denied:null};
const attestations={verification:"started",verified:"identity-checked",completed:"result-notified",denied:"lawful-refusal-notified"} as const;
type View="pending"|"terminal"|"general";
export function AdminPanel(){
  const [view,setView]=useState<View>("pending");
  const [rows,setRows]=useState<Array<GeneralRecord|RightsRecord>>([]), [cursor,setCursor]=useState<Cursor|null>(null);
  const [busy,setBusy]=useState(false),[error,setError]=useState(""),[loaded,setLoaded]=useState(false),[attest,setAttest]=useState<string|null>(null),[audit,setAudit]=useState<{id:string;history:RightsAudit[]}|null>(null);
  const locking=useRef(false);
  async function call(body:unknown){
    const r=await fetch("/api/support/admin",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),credentials:"same-origin",cache:"no-store",redirect:"error",signal:AbortSignal.timeout(12000)});
    if(!r.ok)throw new Error("요청 실패");
    return await r.json();
  }
  async function load(target:View,after:Cursor|null,action?:unknown){
    if(locking.current)return;
    locking.current=true;setBusy(true);setError("");setAttest(null);setAudit(null);setView(target);
    try{
      if(action)await call(action);
      const p=await call({action:"list",channel:target==="general"?"general":"rights",group:target==="terminal"?"terminal":"pending",cursor:after}) as Page<GeneralRecord|RightsRecord>;
      setRows(p.rows);setCursor(p.next);setLoaded(true);
    }catch{setRows([]);setCursor(null);setLoaded(false);setError("처리할 수 없습니다. 접근 권한 및 운영 상태를 확인해 주세요.");}
    finally{locking.current=false;setBusy(false);}
  }
  async function loadAudit(id:string){
    if(locking.current)return;locking.current=true;setBusy(true);setError("");
    try{const result=await call({action:"audit",id});setAudit({id,history:result.history});}catch{setAudit(null);setError("상태 변경 이력을 조회할 수 없습니다.");}finally{locking.current=false;setBusy(false);}
  }
  const date=(value:number)=>new Date(value*1000).toLocaleString("ko-KR",{timeZone:"Asia/Seoul"});
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2">
        {([["pending","미처리 권리 행사"],["terminal","처리·거절 통지된 권리 행사"],["general","일반 건의"]] as const).map(([key,label])=><button key={key} aria-pressed={view===key} className="secondary-button min-h-11" disabled={busy} onClick={()=>void load(key,null)}>{label} 조회</button>)}
        <button className="secondary-button min-h-11" disabled={busy} onClick={()=>{if(window.confirm("접수 기능 중단 여부와 무관하게 보유기한이 지난 일반 건의와 오래된 제한 카운터만 파기할까요?"))void load(view,null,{action:"purge-general"});}}>만료 일반 건의 파기</button>
      </div>
      {error&&<p role="alert">{error}</p>}
      {loaded&&<section className="panel">
        <h2 className="text-xl font-semibold">{view==="pending"?"미처리 권리 행사 · 오래된 접수부터":view==="terminal"?"처리 또는 거절 통지 완료":"일반 건의 · 보유기한 내 최신부터"}</h2>
        <p className="text-sm text-slate-400">한 페이지 최대 100건. 최신 상태는 첫 페이지에서 다시 확인하세요.</p>
        {rows.length===0&&<p>접수 건 없음</p>}
        {rows.map(row=><article key={row.id} className="research-subpanel mt-3 break-words">
          {"expires_at" in row?<><p>{date(row.created_at)} · {labels[row.category]} · {row.screen||"화면 미지정"}</p><p className="whitespace-pre-wrap">{row.message}</p><p className="research-caption">파기 예정: {date(row.expires_at)}</p></>:<>
            <p>{date(row.created_at)} · {labels[row.category]} · {labels[row.status]}</p>
            <p className="research-caption">최근 상태 변경: {date(row.updated_at)}</p>
            <p className="research-caption break-all">접수번호: {row.id}</p><p className="whitespace-pre-wrap">{row.message}</p>
            <button className="secondary-button min-h-11" disabled={busy} onClick={()=>void loadAudit(row.id)}>상태 변경 이력</button>
            {audit?.id===row.id&&<ul className="text-sm">{audit.history.length?audit.history.map((a,i)=><li key={i}>{date(a.changed_at)} · {labels[a.from_status]} → {labels[a.to_status]}</li>):<li>변경 없음</li>}</ul>}
            {next[row.status]&&<>
              <label className="mt-3 flex items-start gap-2 text-sm"><input type="checkbox" checked={attest===row.id} onChange={e=>setAttest(e.currentTarget.checked?row.id:null)}/>
              {row.status==="received"?"승인된 확인 절차를 시작했습니다.":row.status==="verification"?"접수번호와 별개로 본인/대리인 권한을 확인했습니다.":"승인된 응답 경로로 법령에 따른 처리 결과를 통지했습니다."}</label>
              <div className="mt-2 flex flex-wrap gap-2">
                <button className="secondary-button min-h-11 disabled:opacity-50" disabled={busy||attest!==row.id} onClick={()=>{const target=next[row.status] as "verification"|"verified"|"completed";void load(view,null,{action:"advance",id:row.id,from:row.status,to:target,confirmed:attestations[target]});}}>{labels[next[row.status]!]} 처리</button>
                {row.status!=="received"&&<button className="secondary-button min-h-11" disabled={busy} onClick={()=>{if(window.confirm("법령에 따른 거절 근거, 사유 및 이의 절차를 승인된 경로로 실제 통지했습니까? 미처리 건을 임의 종결하지 마세요."))void load(view,null,{action:"advance",id:row.id,from:row.status,to:"denied",confirmed:attestations.denied});}}>거절 통지 완료</button>}
              </div>
            </>}
          </>}
        </article>)}
        <div className="mt-4 flex gap-2">
          <button className="secondary-button min-h-11" disabled={busy} onClick={()=>void load(view,null)}>첫 페이지</button>
          <button className="secondary-button min-h-11 disabled:opacity-50" disabled={busy||!cursor} onClick={()=>void load(view,cursor)}>다음 페이지</button>
        </div>
      </section>}
    </div>
  );
}
