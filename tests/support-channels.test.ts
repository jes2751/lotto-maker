import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ContactView } from "../src/components/support/contact-view";
import { PrivacyView } from "../src/components/support/privacy-view";
import { createRequire } from "node:module";
// Existing project @types/node is v20; the test runner uses Node 24 (node:sqlite).
interface SqlStatement {
  run(...params:(string|number)[]):{changes:number|bigint};
  get(...params:(string|number)[]):Record<string,unknown>|undefined;
  all(...params:(string|number)[]):Record<string,unknown>[];
}
interface SqlDatabase {exec(sql:string):void;prepare(sql:string):SqlStatement;close():void}
const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite") as {DatabaseSync:new(path:string)=>SqlDatabase};
import type { Statement,SupportDb,SupportConfig,SupportEnv } from "../src/lib/support/config";
import { parseSupportConfig,publicSupportState } from "../src/lib/support/config";
import { submitSupport,statusSupport,adminSupport } from "../src/lib/support/handlers";
import { d1Store, GENERAL_RETENTION_SECONDS } from "../src/lib/support/store";
import { verifyOwner,verifyTurnstile } from "../src/lib/support/security";
import { POST as actualSubmitRoute } from "../src/app/api/support/submit/route";
import { POST as actualAdminRoute } from "../src/app/api/support/admin/route";

