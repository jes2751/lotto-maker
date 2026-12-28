import { getCloudflareContext } from "@opennextjs/cloudflare";

export interface Statement {
  bind(...values: (string | number)[]): Statement;
  run(): Promise<{ success: boolean; meta: { changes: number } }>;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ success: boolean; results: T[] }>;
}
export interface SupportDb { prepare(sql: string): Statement }
export type SupportEnv = Record<string, unknown> & { SUPPORT_DB?: SupportDb };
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
  operator: string;
  rightsProcedure: string;
  privacyNotice: string;
}
const str=(env:SupportEnv,key:string)=>typeof env[key]==="string"?(env[key] as string).trim():"";

/** All settings are runtime bindings. In particular none are NEXT_PUBLIC_* flags. */
export function parseSupportConfig(env: SupportEnv): SupportConfig | null {
  if (str(env,"SUPPORT_OPERATION_APPROVED") !== "1" || str(env,"SUPPORT_LOGGING_REVIEWED") !== "1"
      || str(env,"SUPPORT_RATE_RULES_READY") !== "1" || !env.SUPPORT_DB?.prepare) return null;
  const generalRetention = str(env,"SUPPORT_GENERAL_RETENTION_READY")==="1";
  const generalRequested = str(env,"SUPPORT_GENERAL_ENABLED")==="1" && generalRetention;
  const rightsProcedure = str(env,"SUPPORT_RIGHTS_PROCEDURE");
  const rightsRequested = str(env,"SUPPORT_RIGHTS_ENABLED")==="1" && str(env,"SUPPORT_RIGHTS_PROCESS_APPROVED")==="1" && rightsProcedure.length>=12 && rightsProcedure.length<=1000;
  const admin = str(env,"SUPPORT_ADMIN_ENABLED")==="1";
  if (!admin) return null;
  const origin=str(env,"SUPPORT_ORIGIN"), accessIssuer=str(env,"SUPPORT_ACCESS_ISSUER");
  const accessAudience=str(env,"SUPPORT_ACCESS_AUDIENCE"), ownerSub=str(env,"SUPPORT_OWNER_SUB");
  const sitekey=str(env,"SUPPORT_TURNSTILE_SITEKEY"), turnstileSecret=str(env,"SUPPORT_TURNSTILE_SECRET");
  const operator=str(env,"SUPPORT_OPERATOR"), privacyNotice=str(env,"SUPPORT_PRIVACY_NOTICE");
  if (origin!=="https://lotto-maker.cloud" || !/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(accessIssuer)
      || !/^[a-f0-9]{64}$/i.test(accessAudience) || !/^[a-zA-Z0-9-]{8,128}$/.test(ownerSub)
      ) return null;
  const publicReady = /^[0-9A-Za-z_-]{8,100}$/.test(sitekey) && !!turnstileSecret && operator.length>=2 && operator.length<=200 && privacyNotice.length>=30 && privacyNotice.length<=3000;
  const general=publicReady&&generalRequested, rights=publicReady&&rightsRequested;
  return {db:env.SUPPORT_DB,origin,hostname:new URL(origin).hostname,sitekey,turnstileSecret,accessIssuer,accessAudience,ownerSub,admin,general,rights,operator,rightsProcedure,privacyNotice};
}
export function getSupportConfig(): SupportConfig | null {
  try { return parseSupportConfig(getCloudflareContext().env as unknown as SupportEnv); }
  catch { return null; }
}
export function enabledOnUrl(config:SupportConfig|null,url:string):config is SupportConfig {
  try { return !!config && new URL(url).origin===config.origin; }
  catch { return false; }
}
