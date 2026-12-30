"use client";

import { LegalLink, LegalPageLayout, legal } from "@/components/experience/legal-page";

export default function ShippingPolicy() {
  return (
    <LegalPageLayout
      eyebrow="Legal"
      title="Shipping and Delivery Policy"
      meta={
        <>
          <strong className={legal.strong}>Effective date:</strong> December 15, 2026
        </>
      }
    >
      <p className={legal.meta}>
        <strong className={legal.strong}>Operator:</strong> HiiiPower Technologies Private Limited
        <br />
        <strong className={legal.strong}>Contact:</strong>{" "}
        <LegalLink href="mailto:support@hiiipower.app">support@hiiipower.app</LegalLink>
      </p>

      <h2 className={legal.h2}>1. Nothing is shipped</h2>
      <p className={legal.p}>
        The only thing we sell on this site is a handle claim for the HiiiPower app. It&apos;s
        digital, so there&apos;s no physical product, no shipping address and no shipping
        charge.
      </p>

      <h2 className={legal.h2}>2. How delivery works</h2>
      <ul className={legal.ul}>
        <li>
          As soon as your payment is confirmed, the handle is locked to the email you entered
          and the <LegalLink href="/claim">claim page</LegalLink> shows it as yours.
        </li>
        <li>You&apos;re also added to the HiiiPower waitlist.</li>
        <li>
          We&apos;ll invite you to the app later, by email. We don&apos;t promise a date for
          the invite. When you sign up with the same email, the handle is yours to use.
        </li>
      </ul>

      <h2 className={legal.h2}>3. If something goes wrong</h2>
      <p className={legal.p}>
        If you were charged but the page didn&apos;t confirm your handle, email{" "}
        <LegalLink href="mailto:support@hiiipower.app">support@hiiipower.app</LegalLink>{" "}
        from the email you entered, with the handle and, if you have it, the payment ID from
        your receipt.
      </p>
      <p className={legal.p}>
        For refunds, see the{" "}
        <LegalLink href="/refunds">Refund and Cancellation Policy</LegalLink>.
      </p>
    </LegalPageLayout>
  );
}
