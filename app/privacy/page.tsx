import type { Metadata } from "next";
import MeasurementChoices from "@/lib/MeasurementChoices";
import PageFrame from "@/lib/PageFrame";

export const metadata: Metadata = {
  title: "Privacy notice | SatinLore",
  description: "How SatinLore handles your account, saved stories, optional patterns, payments and privacy choices.",
  alternates: { canonical: "https://satinlore.com/privacy" },
};

export default function Privacy() {
  return <PageFrame title="Privacy notice">
    <article className="privacy-notice">
      <p className="privacy-notice-date"><time dateTime="2026-12-10">10 December 2026</time></p>
      <p>The <a href="/contact#company-information">company that operates SatinLore</a> is the data controller for this reader. For privacy questions or requests, email <a href="mailto:team@satinlore.com">team@satinlore.com</a>. Our <a href="/waitlist-privacy">earlier website and waitlist notice</a> and <a href="/research-privacy">research notice</a> explain how information was collected for those separate activities.</p>
      <section>
        <h2>Your account and library</h2>
        <p>We use your email to create your account and send verification or reset codes. We keep a protected password check, account ID, adult confirmation and sign-in records. Where we ask you to accept terms, we record the version and when you accepted.</p>
        <p>A story you keep in this browser stays on this device unless you use a feature that needs to send it elsewhere. Saving to your account sends its title, text and saved reading information to our servers so you can reopen it on another device. Saved preferences and patterns can also be linked to your account. If you add a story by pasting a supported public website link, our server requests the story from that site to return it to your browser.</p>
        <p>Please use fiction. Leave out identifying details about anyone’s sex life, health or other private matters. You can read without connecting a toy or choosing AI analysis.</p>
      </section>
      <section>
        <h2>Story patterns and toy controls</h2>
        <p>The basic pattern engine works on your device. If you choose AI-assisted analysis where available, we send the passages needed for that request through Cloudflare to OpenAI to identify scenes. We ask the API not to store the response. Providers may still handle data for security or legal reasons. Choosing basic patterns avoids sending passages for AI analysis.</p>
        <p>If you choose to connect a Lovense toy, the connection uses the device service, a pairing identifier, information about supported movements and control commands. Story text is not part of those commands. You can disconnect and keep reading.</p>
      </section>
      <section>
        <h2>Payments, support and feedback</h2>
        <p>Where payments are offered, Stripe handles checkout and payment details. We use order references, prices, currency, payment and subscription status, and credit balances to deliver purchases, fix payment issues and handle refunds. We do not receive your full card number.</p>
        <p>Our contact form collects your email and message so we can reply. Reader feedback contains the rating, category and note you choose to send. Please keep stories, intimate details, card numbers and sign-in codes out of messages.</p>
      </section>
      <section>
        <h2>Cookies and similar tools</h2>
        <p>The reader uses a secure cookie for sign-in. A normal sign-in lasts up to 12 hours. Choosing to stay signed in extends it to 30 days. This browser may also store stories you choose to keep here and settings needed to restore your reading experience.</p>
        <p>On the main website, you can choose whether to allow visit counts and homepage recordings. Recordings capture public-page interactions such as clicks and scrolling, with forms masked. Daily counting codes expire just after midnight UTC, totals are kept for up to 90 days and recordings for up to 30 days. We remember your cookie choices for 180 days. You can change them below.</p>
        <MeasurementChoices />
      </section>
      <section>
        <h2>Why we use information and who handles it</h2>
        <p>We use information to provide the account, storage, device and payment features you request under our agreement. Our legitimate interests include keeping accounts secure, preventing abuse and responding to questions. We use consent for optional website measurement and any marketing emails you choose to receive. We also handle information where the law requires it, for example for accounting.</p>
        <p>Cloudflare hosts the site, reader and account storage. Amazon Web Services delivers account emails. OpenAI and Lovense handle information when you choose the features described above. Stripe processes purchases and may also use payment data for its own legal and fraud-prevention duties. Google handles our support inbox.</p>
        <p>These providers may process information outside the UK. For information about a particular provider, location or the safeguards for a transfer affecting your data, email us at <a href="mailto:team@satinlore.com">team@satinlore.com</a>.</p>
      </section>
      <section>
        <h2>Download your account data</h2>
        <p>In the reader, open <strong>Settings</strong>. Under <strong>Account &amp; storage</strong>, choose <strong>Download my account data</strong> and confirm. The file includes your account ID, the dates you joined and confirmed your age, and any stories, reading progress, preferences and toy presets saved to your account.</p>
        <p>This JSON file contains plain text. Anyone who opens it can read your private stories. Keep it somewhere safe, especially on a shared device. To restore a story later, use <strong>Back up current story</strong> under <strong>Import &amp; backup</strong>. The reader can’t restore stories from the account file.</p>
        <p>The file excludes unsaved drafts, stories saved only in your browser, passwords, sign-in records, payments, credits and feedback. To get a separate copy of your feedback, open <a href="https://app.satinlore.com/support#data-heading">Your feedback data</a> and choose <strong>Download my feedback</strong>.</p>
      </section>
      <section>
        <h2>How long information stays</h2>
        <p>We keep your account and library while your account is open, unless you remove a story sooner. Verification and reset codes expire after 10 minutes. Contact-form records and ordinary reader feedback expire after 30 days. Email replies may be kept longer when needed to resolve your request or handle a dispute.</p>
        <p>You can request account deletion in the reader. Deletion removes your account library. Browser copies and files you exported are separate, so remove those on each device. Some payment, accounting and dispute records may need to remain for as long as required by law or to deal with a claim. Your payment provider also keeps its own records.</p>
      </section>
      <section>
        <h2>Your choices and rights</h2>
        <p>You can ask for access, a correction, deletion, restriction of use or a portable copy of your information. You can object where we rely on legitimate interests and withdraw consent for future optional processing. Some rights depend on the reason we hold the information. We may ask for enough information to confirm your identity.</p>
        <p>Email <a href="mailto:team@satinlore.com">team@satinlore.com</a> to make a request or raise a concern. You can also <a href="https://ico.org.uk/make-a-complaint/">complain to the UK Information Commissioner’s Office</a> or contact the privacy regulator where you live.</p>
      </section>
    </article>
  </PageFrame>;
}
