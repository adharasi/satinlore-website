import type { Metadata } from "next";
import PageFrame from "@/lib/PageFrame";

export const metadata: Metadata = {
  title: "Page not found | SatinLore",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <PageFrame title="Page not found">
      <p>The link may be out of date. Check the address or <a href="/contact">contact us</a> for help.</p>
      <a className="button" href="/">Go to homepage</a>
    </PageFrame>
  );
}
