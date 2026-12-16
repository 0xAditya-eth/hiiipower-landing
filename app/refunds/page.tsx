"use client";

import { LegalLink, LegalPageLayout, legal } from "@/components/experience/legal-page";

export default function RefundPolicy() {
  return (
    <LegalPageLayout
      eyebrow="Legal"
      title="Refund and Cancellation Policy"
      meta={
        <>
          <strong className={legal.strong}>Effective date:</strong> December 15, 2026
        </>
      }
    >
      <p className={legal.meta}>
        <strong className={legal.strong}>Operator:</strong> HiiiPower Technologies Private Limited
        (&ldquo;we&rdquo;, &ldquo;us&rdquo;, &ldquo;our&rdquo;)
        <br />
        <strong className={legal.strong}>Contact:</strong>{" "}
        <LegalLink href="mailto:support@hiiipower.app">support@hiiipower.app</LegalLink>
        <br />
        <strong className={legal.strong}>Related:</strong>{" "}
        <LegalLink href="/claim-terms">Handle Claim Terms</LegalLink>,{" "}
        <LegalLink href="/privacy">Privacy Policy</LegalLink>
      </p>

      <p className={legal.p}>
        This policy covers the one-time payment you make to claim a handle on the{" "}
        <LegalLink href="/claim">handle claim page</LegalLink>. It is not a subscription, so
        there is nothing that renews or charges you again.
      </p>

      <h2 className={legal.h2}>1. Refunds within 7 days</h2>
      <p className={legal.p}>
        You can ask for a refund within 7 days of paying. We&apos;ll refund the amount you
        paid, minus any fee the payment provider (Razorpay) charged on that payment. If no
        fee was charged, you get the full amount back.
      </p>
      <p className={legal.p}>
        After 7 days from the date of payment, handle claims are not refundable.
      </p>

      <h2 className={legal.h2}>2. What happens to your handle</h2>
      <p className={legal.p}>
        Your email and your handle can&apos;t be changed after you pay, and a refund
        doesn&apos;t change that. Instead, a refund cancels your claim: the handle is no
        longer reserved for your email, and someone else can claim it. If you want a
        different handle, ask for a refund within 7 days and then claim the new one.
      </p>

      <h2 className={legal.h2}>3. If we can&apos;t give you the handle</h2>
      <p className={legal.p}>
        If your payment goes through but the handle was taken before your claim finished, we
        refund you in full, without you having to ask.
      </p>

      <h2 className={legal.h2}>4. How to ask for a refund</h2>
      <p className={legal.p}>
        Email <LegalLink href="mailto:support@hiiipower.app">support@hiiipower.app</LegalLink>{" "}
        from the email address you claimed the handle with. Include the handle and, if you
        have it, the payment ID from your payment receipt. We&apos;ll reply to confirm.
      </p>
      <p className={legal.p}>
        Refunds go back to the card or account you paid with. Your bank or card provider may
        take a few working days to show it.
      </p>

      <h2 className={legal.h2}>5. Cancellation</h2>
      <p className={legal.p}>
        Because a handle claim is a single payment, cancelling it means asking for a refund
        as described above.
      </p>

      <h2 className={legal.h2}>6. Contact</h2>
      <p className={legal.p}>
        For questions about payments or refunds, email{" "}
        <LegalLink href="mailto:support@hiiipower.app">support@hiiipower.app</LegalLink>.
      </p>
    </LegalPageLayout>
  );
}
