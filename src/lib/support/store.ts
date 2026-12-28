import type { SupportDb } from "./config";
export const GENERAL_RETENTION_SECONDS=30*24*60*60;
export const RIGHTS_STATES=["received","verification","verified","completed","closed"] as const;
export type RightsState=typeof RIGHTS_STATES[number];
export interface GeneralRecord {id:string;category:string;screen:string;message:string;created_at:number;expires_at:number}
export interface RightsRecord {id:string;category:string;message:string;created_at:number;status:RightsState}
export interface SupportStore {
  allow(action:string,now:number,limit:number):Promise<boolean>;
  createGeneral(record:GeneralRecord):Promise<void>;
  createRights(record:RightsRecord,digest:string):Promise<void>;
  lookupRights(id:string):Promise<{receipt_digest:string;status:RightsState}|null>;
  listGeneral(now:number):Promise<GeneralRecord[]>;
  listRights():Promise<RightsRecord[]>;
  advanceRights(id:string,from:RightsState,to:RightsState):Promise<boolean>;
  purgeGeneral(now:number):Promise<void>;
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
    // Single atomic conditional upsert. Global limits deliberately retain no IP or visitor identifier.
    async allow(action,now,limit){return await run("INSERT INTO support_rate(bucket,action,count) VALUES(?,?,1) ON CONFLICT(bucket,action) DO UPDATE SET count=count+1 WHERE count<?",Math.floor(now/3600),action,limit)===1;},
    async createGeneral(r){if(await run("INSERT INTO support_general(id,category,screen,message,created_at,expires_at) VALUES(?,?,?,?,?,?)",r.id,r.category,r.screen,r.message,r.created_at,r.expires_at)!==1)throw new Error("support storage unavailable");},
    async createRights(r,digest){if(await run("INSERT INTO support_rights(id,category,message,receipt_digest,created_at,status) VALUES(?,?,?,?,?,?)",r.id,r.category,r.message,digest,r.created_at,r.status)!==1)throw new Error("support storage unavailable");},
    async lookupRights(id){return db.prepare("SELECT receipt_digest,status FROM support_rights WHERE id=?").bind(id).first<{receipt_digest:string;status:RightsState}>();},
    async listGeneral(now){return all<GeneralRecord>("SELECT id,category,screen,message,created_at,expires_at FROM support_general WHERE expires_at>? ORDER BY created_at DESC LIMIT 100",now);},
    async listRights(){return all<RightsRecord>("SELECT id,category,message,created_at,status FROM support_rights ORDER BY CASE WHEN status IN ('completed','closed') THEN 1 ELSE 0 END,created_at ASC LIMIT 100");},
    async advanceRights(id,from,to){return await run("UPDATE support_rights SET status=? WHERE id=? AND status=?",to,id,from)===1;},
    async purgeGeneral(now){await run("DELETE FROM support_general WHERE expires_at<=?",now);await run("DELETE FROM support_rate WHERE bucket<?",Math.floor(now/3600)-24);}
  };
}