function database(){
  // Real SQLite semantics using the same D1 SQL with synthetic data only.
  const sql=new DatabaseSync(":memory:");
  sql.exec(readFileSync("doc/support/schema.sql","utf8"));
  const db:SupportDb={prepare(query){
    const statement=sql.prepare(query);
    const build=(params:Array<string|number>):Statement=>({
      bind(...values){return build(values);},
      async run(){return {success:true,meta:{changes:Number(statement.run(...params).changes)}};},
      async first<T>(){return (statement.get(...params)??null) as T|null;},
      async all<T>(){return {success:true,results:statement.all(...params) as unknown as T[]};}
    });
    return build([]);
  }};
  return {sql,db};
}
function env(db:SupportDb):SupportEnv{
  return {SUPPORT_DB:db,SUPPORT_OPERATION_APPROVED:"1",SUPPORT_LOGGING_REVIEWED:"1",SUPPORT_RATE_RULES_READY:"1",
    SUPPORT_ADMIN_ENABLED:"1",SUPPORT_GENERAL_ENABLED:"1",SUPPORT_GENERAL_RETENTION_READY:"1",SUPPORT_RIGHTS_ENABLED:"1",SUPPORT_RIGHTS_PROCESS_APPROVED:"1",SUPPORT_RIGHTS_STATUS_ENABLED:"1",SUPPORT_POLICY_PUBLISHED:"1",
    SUPPORT_ORIGIN:"https://lotto-maker.cloud",SUPPORT_ACCESS_ISSUER:"https://example-team.cloudflareaccess.com",SUPPORT_ACCESS_AUDIENCE:"a".repeat(64),
    SUPPORT_OWNER_SUB:"synthetic-owner-id",SUPPORT_TURNSTILE_SITEKEY:"synthetic-test-key",SUPPORT_TURNSTILE_SECRET:"synthetic-secret",
    SUPPORT_OPERATOR:"Synthetic test operator",SUPPORT_ALTERNATE_RIGHTS_CHANNEL:"Synthetic monitored alternative contact.",SUPPORT_PRIVACY_NOTICE:"Synthetic retention, processing and contact notice, not a production setting.",SUPPORT_RIGHTS_PROCEDURE:"Synthetic owner verification and response procedure."};
}
const now=2030000000;
function request(path:string,body:unknown,origin="https://lotto-maker.cloud",host=origin){
  return new Request(host+"/api/support/"+path,{method:"POST",headers:{"content-type":"application/json",origin},body:JSON.stringify(body)});
}
const fixture={kind:"general",category:"display",screen:"stats",message:"synthetic fixture",token:"test-token"};
const deps={now:()=>now,challenge:async()=>true,owner:async()=>true};
const denied={...deps,owner:async()=>false};
test("runtime gates independently disable channels; missing config and previews cannot operate",async()=>{
  const {db,sql}=database();
  const full=env(db);assert.ok(parseSupportConfig(full)?.general&&parseSupportConfig(full)?.rights);
  assert.equal(parseSupportConfig({}),null);
  for(const key of ["SUPPORT_DB","SUPPORT_ADMIN_ENABLED","SUPPORT_OPERATION_APPROVED","SUPPORT_LOGGING_REVIEWED","SUPPORT_RATE_RULES_READY","SUPPORT_ACCESS_ISSUER","SUPPORT_ACCESS_AUDIENCE","SUPPORT_OWNER_SUB"])assert.equal(parseSupportConfig({...full,[key]:undefined}),null);
  assert.equal(parseSupportConfig({...full,SUPPORT_ORIGIN:"https://preview.workers.dev"}),null);
  for(const key of ["SUPPORT_TURNSTILE_SECRET","SUPPORT_OPERATOR","SUPPORT_PRIVACY_NOTICE"]){const adminOnly=parseSupportConfig({...full,[key]:undefined})!;assert.equal(adminOnly.admin,true);assert.equal(adminOnly.general,false);assert.equal(adminOnly.rights,false);}
  const generalOnly=parseSupportConfig({...full,SUPPORT_RIGHTS_PROCESS_APPROVED:"0"})!;
  assert.equal(generalOnly.rights,false);
  const rightsOnly=parseSupportConfig({...full,SUPPORT_GENERAL_RETENTION_READY:"0"})!;
  assert.equal(rightsOnly.general,false);
  assert.equal((await submitSupport(request("submit",fixture),null,deps)).status,503);
  assert.equal((await submitSupport(request("submit",fixture,"https://preview.workers.dev"),generalOnly,deps)).status,503);
  assert.equal((await submitSupport(request("submit",{kind:"rights",category:"access",message:"synthetic fixture",token:"test-token"}),generalOnly,deps)).status,503);
  assert.equal((await actualSubmitRoute(request("submit",fixture))).status,503);
  assert.equal((await actualAdminRoute(request("admin",{action:"list"}))).status,503);
  assert.equal(sql.prepare("SELECT count(*) n FROM support_general").get()?.n,0);
  sql.close();
});
test("strict POST validates body/origin/spam and only writes after checks; general scope expires",async()=>{
  const {db,sql}=database(),config=parseSupportConfig(env(db))!;
  assert.equal((await submitSupport(request("submit",fixture,"https://evil.example","https://lotto-maker.cloud"),config,deps)).status,400);
  assert.equal((await submitSupport(request("submit",{...fixture,email:"test@example.invalid"}),config,deps)).status,400);
  assert.equal((await submitSupport(request("submit",{...fixture,message:"test@example.invalid"}),config,deps)).status,400);
  assert.equal((await submitSupport(request("submit",{...fixture,message:"x".repeat(9000)}),config,deps)).status,400);
  assert.equal((await submitSupport(request("submit",fixture),config,{...deps,challenge:async()=>false})).status,400);
  assert.equal(sql.prepare("SELECT count(*) n FROM support_general").get()?.n,0);
  const result=await submitSupport(request("submit",fixture),config,deps);
  assert.equal(result.status,201);assert.deepEqual(await result.json(),{received:true});assert.match(result.headers.get("cache-control")??"",/no-store/);
  const store=d1Store(db);
  const rows=(await store.listGeneral(now)).rows;
  assert.equal(rows.length,1);assert.equal(rows[0].expires_at, now+GENERAL_RETENTION_SECONDS);
  assert.deepEqual((await store.listGeneral(now+GENERAL_RETENTION_SECONDS)).rows,[]);
  assert.equal((await adminSupport(request("admin",{action:"purge-general"}),config,{...deps,now:()=>now+GENERAL_RETENTION_SECONDS})).status,200);
  assert.equal(sql.prepare("SELECT count(*) n FROM support_general").get()?.n,0);
  sql.close();
});
test("rights receipt digest and status only; owner verification transitions compare-and-set",async()=>{
  const {db,sql}=database(), config=parseSupportConfig(env(db))!;
  const input={kind:"rights",category:"access",message:"synthetic rights fixture",token:"test-token"};
  const accepted=await submitSupport(request("submit",input),config,deps);
  assert.equal(accepted.status,201);
  const {receipt,code}=await accepted.json();
  assert.match(receipt,/^[a-f0-9]{32}$/);assert.match(code,/^[a-f0-9]{64}$/);
  const row=sql.prepare("SELECT * FROM support_rights").get()!;
  assert.notEqual(row.receipt_digest,code);assert.match(String(row.receipt_digest),/^[a-f0-9]{64}$/);
  let lookupNumber=0;
  const lookup=(id:string,pass:string)=>statusSupport(request("status",{receipt:id,code:pass,token:"status-token-"+(++lookupNumber)}),config,deps);
  const wrong=await lookup(receipt,"a".repeat(64)), missing=await lookup("0".repeat(32),code);
  assert.equal(wrong.status,404);assert.deepEqual(await wrong.json(),await missing.json());
  assert.deepEqual(await (await lookup(receipt,code)).json(),{status:"received"});
  const list=()=>request("admin",{action:"list",channel:"rights",group:"pending",cursor:null});
  assert.equal((await adminSupport(list(),config,denied)).status,403);
  const admin=await (await adminSupport(list(),config,deps)).json();
  assert.equal(admin.rows.length,1);assert.equal(admin.next,null);
  assert.doesNotMatch(JSON.stringify(admin),/receipt_digest|synthetic-secret/);
  const advance=(from:string,to:string,confirmed:unknown)=>adminSupport(request("admin",{action:"advance",id:receipt,from,to,confirmed}),config,deps);
  assert.equal((await advance("received","completed","result-notified")).status,400);
  assert.equal((await advance("received","verification",false)).status,400);
  assert.equal((await advance("received","verification","started")).status,200);
  assert.equal((await advance("received","verification","started")).status,409);
  assert.equal((await advance("verification","verified","identity-checked")).status,200);
  assert.equal((await advance("verified","completed","result-notified")).status,200);
  assert.deepEqual(await(await lookup(receipt,code)).json(),{status:"completed"});
  const audit=await (await adminSupport(request("admin",{action:"audit",id:receipt}),config,deps)).json();
  assert.equal(audit.history.length,3);
  assert.equal(audit.history[2].to_status,"completed");
  assert.equal(audit.history[2].changed_at,now);
  assert.doesNotMatch(JSON.stringify(audit),/receipt_digest|message/);
  assert.equal((await adminSupport(list(),config,deps)).status,200);
  assert.equal((await (await adminSupport(request("admin",{action:"list",channel:"rights",group:"terminal",cursor:null}),config,deps)).json()).rows.length,1);
  await d1Store(db).purgeGeneral(now+10000000);
  assert.equal(sql.prepare("SELECT count(*) n FROM support_rights").get()?.n,1);
  sql.close();
});
test("atomic hourly limits retain no IP/visitor ID and bound successful writes",async()=>{
  const {db,sql}=database(), store=d1Store(db);
  const result=await Promise.all(Array.from({length:12},()=>store.allow("synthetic-action",now,5)));
  assert.equal(result.filter(Boolean).length,5);
  assert.equal(sql.prepare("SELECT count FROM support_rate").get()?.count,5);
  assert.deepEqual(sql.prepare("PRAGMA table_info(support_rate)").all().map(x=>x.name),["bucket","action","count"]);
  const config=parseSupportConfig(env(db))!;
  const responses=await Promise.all(Array.from({length:32},(_,i)=>submitSupport(request("submit",{...fixture,token:"test-token-"+i}),config,deps)));
  assert.equal(responses.filter(r=>r.status===201).length,30);
  assert.equal(responses.filter(r=>r.status===429).length,2);
  assert.equal(sql.prepare("SELECT count(*) n FROM support_general").get()?.n,30);
  sql.close();
});
test("Turnstile verifies exact action and host, no client IP sent",async()=>{
  const {db,sql}=database(),config=parseSupportConfig(env(db))!;
  const fake=(value:unknown)=>async(_url:unknown,init?:RequestInit)=>{
    assert.equal(init?.redirect,"error");assert.ok(init?.signal);
    assert.doesNotMatch(String(init?.body),/remoteip/);
    return Response.json(value);
  };
  assert.equal(await verifyTurnstile(config,"token","support-general",fake({success:true,action:"support-general",hostname:config.hostname})),true);
  assert.equal(await verifyTurnstile(config,"token","support-general",fake({success:true,action:"support-rights",hostname:config.hostname})),false);
  assert.equal(await verifyTurnstile(config,"token","support-general",fake({success:true,action:"support-general",hostname:"evil.example"})),false);
  sql.close();
});
test("owner Access rejects unsigned/forged, wrong claims, and stale JWT",async()=>{
  const {db,sql}=database(),config=parseSupportConfig(env(db))!;
  const keys=await crypto.subtle.generateKey({name:"RSASSA-PKCS1-v1_5",modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:"SHA-256"},true,["sign","verify"]);
  const jwk=await crypto.subtle.exportKey("jwk",keys.publicKey);
  const fetcher=async(url:unknown)=>{assert.equal(url,config.accessIssuer+"/cdn-cgi/access/certs");return Response.json({keys:[{...jwk,kid:"fixture",alg:"RS256",use:"sig"}]});};
  const claims={iss:config.accessIssuer,aud:[config.accessAudience],sub:config.ownerSub,iat:now-1,exp:now+100,type:"app"};
  const token=async(p:object,h:object={alg:"RS256",kid:"fixture"})=>{
    const head=Buffer.from(JSON.stringify(h)).toString("base64url"),body=Buffer.from(JSON.stringify(p)).toString("base64url");
    const signature=await crypto.subtle.sign("RSASSA-PKCS1-v1_5",keys.privateKey,new TextEncoder().encode(head+"."+body));
    return head+"."+body+"."+Buffer.from(signature).toString("base64url");
  };
  const check=(jwt:string)=>verifyOwner(config,new Headers({"cf-access-jwt-assertion":jwt}),fetcher,now);
  const valid=await token(claims);assert.equal(await check(valid),true);
  assert.equal(await check(await token({...claims,sub:"attacker"})),false);
  assert.equal(await check(await token({...claims,aud:["wrong"]})),false);
  assert.equal(await check(await token({...claims,iss:"https://evil.example"})),false);
  assert.equal(await check(await token({...claims,exp:now})),false);
  assert.equal(await check(await token({...claims,nbf:now+1})),false);
  assert.equal(await check(await token(claims,{alg:"none",kid:"fixture"})),false);
  assert.equal(await check(valid.slice(0,valid.lastIndexOf(".")+1)+"AAAA"),false);
  assert.equal(await verifyOwner(config,new Headers({"cf-access-authenticated-user-email":"owner@example.invalid"}),fetcher,now),false);
  sql.close();
});

