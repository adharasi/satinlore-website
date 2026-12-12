import {cookieConsentCookies, parseCookieChoice, requestPrivacySignalOff} from "../../../lib/cookie-consent.mjs";

import {consentReturn} from "../../../lib/campaign-placement.mjs";

// Native form fallback for the first visit, before the client can save a choice.
export async function POST(request: Request) {
  const url = new URL(request.url);
  const origin = request.headers.get("Origin");
  const site = request.headers.get("Sec-Fetch-Site");
  // The website's no-referrer policy can suppress Origin on native form posts.
  const sameOrigin = origin === url.origin || (origin === "null" && site === "same-origin");
  if (!sameOrigin || (site && site !== "same-origin")) {
    return new Response("Use the cookie choices on SatinLore.", {status: 403});
  }
  if (request.headers.get("Content-Type")?.split(";")[0] !== "application/x-www-form-urlencoded" ||
      Number(request.headers.get("Content-Length") || 0) > 128) {
    return new Response("Use the cookie form.", {status: 400});
  }
  const body = await request.text();
  const choice = body.length <= 128 && parseCookieChoice(new URLSearchParams(body));
  if (!choice) return new Response("Choose your cookie preferences.", {status: 400});
  const blocked = requestPrivacySignalOff(request.headers);
  const headers = new Headers({"Cache-Control": "no-store", Location: consentReturn(new URLSearchParams(body), !blocked && choice.analytics)});
  const allowed = blocked ? {analytics: false, experience: false} : choice;
  for (const cookie of cookieConsentCookies(allowed, url.protocol === "https:")) headers.append("Set-Cookie", cookie);
  return new Response(null, {status: 303, headers});
}
