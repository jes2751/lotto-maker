import { timingSafeEqual } from "node:crypto";
import type { SupportConfig } from "./config";

export const MAX_BODY_BYTES=8192;
export function json(status:number, body:unknown): Response {
  return Response.json(body,{status,headers:{"Cache-Control":"no-store, max-age=0","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","X-Robots-Tag":"noindex"}});
}
export class InvalidInput extends Error {}
export async function strictBody(request:Request,origin:string):Promise<Record<string,unknown>> {
  const url=new URL(request.url);
  if(request.method!=="POST"||url.origin!==origin||url.search||request.headers.get("origin")!==origin||
    request.headers.get("sec-fetch-site")==="cross-site"||request.headers.get("content-type")?.split(";")[0].trim().toLowerCase()!=="application/json") throw new InvalidInput();
  const declared=request.headers.get("content-length");
  if(declared!==null && (!/^\d+$/.test(declared)||Number(declared)>MAX_BODY_BYTES)) throw new InvalidInput();
  if(!request.body)throw new InvalidInput();
  const reader=request.body.getReader(), chunks:Uint8Array[]=[];
  let size=0;
  try {
    while(true){const {done,value}=await reader.read(); if(done)break;size+=value.byteLength;
      if(size>MAX_BODY_BYTES){await reader.cancel();throw new InvalidInput();} chunks.push(value);}
    const bytes=new Uint8Array(size);let pos=0;for(const chunk of chunks){bytes.set(chunk,pos);pos+=chunk.length;}
    const data:unknown=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
    if(!data||typeof data!=="object"||Array.isArray(data))throw new InvalidInput();
    return data as Record<string,unknown>;
  }catch{throw new InvalidInput();}finally{reader.releaseLock();}
}
export function exactKeys(data:Record<string,unknown>, keys:string[]) {
  if(Object.keys(data).length!==keys.length||keys.some(key=>!Object.hasOwn(data,key)))throw new InvalidInput();
}
export function text(data:unknown,max:number,min=1): string {
  if(typeof data!=="string")throw new InvalidInput();
  const value=data.trim();
  if(value.length<min||value.length>max||/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(value))throw new InvalidInput();
  return value;
}
export function pick<T extends string>(value:unknown,choices:readonly T[]):T{
  if(typeof value!=="string"||!choices.includes(value as T))throw new InvalidInput();
  return value as T;
}
export function randomToken(size:number):string { return Buffer.from(crypto.getRandomValues(new Uint8Array(size))).toString("hex"); }
export async function digest(value:string):Promise<string>{return Buffer.from(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value))).toString("hex");}
export function equalDigest(left:string,right:string):boolean {
  if(!/^[0-9a-f]{64}$/.test(left)||!/^[0-9a-f]{64}$/.test(right))return false;
  return timingSafeEqual(Buffer.from(left,"hex"),Buffer.from(right,"hex"));
}
export async function verifyTurnstile(config:SupportConfig,token:string,action:string,fetcher:typeof fetch=fetch):Promise<boolean>{
  try{
    const response=await fetcher("https://challenges.cloudflare.com/turnstile/v0/siteverify",{
      method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({secret:config.turnstileSecret,response:token}),
      redirect:"error",cache:"no-store",signal:AbortSignal.timeout(5000)
    });
    if(!response.ok)return false;
    const result=await response.json() as {success?:boolean;action?:string;hostname?:string};
    return result.success===true&&result.action===action&&result.hostname===config.hostname;
  }catch{return false;}
}
/** Verify Access identity cryptographically; no trust in email/header claims. */
export async function verifyOwner(config:SupportConfig,headers:Headers,fetcher:typeof fetch=fetch,now=Math.floor(Date.now()/1000)):Promise<boolean>{
  try{
    const token=headers.get("cf-access-jwt-assertion");
    if(!token||token.length>12000||!(/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token)))return false;
    const [h,p,s]=token.split(".");
    const header=JSON.parse(Buffer.from(h,"base64url").toString("utf8")) as {alg?:string;kid?:string;typ?:string};
    const claims=JSON.parse(Buffer.from(p,"base64url").toString("utf8")) as {iss?:string;aud?:string[];exp?:number;nbf?:number;iat?:number;sub?:string;type?:string};
    if(header.alg!=="RS256"||typeof header.kid!=="string"||!header.kid||header.kid.length>128||claims.iss!==config.accessIssuer
      ||!Array.isArray(claims.aud)||!claims.aud.includes(config.accessAudience)||claims.sub!==config.ownerSub||claims.type!=="app"
      ||!Number.isSafeInteger(claims.exp)||claims.exp!<=now||!Number.isSafeInteger(claims.iat)||claims.iat!>now
      ||(claims.nbf!==undefined&&(!Number.isSafeInteger(claims.nbf)||claims.nbf>now)))return false;
    const response=await fetcher(config.accessIssuer+"/cdn-cgi/access/certs",{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(5000)});
    if(!response.ok)return false;
    const jwks=await response.json() as {keys?: Array<JsonWebKey&{kid?:string;alg?:string;use?:string}>};
    const keys=jwks.keys?.filter(key=>key.kid===header.kid&&key.kty==="RSA"&&(!key.alg||key.alg==="RS256")&&(!key.use||key.use==="sig"))??[];
    if(keys.length!==1)return false;
    const key=await crypto.subtle.importKey("jwk",keys[0],{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["verify"]);
    return await crypto.subtle.verify("RSASSA-PKCS1-v1_5",key,Buffer.from(s,"base64url"),new TextEncoder().encode(h+"."+p));
  }catch{return false;}
}
