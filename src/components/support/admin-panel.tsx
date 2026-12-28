"use client";
import { useState } from "react";
import type { GeneralRecord,RightsRecord,RightsState } from "@/lib/support/store";

const labels:Record<string,string>={display:"화면 오류",data:"데이터 정정 제안",suggestion:"서비스 건의",access:"열람","correct-delete":"정정·삭제",stop:"처리정지",other:"기타",received:"접수",verification:"본인·대리인 확인 중",verified:"확인 완료",completed:"처리 통지 완료",closed:"종결"};
const next:Record<RightsState,RightsState|null>={received:"verification",verification:"verified",verified:"completed",completed:null,closed:null};
export function AdminPanel({general,rights}:{general:boolean;rights:boolean}){
  const [rows,setRows]=useState<{general:GeneralRecord[];rights:RightsRecord[]}>({general:[],rights:[]});
  const [busy,setBusy]=useState(false),[error,setError]=useState(""),[loaded,setLoaded]=useState(false);
  const [attest,setAttest]=useState<string|null>(null);
  async function call(body:unknown){
    const r=await fetch("/api/support/admin",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),credentials:"same-origin",cache:"no-store",redirect:"error",signal:AbortSignal.timeout(12000)});
    if(!r.ok)throw new Error("요청 실패");
    return await r.json();
  }
  async function refresh(action?:unknown){
    if(busy)return;
    setBusy(true);setError("");setAttest(null);
    try{if(action)await call(action);setRows(await call({action:"list"}));setLoaded(true);}
    catch{setRows({general:[],rights:[]});setLoaded(false);setError("처리할 수 없습니다. 접근 권한 및 운영 상태를 확인해 주세요.");}
    finally{setBusy(false);}
  }
  const date=(value:number)=>new Date(value*1000).toLocaleString("ko-KR",{timeZone:"Asia/Seoul"});
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2">
        <button className="secondary-button min-h-11" disabled={busy} onClick={()=>void refresh()}>접수 목록 조회 / 새로 고침</button>
        {general&&<button className="secondary-button min-h-11" disabled={busy} onClick={()=>{if(window.confirm("보유기한이 만료된 일반 건의와 오래된 제한 카운터만 파기할까요?"))void refresh({action:"purge-general"});}}>만료 일반 건의 파기</button>}
      </div>
      {error&&<p role="alert">{error}</p>}
      {loaded&&general&&<section className="panel"><h2>일반 건의 (최근 최대 100건, 보유기한 내)</h2>
        {rows.general.length===0&&<p>접수 건 없음</p>}
        {rows.general.map(row=><article key={row.id} className="research-subpanel mt-3 break-words"><p>{date(row.created_at)} · {labels[row.category]} · {row.screen||"화면 미지정"}</p><p className="whitespace-pre-wrap">{row.message}</p><p className="research-caption">파기 예정: {date(row.expires_at)}</p></article>)}
      </section>}
      {loaded&&rights&&<section className="panel"><h2>개인정보 권리 행사 (최대 100건, 미종결 우선)</h2>
        {rows.rights.length===0&&<p>접수 건 없음</p>}
        {rows.rights.map(row=><article key={row.id} className="research-subpanel mt-3 break-words">
          <p>{date(row.created_at)} · {labels[row.category]} · {labels[row.status]}</p>
          <p className="research-caption break-all">접수번호: {row.id}</p><p className="whitespace-pre-wrap">{row.message}</p>
          {next[row.status]&&<>
            <label className="mt-3 flex items-start gap-2 text-sm"><input type="checkbox" checked={attest===row.id} onChange={e=>setAttest(e.currentTarget.checked?row.id:null)}/>
            {row.status==="received"?"승인된 확인 절차를 시작했습니다.":row.status==="verification"?"접수번호와 별개로 본인/대리인 권한을 확인했습니다.":"승인된 응답 경로로 법령에 따른 처리 결과를 통지했습니다."}</label>
            <div className="mt-2 flex flex-wrap gap-2"><button className="secondary-button min-h-11 disabled:opacity-50" disabled={busy||attest!==row.id} onClick={()=>void refresh({action:"advance",id:row.id,from:row.status,to:next[row.status],confirmed:true})}>{labels[next[row.status]!]} 처리</button>
            <button className="secondary-button min-h-11" disabled={busy} onClick={()=>{if(window.confirm("승인된 절차로 종결 사유 및 필요한 통지를 확인했습니까?"))void refresh({action:"advance",id:row.id,from:row.status,to:"closed",confirmed:true});}}>종결</button></div>
          </>}
        </article>)}
      </section>}
    </div>
  );
}