test("pre-hydration fallback cannot send receipt codes in query strings, and preview remains off",()=>{
  const form=readFileSync("src/components/support/contact-form.tsx","utf8");
  assert.match(form, /<form method="post" action=/);
  assert.match(form, /submitting\.current=true/);
  assert.doesNotMatch(form,/localStorage|sessionStorage|console\./);
  const config=readFileSync("wrangler.jsonc","utf8");
  assert.doesNotMatch(config,/SUPPORT_DB|SUPPORT_.*ENABLED/);
});

test("invalid challenges consume no accepted quota; parallel replay is atomically rejected",async()=>{
  const {db,sql}=database(),config=parseSupportConfig(env(db))!;
  for(let i=0;i<12;i++)assert.equal((await submitSupport(request("submit",{...fixture,token:"invalid-"+i}),config,{...deps,challenge:async()=>false})).status,400);
  assert.equal(sql.prepare("SELECT count(*) n FROM support_rate").get()?.n,0);
  const accepted=await Promise.all(Array.from({length:15},()=>submitSupport(request("submit",fixture),config,deps)));
  assert.equal(accepted.filter(r=>r.status===201).length,1);
  assert.equal(accepted.filter(r=>r.status===400).length,14);
  assert.equal(sql.prepare("SELECT count(*) n FROM support_token_claim").get()?.n,1);
  const off=parseSupportConfig({...env(db),SUPPORT_GENERAL_ENABLED:"0",SUPPORT_RIGHTS_ENABLED:"0"})!;
  assert.equal(off.general,false);assert.equal(off.rights,false);assert.equal(off.admin,true);
  assert.equal((await submitSupport(request("submit",fixture),off,deps)).status,503);
  assert.equal((await adminSupport(request("admin",{action:"purge-general"}),off,{...deps,now:()=>now+GENERAL_RETENTION_SECONDS})).status,200);
  assert.equal(sql.prepare("SELECT count(*) n FROM support_general").get()?.n,0);
  assert.equal(sql.prepare("SELECT count(*) n FROM support_token_claim").get()?.n,0);
  sql.close();
});
test("keyset paging preserves all same-time pending records and general records; refusal is explicit",async()=>{
  const {db,sql}=database(),store=d1Store(db),config=parseSupportConfig(env(db))!;
  for(let i=0;i<205;i++){
    const id=i.toString(16).padStart(32,"0");
    await store.createRights({id,category:"withdraw-consent",message:"synthetic",created_at:now,updated_at:now,status:"received"},"a".repeat(64));
    await store.createGeneral({id,category:"display",screen:"stats",message:"synthetic",created_at:now,expires_at:now+100});
  }
  for(const get of [()=>store.listRights("pending"),()=>store.listGeneral(now)]){
    const first=await get();assert.equal(first.rows.length,100);assert.ok(first.next);
  }
  for(const get of [(after:import("../src/lib/support/store").Cursor|null)=>store.listRights("pending",after),(after:import("../src/lib/support/store").Cursor|null)=>store.listGeneral(now,after)]){
    const ids:string[]=[];let cursor:import("../src/lib/support/store").Cursor|null=null;
    do{const result:import("../src/lib/support/store").Page<{id:string}>=await get(cursor);ids.push(...result.rows.map(r=>r.id));cursor=result.next;}while(cursor);
    assert.equal(ids.length,205);assert.equal(new Set(ids).size,205);
  }
  const id="0".repeat(32);
  const advance=(from:string,to:string,confirmed:unknown)=>adminSupport(request("admin",{action:"advance",id,from,to,confirmed}),config,deps);
  assert.equal((await advance("received","denied","lawful-refusal-notified")).status,400);
  assert.equal((await advance("received","verification","started")).status,200);
  assert.equal((await advance("verification","denied",true)).status,400);
  assert.equal((await advance("verification","denied","lawful-refusal-notified")).status,200);
  assert.equal((await store.listRights("terminal")).rows.length,1);
  assert.equal((await store.rightsAudit(id)).length,2);
  assert.equal((await adminSupport(request("admin",{action:"list",channel:"rights",group:"pending",cursor:{at:-1,id}}),config,deps)).status,400);
  sql.close();
});

