import type { SupportDb } from "./config";
export const GENERAL_RETENTION_SECONDS=30*24*60*60;
export const TOKEN_RETENTION_SECONDS=15*60;
export const PAGE_SIZE=100;
export const RIGHTS_STATES=["received","verification","verified","completed","denied"] as const;
export type RightsState=typeof RIGHTS_STATES[number];
export type RightsGroup="pending"|"terminal";
export interface GeneralRecord {id:string;category:string;screen:string;message:string;created_at:number;expires_at:number}
export interface RightsRecord {id:string;category:string;message:string;created_at:number;status:RightsState;updated_at:number}
export interface RightsAudit {request_id:string;from_status:RightsState;to_status:RightsState;changed_at:number}
export interface Cursor {at:number;id:string}
export interface Page<T> { rows:T[]; next:Cursor|null }
export interface SupportStore {
  allow(action:string,now:number,limit:number):Promise<boolean>;
  claimToken(hash:string,now:number):Promise<boolean>;
  createGeneral(record:GeneralRecord):Promise<void>;
  createRights(record:RightsRecord,digest:string):Promise<void>;
  lookupRights(id:string):Promise<{receipt_digest:string;status:RightsState}|null>;
  listGeneral(now:number,cursor?:Cursor|null):Promise<Page<GeneralRecord>>;
  listRights(group:RightsGroup,cursor?:Cursor|null):Promise<Page<RightsRecord>>;
  rightsAudit(id:string):Promise<RightsAudit[]>;
  advanceRights(id:string,from:RightsState,to:RightsState,now:number):Promise<boolean>;
  purgeGeneral(now:number):Promise<void>;
}
function page<T extends {created_at:number;id:string}>(results:T[]):Page<T>{
  const rows=results.slice(0,PAGE_SIZE);
  const last=rows.at(-1);
  return {rows,next:results.length>PAGE_SIZE&&last?{at:last.created_at,id:last.id}:null};
}
export function d1Store(db:SupportDb):SupportStore{
  const run=async (sql:string,...params:(string|number)[])=>{
    const result=await db.prepare(sql).bind(...params).run();
    if(!result.success)throw new Error("support storage unavailable");
    return result.meta.changes;
  };
  const all=async<T>(sql:string,...params:(string|number)[])=>{
    const result=await db.prepare(sql).bind(...params).all<T>();
    if(!result.success)throw new Error("support storage unavailable");
    return result.results;
  };
  return {
    // Single atomic conditional upsert. The quota is charged AFTER valid Turnstile and replay guard.
    async allow(action,now,limit){return await run("INSERT INTO support_rate(bucket,action,count) VALUES(?,?,1) ON CONFLICT(bucket,action) DO UPDATE SET count=count+1 WHERE count<?",Math.floor(now/3600),action,limit)===1;},
    // One unique atomic insert per token. A failed/limited subsequent write consumes the token,
    // rather than risking duplicate records. Siteverify tokens expire before the claim does.
    async claimToken(hash,now){return await run("INSERT INTO support_token_claim(digest,expires_at) VALUES(?,?) ON CONFLICT(digest) DO NOTHING",hash,now+TOKEN_RETENTION_SECONDS)===1;},
    async createGeneral(r){if(await run("INSERT INTO support_general(id,category,screen,message,created_at,expires_at) VALUES(?,?,?,?,?,?)",r.id,r.category,r.screen,r.message,r.created_at,r.expires_at)!==1)throw new Error("support storage unavailable");},
    async createRights(r,digest){if(await run("INSERT INTO support_rights(id,category,message,receipt_digest,created_at,status,updated_at) VALUES(?,?,?,?,?,?,?)",r.id,r.category,r.message,digest,r.created_at,r.status,r.updated_at)!==1)throw new Error("support storage unavailable");},
    async lookupRights(id){return db.prepare("SELECT receipt_digest,status FROM support_rights WHERE id=?").bind(id).first<{receipt_digest:string;status:RightsState}>();},
    async listGeneral(now,cursor){const query="SELECT id,category,screen,message,created_at,expires_at FROM support_general WHERE expires_at>?";
      return page(await all<GeneralRecord>(query+(cursor?" AND (created_at<? OR (created_at=? AND id<?))":"")+" ORDER BY created_at DESC,id DESC LIMIT ?",...([now,...(cursor?[cursor.at,cursor.at,cursor.id]:[]),PAGE_SIZE+1])));},
    async listRights(group,cursor){const query="SELECT id,category,message,created_at,status,updated_at FROM support_rights WHERE "+(group==="pending"?"status IN ('received','verification','verified')":"status IN ('completed','denied')");
      return page(await all<RightsRecord>(query+(cursor?" AND (created_at>? OR (created_at=? AND id>?))":"")+" ORDER BY created_at ASC,id ASC LIMIT ?",...([...(cursor?[cursor.at,cursor.at,cursor.id]:[]),PAGE_SIZE+1])));},
    async rightsAudit(id){return all<RightsAudit>("SELECT request_id,from_status,to_status,changed_at FROM support_rights_audit WHERE request_id=? ORDER BY id ASC LIMIT 16",id);},
    // CAS state update and audit trigger are one atomic SQLite statement.
    async advanceRights(id,from,to,now){return await run("UPDATE support_rights SET status=?,updated_at=? WHERE id=? AND status=?",to,now,id,from)===1;},
    async purgeGeneral(now){await run("DELETE FROM support_general WHERE expires_at<=?",now);await run("DELETE FROM support_rate WHERE bucket<?",Math.floor(now/3600)-24);await run("DELETE FROM support_token_claim WHERE expires_at<=?",now);}
  };
}
