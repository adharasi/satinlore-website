import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {DatabaseSync} from "node:sqlite";
import test from "node:test";
const {campaignRoute, campaignLanding, claimCampaign, activeCampaigns, withdrawCampaign, purgeCampaigns} = await import(new URL("../lib/campaign-attribution.ts",import.meta.url).href);
import {placementFrom,signupRelay} from "../lib/campaign-placement.mjs";
const SITE="https://satinlore.com", now=Date.UTC(2026,11,12,12);
function fixture(){
  const sqlite=new DatabaseSync(":memory:");
  sqlite.exec("PRAGMA foreign_keys=ON");
  sqlite.exec(readFileSync(new URL("../drizzle/0011_campaign_attribution.sql",import.meta.url),"utf8"));
  const driver={
    prepare(sql:string){
      const stmt=sqlite.prepare(sql);let values:(string|number|null)[]=[];
      return {bind(...bound:(string|number|null)[]){values=bound;return this;},
        run(){return stmt.run(...values);},async first(){return stmt.get(...values)||null;},async all(){return {results:stmt.all(...values)};}};
    },
    async batch(statements:{run:()=>unknown}[]){return statements.map(s=>s.run());}
  } as unknown as D1Database;
  return {sqlite,driver};
}
const request=(path:string,cookie="",extra:Record<string,string>={})=>new Request(SITE+path,{headers:{Cookie:cookie,...extra}});
const consent="satinlore_consent=v3.1.0";
const signup="/api/campaign/signup";
function touchCookie(response:Response){return response.headers.getSetCookie().find(v=>v.startsWith("__Host-satinlore-campaign="))?.split(";")[0]||"";}
function handoff(response:Response){return new URL(response.headers.get("Location")!).hash.replace("#campaign=","");}
test("allowlist, duplicate parameters and short links",async()=>{
  assert.equal(placementFrom(new URLSearchParams("placement=ttl01s")),"ttl01s");
  for(const query of ["placement=private","placement=ja01&placement=sg01","campaign=ja01&utm_campaign=sg01","ref=ja01","placement=constructor"])assert.equal(placementFrom(new URLSearchParams(query)),null);
  assert.equal(signupRelay("ttl01n"),signup+"?placement=ttl01n");
  const {driver}=fixture();
  assert.equal((await campaignRoute(driver,request("/c/ttl01s"),true))?.headers.get("Location"),"/?placement=ttl01s");
  assert.equal((await campaignRoute(driver,request("/c/unknown"),true))?.status,404);
});
test("undecided, rejected, outdated, privacy signals and disabled flag leave no attribution state",async()=>{
  const {driver,sqlite}=fixture();
  for(const [cookie,extra,enabled] of [["",{},true],["satinlore_consent=v3.0.0",{},true],["satinlore_consent=v2.1.1",{},true],[consent,{"Sec-GPC":"1"},true],[consent,{DNT:"1"},true],[consent,{},false]] as const){
    const result=await campaignRoute(driver,request(signup+"?placement=sg01",cookie,{...extra}),enabled,now);
    assert.equal(result?.headers.get("Location"),"https://app.satinlore.com/signup");
    assert.equal(touchCookie(result!),"");
  }
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM campaign_touches").get()?.n,0);
});
test("first eligible touch wins; CTA handoffs are hashed, single use and revoked together",async()=>{
  const {driver,sqlite}=fixture();
  const first=await campaignLanding(driver,request("/?placement=ttl01s",consent),new Response("ok"),now);
  const cookie=consent+"; "+touchCookie(first);
  const one=(await campaignRoute(driver,request(signup+"?placement=ja01",cookie),true,now+1000))!;
  const two=(await campaignRoute(driver,request(signup,cookie),true,now+2000))!;
  const token=handoff(one);
  assert.match(token,/^[a-f0-9]{64}$/);
  assert.notEqual(handoff(two),token);
  const claim=await claimCampaign(driver,token,now+3000);
  assert.equal(claim?.placement,"ttl01s");
  assert.equal(await claimCampaign(driver,token,now+4000),null);
  assert.equal(await claimCampaign(driver,handoff(two),now+4000),null);
  assert.doesNotMatch(JSON.stringify(sqlite.prepare("SELECT * FROM campaign_handoffs").all()),new RegExp(token));
  assert.equal((await activeCampaigns(driver,[claim!.reference],now+5000)).length,1);
  await withdrawCampaign(driver,claim!.reference);
  assert.deepEqual(await activeCampaigns(driver,[claim!.reference],now+6000),[]);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM campaign_handoffs").get()?.n,0);
});
test("expiry and website withdrawal prevent verification from claiming a handoff",async()=>{
  const {driver,sqlite}=fixture();
  const start=(await campaignRoute(driver,request(signup+"?placement=sg01",consent),true,now))!;
  assert.equal(await claimCampaign(driver,handoff(start),now+15*60000),null);
  const again=(await campaignRoute(driver,request(signup,consent+"; "+touchCookie(start)),true,now+1000))!;
  const denied=await campaignLanding(driver,request("/", "satinlore_consent=v3.0.0; "+touchCookie(start)),new Response("ok"),now+2000);
  assert.match(denied.headers.get("Set-Cookie")||"",/Max-Age=0/);
  assert.equal(await claimCampaign(driver,handoff(again),now+3000),null);
  await purgeCampaigns(driver,now+91*86400000);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM campaign_touches").get()?.n,0);
});
