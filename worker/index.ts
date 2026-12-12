import { WorkerEntrypoint } from "cloudflare:workers";
import { sendReaderAccountCode } from "../lib/email-sender";
import { purgeExpiredRecords } from "../lib/data-retention";
import handler from "vinext/server/fetch-handler";
import { processSurveyEmailJobs } from "../lib/survey-email-jobs";
import { activeCampaigns, campaignLanding, campaignRoute, claimCampaign, purgeCampaigns, revokeWebsiteTouch, withdrawCampaign } from "../lib/campaign-attribution";
import { readCookieConsent, requestPrivacySignalOff } from "../lib/cookie-consent.mjs";
import { trackPageView } from "../lib/site-analytics";

function senderSettings(env: Cloudflare.Env) {
  return {
    enabled: env.EMAIL_ENABLED === "true",
    welcomeEnabled: false,
    region: env.SES_REGION || "eu-north-1",
    accessKeyId: env.SES_ACCESS_KEY_ID || "",
    secretAccessKey: env.SES_SECRET_ACCESS_KEY || "",
    sessionToken: env.SES_SESSION_TOKEN,
    fromEmail: env.SES_FROM_EMAIL || "",
    publicOrigin: env.PUBLIC_SITE_ORIGIN || "https://satinlore.com",
    configurationSet: env.SES_CONFIGURATION_SET,
  };
}

const campaignEnabled = (env: Cloudflare.Env) => (env as Cloudflare.Env & {CAMPAIGN_ATTRIBUTION_ENABLED?:string}).CAMPAIGN_ATTRIBUTION_ENABLED === "true";

// Only Workers bound to this named entrypoint can invoke the mailer.
export class ReaderAuthMailer extends WorkerEntrypoint<Cloudflare.Env> {
  async claimCampaign(token: string) { return campaignEnabled(this.env) ? claimCampaign(this.env.DB,token) : null; }
  async activeCampaigns(refs: string[]) { if(!campaignEnabled(this.env))throw Error("Campaign measurement disabled"); return activeCampaigns(this.env.DB,refs); }
  async withdrawCampaign(ref: string) { await withdrawCampaign(this.env.DB,ref); }
  async sendCode(recipient: string, code: string, purpose: "verify" | "reset"): Promise<void> {
    await sendReaderAccountCode(senderSettings(this.env), recipient, code, purpose);
  }
}

export default {
  async scheduled(_controller: ScheduledController, env: Cloudflare.Env, ctx: ExecutionContext) {
    const surveyEnabled = (env as Cloudflare.Env & { SURVEY_EMAIL_ENABLED?: string }).SURVEY_EMAIL_ENABLED === "true";
    ctx.waitUntil((async () => {
      await purgeExpiredRecords(env.DB);
      await purgeCampaigns(env.DB).catch(()=>undefined);
      return processSurveyEmailJobs(env.DB, senderSettings(env), { enabled: surveyEnabled, tokenSecret: env.ABUSE_SALT || "" });
    })());
  },
  async fetch(request: Request, env: Cloudflare.Env, ctx: ExecutionContext) {
    const campaign = await campaignRoute(env.DB,request,campaignEnabled(env));
    if (campaign) return campaign;
    let result = await handler.fetch(request, env, ctx);
    if (campaignEnabled(env)) {
      try {
        if (new URL(request.url).pathname === "/api/cookie-choices" && result.status === 303 &&
            (requestPrivacySignalOff(request.headers) || !readCookieConsent((result.headers.getSetCookie?.() || []).map(v=>v.split(";")[0]).join("; "))?.analytics)) {
          const updated = new Response(result.body,result);
          updated.headers.append("Set-Cookie",await revokeWebsiteTouch(env.DB,request));
          result = updated;
        } else result = await campaignLanding(env.DB,request,result);
      } catch { /* optional campaign storage is fail-closed; public website remains available */ }
    }
    ctx.waitUntil(trackPageView(env.DB, request, result, env.ABUSE_SALT).catch(() => undefined));
    const secured = new Response(result.body, result);
    secured.headers.set("Referrer-Policy", "no-referrer");
    secured.headers.set("X-Content-Type-Options", "nosniff");
    secured.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    const path = new URL(request.url).pathname;
    if (["/api/", "/admin", "/manage", "/confirm"].some(prefix => path.startsWith(prefix))) {
      secured.headers.set("Cache-Control", "no-store");
      secured.headers.set("X-Robots-Tag", "noindex, nofollow");
    }
    if (path === "/contact" || path === "/contact/") secured.headers.set("Cache-Control", "no-store");
    return secured;
  },
};
