import type { Metadata } from "next";
import { placementFrom } from "@/lib/campaign-placement.mjs";
import { headers } from "next/headers";
import { readCookieConsent, requestPrivacySignalOff } from "@/lib/cookie-consent.mjs";
import LaunchHome from "@/lib/LaunchHome";
import MarketingHome from "@/lib/MarketingHome";
import { marketingLaunch } from "@/lib/launch-marketing";
import { runtime } from "@/lib/waitlist-server";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  if (!marketingLaunch(runtime()).launch) return { alternates: { canonical: "/" } };
  const title = "SatinLore — Read the story. Feel every turn.";
  const description = "Bring your own story. SatinLore changes the rhythm and strength of a compatible toy to match the story as you read. For adults 18+.";
  return {
    title, description, alternates: { canonical: "/" },
    openGraph: { title, description, type: "website", url: "/", images: ["/images/reading-room/hero.webp"] },
  };
}

export default async function Home({searchParams}: {searchParams?: Promise<Record<string, string | string[] | undefined>>} = {}) {
  const current = marketingLaunch(runtime());
  if (!current.launch) return <MarketingHome />;
  const requestHeaders = await headers();
  const cookie = requestHeaders.get("Cookie") ?? "";
  const params = new URLSearchParams();
  for (const [key,value] of Object.entries(await searchParams || {})) {
    for (const item of Array.isArray(value) ? value : value === undefined ? [] : [value]) params.append(key,item);
  }
  const campaignEnabled = (runtime() as ReturnType<typeof runtime> & {CAMPAIGN_ATTRIBUTION_ENABLED?:string}).CAMPAIGN_ATTRIBUTION_ENABLED === "true";
  return <LaunchHome campaignEnabled={campaignEnabled} placement={placementFrom(params)} billing={current.billing} showCookieNotice={readCookieConsent(cookie) === null}
    privacySignal={requestPrivacySignalOff(requestHeaders)} />;
}
