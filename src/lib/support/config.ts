import { getCloudflareContext } from "@opennextjs/cloudflare";

export interface Statement {
  bind(...values: (string | number)[]): Statement;
  run(): Promise<{ success: boolean; meta: { changes: number } }>;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ success: boolean; results: T[] }>;
}
export interface SupportDb { prepare(sql: string): Statement }
export type SupportEnv = Record<string, unknown> & { SUPPORT_DB?: SupportDb };
export interface PublishedSupportPolicy {
  operator:string;
  privacyNotice:string;
  alternateRightsChannel:string;
  rightsProcedure:string;
}
export interface SupportConfig {
  db: SupportDb;
  origin: string;
  hostname: string;
  sitekey: string;
  turnstileSecret: string;
  accessIssuer: string;
  accessAudience: string;
  ownerSub: string;
  admin: boolean;
  general: boolean;
  rights: boolean;
  rightsStatus: boolean;
  policy: PublishedSupportPolicy|null;
}
export interface SupportPublicState {
  policy:PublishedSupportPolicy|null;
  general:boolean;
  rights:boolean;
  rightsStatus:boolean;
  sitekey:string;
}
const str=(env:SupportEnv,key:string)=>typeof env[key]==="string"?(env[key] as string).trim():"";
export const SUPPORT_ORIGIN="https://lotto-maker.cloud";
export const SUPPORT_HOSTNAME=new URL(SUPPORT_ORIGIN).hostname;
const bounded=(value:string,min:number,max:number)=>value.length>=min&&value.length<=max;
const off:SupportPublicState={policy:null,general:false,rights:false,rightsStatus:false,sitekey:""};

/** Publication is independent of enrollment, Turnstile, admin and storage availability.
 * Keep the approved notice and alternate monitored contact available during suspension.
 */
export function parsePublishedPolicy(env:SupportEnv):PublishedSupportPolicy|null{
  const operator=str(env,"SUPPORT_OPERATOR"),privacyNotice=str(env,"SUPPORT_PRIVACY_NOTICE"),
    alternateRightsChannel=str(env,"SUPPORT_ALTERNATE_RIGHTS_CHANNEL"),rightsProcedure=str(env,"SUPPORT_RIGHTS_PROCEDURE");
  if(str(env,"SUPPORT_POLICY_PUBLISHED")!=="1" || str(env,"SUPPORT_ORIGIN")!==SUPPORT_ORIGIN
    || !bounded(operator,2,200)||!bounded(privacyNotice,30,3000)||!bounded(alternateRightsChannel,12,1000)
    || !bounded(rightsProcedure,12,1000))return null;
  return {operator,privacyNotice,alternateRightsChannel,rightsProcedure};
}

/** All settings are runtime bindings; no NEXT_PUBLIC_* flags are used. */
export function parseSupportConfig(env: SupportEnv): SupportConfig | null {
  if (str(env,"SUPPORT_OPERATION_APPROVED") !== "1" || str(env,"SUPPORT_LOGGING_REVIEWED") !== "1"
      || str(env,"SUPPORT_RATE_RULES_READY") !== "1" || !env.SUPPORT_DB?.prepare) return null;
  const admin = str(env,"SUPPORT_ADMIN_ENABLED")==="1";
  if (!admin) return null;
  const origin=str(env,"SUPPORT_ORIGIN"), accessIssuer=str(env,"SUPPORT_ACCESS_ISSUER");
  const accessAudience=str(env,"SUPPORT_ACCESS_AUDIENCE"), ownerSub=str(env,"SUPPORT_OWNER_SUB");
  const sitekey=str(env,"SUPPORT_TURNSTILE_SITEKEY"), turnstileSecret=str(env,"SUPPORT_TURNSTILE_SECRET");
  if (origin!==SUPPORT_ORIGIN || !/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(accessIssuer)
      || !/^[a-f0-9]{64}$/i.test(accessAudience) || !/^[a-zA-Z0-9-]{8,128}$/.test(ownerSub)) return null;
  const policy=parsePublishedPolicy(env);
  const publicReady = !!policy&&/^[0-9A-Za-z_-]{8,100}$/.test(sitekey)&&!!turnstileSecret;
  const general=publicReady&&str(env,"SUPPORT_GENERAL_ENABLED")==="1"&&str(env,"SUPPORT_GENERAL_RETENTION_READY")==="1";
  const rightsReady=publicReady&&str(env,"SUPPORT_RIGHTS_PROCESS_APPROVED")==="1";
  // New rights intake requires independently available receipt lookup.
  // Turning intake off never implicitly revokes status access.
  const rightsStatus=rightsReady&&str(env,"SUPPORT_RIGHTS_STATUS_ENABLED")==="1";
  const rights=rightsStatus&&str(env,"SUPPORT_RIGHTS_ENABLED")==="1";
  return {db:env.SUPPORT_DB,origin,hostname:SUPPORT_HOSTNAME,sitekey,turnstileSecret,accessIssuer,accessAudience,ownerSub,admin,general,rights,rightsStatus,policy};
}
export function getSupportEnv():SupportEnv{
  try{return getCloudflareContext().env as unknown as SupportEnv;}catch{return {};}
}
export function getSupportConfig(): SupportConfig|null {return parseSupportConfig(getSupportEnv());}
export function publicSupportState(env:SupportEnv,host:string|null):SupportPublicState{
  if(host!==SUPPORT_HOSTNAME)return {...off};
  const policy=parsePublishedPolicy(env), config=parseSupportConfig(env);
  return {policy,general:config?.general??false,rights:config?.rights??false,rightsStatus:config?.rightsStatus??false,
    sitekey:config&&(config.general||config.rights||config.rightsStatus)?config.sitekey:""};
}
export function enabledOnUrl(config:SupportConfig|null,url:string):config is SupportConfig {
  try { return !!config && new URL(url).origin===config.origin; }
  catch { return false; }
}
