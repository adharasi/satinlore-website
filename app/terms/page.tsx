import type { Metadata } from "next";
import PageFrame from "@/lib/PageFrame";

export const metadata: Metadata = {
  title: "Terms of use | SatinLore",
  description: "The terms for reading, saving stories and using optional features on SatinLore.",
  alternates: { canonical: "https://satinlore.com/terms" },
};

export default function Terms() {
  return <PageFrame title="Terms of use">
    <article className="privacy-notice">
      <p className="privacy-notice-date"><time dateTime="2026-12-10">10 December 2026</time></p>
      <p>These terms are between you and the <a href="/contact#company-information">company that operates SatinLore</a>. They cover the reader and its optional features. You must be at least 18 and old enough to use an adult service where you live.</p>
      <section>
        <h2>Your account</h2>
        <p>You need a free account to read your own stories. Use an email address you control. Keep your password and sign-in codes private. If someone else gets access, reset your password and <a href="/contact">contact us</a>.</p>
      </section>
      <section>
        <h2>Your stories</h2>
        <p>You keep any rights you have in your stories. Only add text you have the right to use. You give us permission to store and process it as needed for features you choose, such as saving a copy to your account or creating a pattern. Saving a story does not publish it.</p>
        <p>Use fiction intended for adults. Do not add sexual material involving anyone under 18, intimate material shared without permission, or identifying private details about real people. Do not use the service to break the law, infringe someone’s rights or access someone else’s account.</p>
      </section>
      <section>
        <h2>Patterns and connected toys</h2>
        <p>Connecting a toy is optional. Only connect a compatible device you are authorised to control. Everyone involved must be an adult and agree to the activity. You can pause or disconnect at any time. Follow your device maker’s instructions.</p>
        <p>Automatic patterns are suggestions and can misread a scene. If you choose AI-assisted patterns, we send the passages needed for that request to our AI provider. Our <a href="/privacy">privacy notice</a> explains how this works.</p>
      </section>
      <section>
        <h2>Payments and cancellation</h2>
        <p>You can start reading for free. When paid features are available, checkout shows the price, currency and whether a purchase renews. A one-time credit top-up does not renew. A monthly plan renews until cancelled. You can stop its next renewal through Plans &amp; usage.</p>
        <p>Our <a href="/refunds">cancellation and refund information</a> explains how to report a problem or use your legal right to cancel. You keep any rights the law gives you, including when digital content is faulty or a service is not provided with reasonable care and skill.</p>
      </section>
      <section>
        <h2>Problems and changes</h2>
        <p>We may restrict access if needed to protect people or accounts, meet a legal duty, or address a serious breach of these terms. You can <a href="/contact">ask us to review a restriction</a>. You can stop using the reader and request deletion of your account.</p>
        <p>We will date new versions of these terms and give notice of material changes that affect an existing agreement. These terms do not limit liability that the law does not allow us to limit, including liability for fraud and for death or personal injury caused by negligence.</p>
        <p>For help or a complaint, email <a href="mailto:team@satinlore.com">team@satinlore.com</a>.</p>
      </section>
    </article>
  </PageFrame>;
}
