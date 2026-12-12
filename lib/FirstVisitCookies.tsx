"use client";

import {useEffect, useRef} from "react";
import {COOKIE_CATEGORIES, parseCookieChoice} from "@/lib/cookie-consent.mjs";

type Props = {
  placement?: string | null;
  blocked: boolean;
  busy: boolean;
  ready: boolean;
  choose: (preference: {analytics: boolean; experience: boolean}) => void;
  dismiss: () => void;
};

export default function FirstVisitCookies({blocked, busy, ready, choose, dismiss, placement}: Props) {
  const popup = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    // A reader may already have closed the server-rendered notice.
    if (ready && popup.current && !popup.current.open) dismiss();
  }, [ready, dismiss]);

  return (
    <dialog ref={popup} open closedby="closerequest" className="cookie-popup" aria-labelledby="cookie-title"
      data-experience-consent-open="true" onClose={dismiss}>
      <header>
        <h2 id="cookie-title">Cookies on SatinLore</h2>
        <form method="dialog">
          <button className="experience-close" type="submit" aria-label="Close and use essential cookies only">×</button>
        </form>
      </header>
      <p className="cookie-summary" role={blocked ? "status" : undefined}>
        <span className="cookie-intro">Essential cookies keep the site working. </span>
        {blocked ? "Your browser keeps visit counts and page recordings off." : "Can we count visits and record how you use this page?"}{" "}
        <a href="/privacy#measurement-choices">Privacy notice</a>
      </p>
      <form className="cookie-options" action="/api/cookie-choices" method="post" onSubmit={event => {
        const submitter = (event.nativeEvent as SubmitEvent).submitter;
        if (!ready || !(submitter instanceof HTMLButtonElement)) return;
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        fields.set("choice", submitter.value);
        const choice = parseCookieChoice(fields);
        if (choice) choose(choice);
      }}>
        {placement && <input type="hidden" name="placement" value={placement} />}
        <button type="submit" name="choice" value="reject" disabled={busy} aria-label="Reject all optional cookies">Reject all</button>
        <button type="submit" name="choice" value="accept" disabled={busy || blocked} aria-label="Accept all cookies">Accept all</button>
        <details>
          <summary>Manage choices</summary>
          <div className="cookie-categories">
            {COOKIE_CATEGORIES.map(category => (
              <section key={category.id} className="cookie-category">
                <label className="cookie-category-toggle">
                  <span>{category.label}{!category.optional && " · Always on"}</span>
                  <input type="checkbox" name={category.id} defaultChecked={!category.optional}
                    disabled={!category.optional || busy || blocked} />
                </label>
                <p>{category.description}</p>
                <p className="experience-detail">{category.provider}. {category.duration}</p>
              </section>
            ))}
            <button className="experience-choice" type="submit" name="choice" value="save" disabled={busy}>Save my choices</button>
          </div>
        </details>
      </form>
    </dialog>
  );
}
