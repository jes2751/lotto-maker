import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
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
import { parseSupportConfig } from "../src/lib/support/config";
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
    SUPPORT_GENERAL_ENABLED:"1",SUPPORT_GENERAL_RETENTION_READY:"1",SUPPORT_RIGHTS_ENABLED:"1",SUPPORT_RIGHTS_PROCESS_APPROVED:"1",
    SUPPORT_ORIGIN:"https://lotto-maker.cloud",SUPPORT_ACCESS_ISSUER:"https://example-team.cloudflareaccess.com",SUPPORT_ACCESS_AUDIENCE:"a".repeat(64),
    SUPPORT_OWNER_SUB:"synthetic-owner-id",SUPPORT_TURNSTILE_SITEKEY:"synthetic-test-key",SUPPORT_TURNSTILE_SECRET:"synthetic-secret",
    SUPPORT_OPERATOR:"Synthetic test operator",SUPPORT_PRIVACY_NOTICE:"Synthetic retention, processing and contact notice, not a production setting.",SUPPORT_RIGHTS_PROCEDURE:"Synthetic owner verification and response procedure."};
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
  for(const key of ["SUPPORT_DB","SUPPORT_OPERATION_APPROVED","SUPPORT_LOGGING_REVIEWED","SUPPORT_RATE_RULES_READY","SUPPORT_ACCESS_ISSUER","SUPPORT_ACCESS_AUDIENCE","SUPPORT_OWNER_SUB","SUPPORT_TURNSTILE_SECRET","SUPPORT_OPERATOR","SUPPORT_PRIVACY_NOTICE"])assert.equal(parseSupportConfig({...full,[key]:undefined}),null);
  assert.equal(parseSupportConfig({...full,SUPPORT_ORIGIN:"https://preview.workers.dev"}),null);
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
  const rows=await store.listGeneral(now);
  assert.equal(rows.length,1);assert.equal(rows[0].expires_at, now+GENERAL_RETENTION_SECONDS);
  assert.deepEqual(await store.listGeneral(now+GENERAL_RETENTION_SECONDS),[]);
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
  const lookup=(id:string,pass:string)=>statusSupport(request("status",{receipt:id,code:pass,token:"test-token"}),config,deps);
  const wrong=await lookup(receipt,"a".repeat(64)), missing=await lookup("0".repeat(32),code);
  assert.equal(wrong.status,404);assert.deepEqual(await wrong.json(),await missing.json());
  assert.deepEqual(await (await lookup(receipt,code)).json(),{status:"received"});
  const list=()=>request("admin",{action:"list"});
  assert.equal((await adminSupport(list(),config,denied)).status,403);
  const admin=await (await adminSupport(list(),config,deps)).json();
  assert.equal(admin.rights.length,1);assert.equal(admin.general.length,0);
  assert.doesNotMatch(JSON.stringify(admin),/receipt_digest|synthetic-secret/);
  const advance=(from:string,to:string,confirmed=true)=>adminSupport(request("admin",{action:"advance",id:receipt,from,to,confirmed}),config,deps);
  assert.equal((await advance("received","completed")).status,400);
  assert.equal((await advance("received","verification",false)).status,400);
  assert.equal((await advance("received","verification")).status,200);
  assert.equal((await advance("received","verification")).status,409);
  assert.equal((await advance("verification","verified")).status,200);
  assert.equal((await advance("verified","completed")).status,200);
  assert.deepEqual(await(await lookup(receipt,code)).json(),{status:"completed"});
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
  const responses=await Promise.all(Array.from({length:32},()=>submitSupport(request("submit",fixture),config,deps)));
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
