import type { SupportConfig } from "./config";
import { enabledOnUrl } from "./config";
import { d1Store, GENERAL_RETENTION_SECONDS, RIGHTS_STATES, type SupportStore, type RightsState, type Cursor } from "./store";
import { digest,equalDigest,exactKeys,InvalidInput,json,pick,randomToken,strictBody,text,verifyOwner,verifyTurnstile } from "./security";

type SupportDeps = {
  store?: SupportStore;
  now?: () => number;
  challenge?: typeof verifyTurnstile;
  owner?: typeof verifyOwner;
};
const unavailable=()=>json(503,{error:"접수 기능을 이용할 수 없습니다."});
const invalid=()=>json(400,{error:"입력 또는 요청을 확인해 주세요."});
const limited=()=>json(429,{error:"요청 한도를 초과했습니다. 잠시 후 다시 시도해 주세요."});
const miss=()=>json(404,{error:"접수번호와 조회 코드를 확인해 주세요."});
const deny=()=>json(403,{error:"접근할 수 없습니다."});
const getNow=(deps:SupportDeps)=>deps.now?.()??Math.floor(Date.now()/1000);
const supportStore=(config:SupportConfig,deps:SupportDeps)=>deps.store??d1Store(config.db);
const noSecrets=(value:string)=> {
  // Reject common secret/PII patterns. Free text can still contain personal information.
  // Do not treat this as anonymization; operator must triage accidentally submitted data.
  if(/https?:\/\/|[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:^|\D)\d{6}-?\d{7}(?:\D|$)|(?:^|\D)01[016789][- ]?\d{3,4}[- ]?\d{4}(?:\D|$)/i.test(value)) throw new InvalidInput();
  return value;
};
export async function submitSupport(request:Request,config:SupportConfig|null,deps:SupportDeps={}):Promise<Response>{
  if(!enabledOnUrl(config,request.url))return unavailable();
  try{
    const data=await strictBody(request,config.origin);
    const kind=pick(data.kind,["general","rights"] as const);
    if(kind==="general"&&!config.general||kind==="rights"&&!config.rights)return unavailable();
    exactKeys(data,kind==="general"?["kind","category","screen","message","token"]:["kind","category","message","token"]);
    const message=noSecrets(text(data.message,1000,5));
    const category=kind==="general"?pick(data.category,["display","data","suggestion"] as const):pick(data.category,["access","correct-delete","stop","withdraw-consent","other"] as const);
    const screen=kind==="general"?pick(data.screen,["","home","stats","research","draws","generate","check","guide","other"] as const):"";
    const token=text(data.token,2048);
    const now=getNow(deps), store=supportStore(config,deps);
    if(!await (deps.challenge??verifyTurnstile)(config,token,"support-"+kind))return invalid();
    if(!await store.claimToken(await digest(token),now))return invalid();
    if(!await store.allow("submit-"+kind,now,30))return limited();
    const id=randomToken(16);
    if(kind==="general"){
      await store.createGeneral({id,category,screen,message,created_at:now,expires_at:now+GENERAL_RETENTION_SECONDS});
      return json(201,{received:true});
    }
    const code=randomToken(32);
    await store.createRights({id,category,message,created_at:now,status:"received",updated_at:now},await digest(code));
    return json(201,{received:true,receipt:id,code});
  }catch(error){return error instanceof InvalidInput?invalid():unavailable();}
}
export async function statusSupport(request:Request,config:SupportConfig|null,deps:SupportDeps={}):Promise<Response>{
  if(!enabledOnUrl(config,request.url)||!config.rightsStatus)return unavailable();
  try{
    const data=await strictBody(request,config.origin);
    exactKeys(data,["receipt","code","token"]);
    const receipt=text(data.receipt,32),code=text(data.code,64),token=text(data.token,2048);
    if(!/^[a-f0-9]{32}$/.test(receipt)||! /^[a-f0-9]{64}$/.test(code))return miss();
    const store=supportStore(config,deps),now=getNow(deps);
    if(!await (deps.challenge??verifyTurnstile)(config,token,"support-status"))return invalid();
    if(!await store.claimToken(await digest(token),now))return invalid();
    if(!await store.allow("status",now,100))return limited();
    const found=await store.lookupRights(receipt);
    // Compute and compare even for an unknown ID. No message or private response is returned.
    const hash=await digest(code);
    const equal=equalDigest(found?.receipt_digest??"0".repeat(64),hash);
    return found&&equal&&RIGHTS_STATES.includes(found.status)?json(200,{status:found.status}):miss();
  }catch(error){return error instanceof InvalidInput?invalid():unavailable();}
}
const transitions:Record<RightsState,readonly RightsState[]> = {
  received:["verification"],verification:["verified","denied"],verified:["completed","denied"],completed:[],denied:[]
};
function cursorInput(value:unknown):Cursor|null {
  if(value===null)return null;
  if(!value||typeof value!=="object"||Array.isArray(value))throw new InvalidInput();
  const fields=value as Record<string,unknown>;exactKeys(fields,["at","id"]);
  if(typeof fields.at!=="number"||!Number.isSafeInteger(fields.at)||fields.at<0||fields.at>4102444800||typeof fields.id!=="string"||!(/^[a-f0-9]{32}$/.test(fields.id)))throw new InvalidInput();
  return {at:fields.at,id:fields.id};
}
export async function adminSupport(request:Request,config:SupportConfig|null,deps:SupportDeps={}):Promise<Response>{
  if(!enabledOnUrl(config,request.url)||!config.admin)return unavailable();
  if(!await (deps.owner??verifyOwner)(config,request.headers))return deny();
  try{
    const data=await strictBody(request,config.origin);
    const action=pick(data.action,["list","advance","purge-general","audit"] as const);
    const store=supportStore(config,deps),now=getNow(deps);
    if(action==="list"){
      exactKeys(data,["action","channel","group","cursor"]);
      const channel=pick(data.channel,["general","rights"] as const),group=pick(data.group,["pending","terminal"] as const),cursor=cursorInput(data.cursor);
      return json(200,channel==="general"?await store.listGeneral(now,cursor):await store.listRights(group,cursor));
    }
    if(action==="purge-general"){
      // No rights ticket can be deleted by this action.
      exactKeys(data,["action"]);
      await store.purgeGeneral(now);
      return json(200,{purged:true});
    }
    if(action==="audit"){
      exactKeys(data,["action","id"]);const id=text(data.id,32);if(!/^[a-f0-9]{32}$/.test(id))throw new InvalidInput();
      return json(200,{history:await store.rightsAudit(id)});
    }
    exactKeys(data,["action","id","from","to","confirmed"]);
    const id=text(data.id,32);if(!/^[a-f0-9]{32}$/.test(id))throw new InvalidInput();
    const from=pick(data.from,RIGHTS_STATES),to=pick(data.to,RIGHTS_STATES);
    // Manual attestation means the operator must use the approved external verification
    // and response procedure; receipt ownership is not proof of data-subject identity.
    const attestation = to==="verification"?"started":to==="verified"?"identity-checked":to==="completed"?"result-notified":"lawful-refusal-notified";
    if(!transitions[from].includes(to)||data.confirmed!==attestation)throw new InvalidInput();
    return await store.advanceRights(id,from,to,now)?json(200,{updated:true}):json(409,{error:"처리 상태가 변경되었습니다."});
  }catch(error){return error instanceof InvalidInput?invalid():unavailable();}
}