test("published policy and existing receipt lookup survive suspension of new intake independently",async()=>{
  const {db,sql}=database(),full=env(db),config=parseSupportConfig(full)!;
  assert.equal(config.rightsStatus,true);
  const intake=await submitSupport(request("submit",{kind:"rights",category:"withdraw-consent",message:"synthetic request",token:"first-token"}),config,deps);
  assert.equal(intake.status,201);const receipt=await intake.json();
  const suspended={...full,SUPPORT_GENERAL_ENABLED:"0",SUPPORT_RIGHTS_ENABLED:"0"};
  const suspendedConfig=parseSupportConfig(suspended)!;
  assert.equal(suspendedConfig.rights,false);assert.equal(suspendedConfig.general,false);assert.equal(suspendedConfig.rightsStatus,true);
  assert.equal((await submitSupport(request("submit",fixture),suspendedConfig,deps)).status,503);
  assert.equal((await submitSupport(request("submit",{kind:"rights",category:"access",message:"synthetic request",token:"new-token"}),suspendedConfig,deps)).status,503);
  const status=await statusSupport(request("status",{receipt:receipt.receipt,code:receipt.code,token:"lookup-token"}),suspendedConfig,deps);
  assert.equal(status.status,200);assert.deepEqual(await status.json(),{status:"received"});
  const state=publicSupportState(suspended,"lotto-maker.cloud");
  const contact=renderToStaticMarkup(createElement(ContactView,{state})), privacy=renderToStaticMarkup(createElement(PrivacyView,{state}));
  assert.match(contact,/신규 온라인 접수 일시 중단/);assert.match(contact,/Synthetic monitored alternative contact/);
  assert.equal((contact.match(/<form /g)??[]).length,1);
  assert.match(contact,/name="code"/);assert.doesNotMatch(contact,/name="message"/);
  assert.match(privacy,/Synthetic retention/);assert.match(privacy,/SHA-256 해시/);assert.match(privacy,/15분간/);
  assert.match(privacy,/신규 권리 행사 온라인 접수: 중단/);assert.match(privacy,/기존 접수 상태 조회: 운영/);
  const outage=publicSupportState({...suspended,SUPPORT_DB:undefined,SUPPORT_ADMIN_ENABLED:"0",SUPPORT_TURNSTILE_SECRET:""},"lotto-maker.cloud");
  assert.equal(outage.rightsStatus,false);assert.equal(outage.sitekey,"");
  const fallback=renderToStaticMarkup(createElement(ContactView,{state:outage}));
  assert.match(fallback,/Synthetic monitored alternative contact/);assert.match(fallback,/온라인 상태 조회를 운영하지 않는 동안/);
  assert.doesNotMatch(fallback,/<form/);
  assert.match(renderToStaticMarkup(createElement(PrivacyView,{state:outage})),/Synthetic retention/);
  const initial=publicSupportState({},"lotto-maker.cloud"),preview=publicSupportState(full,"preview.workers.dev");
  assert.equal(initial.policy,null);assert.equal(preview.policy,null);assert.equal(preview.sitekey,"");
  assert.doesNotMatch(renderToStaticMarkup(createElement(ContactView,{state:initial})),/<form|Synthetic monitored/);
  assert.equal(parseSupportConfig({...full,SUPPORT_RIGHTS_STATUS_ENABLED:"0"})?.rights,false);
  assert.equal(parseSupportConfig({...full,SUPPORT_POLICY_PUBLISHED:"0"})?.rightsStatus,false);
  sql.close();
});
