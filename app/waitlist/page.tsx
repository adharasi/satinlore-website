import type { Metadata } from "next";
import { marketingLaunch } from "@/lib/launch-marketing";
import { runtime } from "@/lib/waitlist-server";
import MarketingHome from "@/lib/MarketingHome";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "SatinLore · Beta waitlist", robots: { index: false, follow: true } };

export default function WaitlistPage() {
  return <MarketingHome readerAvailable={marketingLaunch(runtime()).launch} />;
}
