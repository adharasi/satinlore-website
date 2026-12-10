import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SatinLore — Read the story. Feel every turn.",
  description: "Read your own story with a free SatinLore account. Connect a compatible toy to feel each scene as you read. For adults 18+.",
  metadataBase: new URL("https://satinlore.com"),
  openGraph: { title: "SatinLore — Read the story. Feel every turn.", description: "Read your own story with a free SatinLore account. Connect a compatible toy to feel each scene as you read. For adults 18+.", type: "website" },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
