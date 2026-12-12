import {cookieCategoryAllowed,requestPrivacySignalOff} from "./cookie-consent.mjs";
import {placement,placementFrom} from "./campaign-placement.mjs";

const DAY=86400000, RETENTION=90*DAY, WINDOW=7*DAY, HANDOFF=15*60000;
const COOKIE="__Host-satinlore-campaign", HEX=/^[a-f0-9]{64}$/;
const SITE="https://satinlore.com", SIGNUP="https://app.satinlore.com/signup";
const headersOff={"Cache-Control":"no-store","Referrer-Policy":"no-referrer","X-Robots-Tag":"noindex, nofollow"};
const hex=(bytes:Uint8Array)=>Array.from(bytes,n=>n.toString(16).padStart(2,"0")).join("");
const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
const digest=async(value:string)=>hex(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value))));
const cookie=(value:string,age:number)=>COOKIE+"="+value+"; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age="+age;
function token(request:Request) {
  const matches=(request.headers.get("Cookie")||"").split(";").map(x=>x.trim()).filter(x=>x.startsWith(COOKIE+"="));
  const raw=matches.length===1?matches[0].slice(COOKIE.length+1):"";
  return HEX.test(raw)?raw:null;
}
export function campaignAllowed(request:Request) {
  return new URL(request.url).origin===SITE && !requestPrivacySignalOff(request.headers) &&
    cookieCategoryAllowed(request.headers.get("Cookie")||"","analytics");
}
function eligibleNavigation(request:Request){
  return !request.headers.has("CF-Access-JWT-Assertion") && !/bot|crawler|spider|preview/i.test(request.headers.get("User-Agent")||"") &&
    !/prefetch|prerender/i.test((request.headers.get("Purpose")||"")+" "+(request.headers.get("Sec-Purpose")||"")) && !request.headers.has("Next-Router-Prefetch");
}
type Touch={id:string;placement:string;created_at:number;expires_at:number;claimed_at:number|null};
export async function revokeWebsiteTouch(db:D1Database,request:Request) {
  const raw=token(request);
  if(raw) await db.prepare("DELETE FROM campaign_touches WHERE id=?").bind(await digest(raw)).run();
  return cookie("",0);
}
async function ensureTouch(db:D1Database,request:Request,code:string|null,headers:Headers,now:number) {
  if(!campaignAllowed(request))return null;
  const raw=token(request);
  const existing=raw?await db.prepare("SELECT * FROM campaign_touches WHERE id=? AND expires_at>?").bind(await digest(raw),now).first<Touch>():null;
  if(existing && (existing.claimed_at!==null || existing.created_at+WINDOW>now)) return existing;
  if(!placement(code))return null;
  const next=random(),id=await digest(next);
  await db.prepare("INSERT INTO campaign_touches(id,placement,created_at,expires_at) VALUES(?,?,?,?)").bind(id,code,now,now+RETENTION).run();
  headers.append("Set-Cookie",cookie(next,RETENTION/1000));
  return {id,placement:code,created_at:now,expires_at:now+RETENTION,claimed_at:null};
}
export async function campaignLanding(db:D1Database,request:Request,response:Response,now=Date.now()) {
  const url=new URL(request.url);
  if(url.origin!==SITE||request.method!=="GET"||!response.ok||!eligibleNavigation(request))return response;
  const headers=new Headers(response.headers);
  if(!campaignAllowed(request)){
    if(!token(request))return response;
    headers.append("Set-Cookie",await revokeWebsiteTouch(db,request));
  }else if(url.pathname==="/"){
    await ensureTouch(db,request,placementFrom(url.searchParams),headers,now);
  }else return response;
  headers.set("Cache-Control","no-store");
  return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}
export async function campaignRoute(db:D1Database,request:Request,enabled:boolean,now=Date.now()):Promise<Response|null>{
  const url=new URL(request.url);
  if(url.origin!==SITE){
    if(url.pathname==="/api/campaign/signup"&&request.method==="GET")return new Response(null,{status:303,headers:{...headersOff,Location:SIGNUP}});
    return null;
  }
  const short=/^\/c\/([a-z0-9]+)\/?$/.exec(url.pathname);
  if(short&&request.method==="GET"){
    const code=placement(short[1]);
    return code?new Response(null,{status:302,headers:{...headersOff,Location:"/?placement="+code}}):new Response("Not found",{status:404,headers:headersOff});
  }
  const signup=url.pathname==="/api/campaign/signup", consent=url.pathname==="/api/campaign/consent";
  if(!signup&&!consent)return null;
  if(signup&&request.method!=="GET"||consent&&(request.method!=="POST"||request.headers.get("Origin")!==SITE||
      ["cross-site","same-site"].includes(request.headers.get("Sec-Fetch-Site")||"")))return new Response(null,{status:403,headers:headersOff});
  const headers=new Headers(headersOff);
  if(signup)headers.set("Location",SIGNUP);
  try{
    if(enabled&&campaignAllowed(request)&&eligibleNavigation(request)){
      const touch=await ensureTouch(db,request,placementFrom(url.searchParams),headers,now);
      if(signup&&touch&&touch.claimed_at===null&&touch.created_at+WINDOW>now){
        const raw=random();
        await db.prepare("INSERT INTO campaign_handoffs(hash,touch_id,expires_at) VALUES(?,?,?)").bind(await digest(raw),touch.id,now+HANDOFF).run();
        headers.set("Location",SIGNUP+"#campaign="+raw);
      }
    }else if(!campaignAllowed(request)&&token(request))headers.append("Set-Cookie",await revokeWebsiteTouch(db,request));
  }catch{/* Optional measurement must not interrupt signup. */}
  return new Response(null,{status:signup?303:204,headers});
}
export async function claimCampaign(db:D1Database,token:unknown,now=Date.now()){
  if(typeof token!=="string"||!HEX.test(token))return null;
  const row=await db.prepare(`UPDATE campaign_touches SET claimed_at=? WHERE id=(
    SELECT touch_id FROM campaign_handoffs WHERE hash=? AND expires_at>?)
    AND claimed_at IS NULL AND expires_at>? AND created_at>? RETURNING id,placement,created_at`)
    .bind(now,await digest(token),now,now,now-WINDOW).first<{id:string;placement:string;created_at:number}>();
  return row&&placement(row.placement)?{reference:row.id,placement:row.placement,createdAt:row.created_at}:null;
}
export async function activeCampaigns(db:D1Database,refs:unknown,now=Date.now()){
  if(!Array.isArray(refs)||refs.length>80||!refs.every(x=>typeof x==="string"&&HEX.test(x)))throw Error("Invalid campaign references");
  if(!refs.length)return [];
  const ids=[...new Set(refs)];
  const rows=await db.prepare("SELECT id,placement,created_at FROM campaign_touches WHERE claimed_at IS NOT NULL AND expires_at>? AND id IN ("+ids.map(()=>"?").join(",")+")")
    .bind(now,...ids).all<{id:string;placement:string;created_at:number}>();
  return rows.results.filter(r=>placement(r.placement)).map(r=>({reference:r.id,placement:r.placement,createdAt:r.created_at}));
}
export async function withdrawCampaign(db:D1Database,ref:unknown){
  if(typeof ref==="string"&&HEX.test(ref))await db.prepare("DELETE FROM campaign_touches WHERE id=?").bind(ref).run();
}
export async function purgeCampaigns(db:D1Database,now=Date.now()){
  await db.batch([db.prepare("DELETE FROM campaign_handoffs WHERE expires_at<=?").bind(now),
    db.prepare("DELETE FROM campaign_touches WHERE expires_at<=?").bind(now)]);
}
