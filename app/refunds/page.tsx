import type { Metadata } from "next";
import PageFrame from "@/lib/PageFrame";

export const metadata: Metadata = {
  title: "Cancellations and refunds | SatinLore",
  description: "Stop a renewal, report a missing purchase or ask for a refund.",
  alternates: { canonical: "https://satinlore.com/refunds" },
};

export default function Refunds() {
  return <PageFrame title="Cancellations and refunds">
    <article className="privacy-notice">
      <p className="privacy-notice-date"><time dateTime="2026-12-10">10 December 2026</time></p>
      <p>The public reader is free. A checkout marked as a test uses simulated payments. The information below applies if you buy a paid feature with real money.</p>
      <section>
        <h2>Stop a renewal</h2>
        <p>A credit top-up is a one-time purchase. For a monthly plan, open Plans &amp; usage, choose the billing portal and cancel your subscription. The portal shows when the plan will end. Cancelling a renewal normally keeps your plan active until the end of the period you have paid for.</p>
        <p>Account deletion is separate. It removes your library and can end a plan immediately. To keep your library and stop future renewals, cancel the plan through the billing portal.</p>
      </section>
      <section>
        <h2>Ask for a refund or report a problem</h2>
        <p>Email <a href="mailto:team@satinlore.com">team@satinlore.com</a> or use the <a href="/contact">contact form</a>. Tell us the email used at checkout, which purchase you mean and what happened. A receipt reference helps. Please keep card details, passwords and story text out of your message.</p>
        <p>Contact us if you were charged twice, credits did not arrive, or a paid feature did not work as described. We will check the order and tell you how we can put it right. Any refund due goes back to the original payment method unless you expressly agree otherwise.</p>
      </section>
      <section>
        <h2>UK consumers</h2>
        <p>You normally have 14 days from the day after making an online service or digital-content contract to cancel it without giving a reason. Send us a clear statement before the period ends. You can use your own words or copy the text below. If you prefer to write, use our <a href="/contact#company-information">registered office</a>.</p>
        <blockquote>To SatinLore, team@satinlore.com. I wish to cancel my contract for [purchase], ordered on [date]. My name is [name] and my address is [address]. Date of this notice: [date].</blockquote>
        <p>If you expressly asked for a service to start during that period, the law may allow a proportionate charge for what you received. Different rules apply to digital content supplied immediately. Losing the cancellation right requires express consent to early supply, your acknowledgement that you will lose that right, and the required confirmation. Using credits alone does not establish those things.</p>
        <p>When a refund is due under the UK cooling-off rules, we will issue it within 14 days of receiving your cancellation. You also have rights if digital content is faulty or a service falls below the legal standard. Consumer rights where you live may give you further protection.</p>
      </section>
    </article>
  </PageFrame>;
}
