import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Contact and support | SatinLore",
  description: "Get help with your SatinLore account, billing or data.",
  alternates: { canonical: "https://satinlore.com/contact" },
};

export default function ContactLayout({ children }: { children: ReactNode }) {
  return children;
}
