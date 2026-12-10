import type { ReactNode } from "react";
import { READER_HELP_URL, READER_LOGIN_URL, READER_SIGNUP_URL } from "@/lib/launch-marketing";

export default function PageFrame({ children, title }: { children: ReactNode; title: string }) {
  return <div className="page-frame">
    <header className="page-frame-header site-shell">
      <a href="/" aria-label="SatinLore home" className="page-frame-brand">SatinLore</a>
      <nav aria-label="Reader account">
        <a href={READER_LOGIN_URL}>Sign in</a>
        <a href={READER_SIGNUP_URL} className="page-frame-cta">Sign up</a>
      </nav>
    </header>
    <main className="content-page">
      <h1>{title}</h1>{children}
    </main>
    <footer className="page-frame-footer site-shell">
      <span>© {new Date().getFullYear()} SatinLore · Adults 18+</span><a href={READER_HELP_URL}>Reader help</a><a href="/terms">Terms</a><a href="/privacy">Privacy</a><a href="/refunds">Cancellations and refunds</a><a href="/privacy#measurement-choices">Privacy choices</a><a href="/contact">Contact</a><a href="/">Home</a>
    </footer>
  </div>;
}
