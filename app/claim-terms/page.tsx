"use client";

import { LegalLink, LegalPageLayout, legal } from "@/components/experience/legal-page";

export default function ClaimTerms() {
  return (
    <LegalPageLayout
      eyebrow="Legal"
      title="Handle Claim Terms"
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
        <strong className={legal.strong}>Registered office:</strong> Shop No. 2, Lakhi Market, Sector 31,
        Mathura Road, Faridabad, Haryana 121003, India
        <br />
        <strong className={legal.strong}>Contact:</strong>{" "}
        <LegalLink href="mailto:support@hiiipower.app">support@hiiipower.app</LegalLink>
        <br />
        <strong className={legal.strong}>Related:</strong>{" "}
        <LegalLink href="/tos">Terms of Service</LegalLink>,{" "}
        <LegalLink href="/privacy">Privacy Policy</LegalLink>,{" "}
        <LegalLink href="/refunds">Refund and Cancellation Policy</LegalLink>,{" "}
        <LegalLink href="/shipping">Shipping and Delivery Policy</LegalLink>
      </p>

      <p className={legal.p}>
        These terms apply when you pay to claim a handle on the{" "}
        <LegalLink href="/claim">handle claim page</LegalLink>. By paying, you agree to them.
        Your use of the HiiiPower app itself is covered by our{" "}
        <LegalLink href="/tos">Terms of Service</LegalLink>.
      </p>

      <h2 className={legal.h2}>1. What you get</h2>
      <ul className={legal.ul}>
        <li>
          A reservation of the handle you picked, for use in the HiiiPower app, locked to the
          email address you entered before paying.
        </li>
        <li>
          Only an account signed up with that email can use the handle.
        </li>
        <li>
          A place on the HiiiPower waitlist. We&apos;ll invite you to the app later. We
          don&apos;t promise a date for the invite.
        </li>
      </ul>
      <p className={legal.p}>
        A handle claim doesn&apos;t include anything else, such as paid features in the app.
      </p>

      <h2 className={legal.h2}>2. Handles and emails</h2>
      <ul className={legal.ul}>
        <li>One handle per email.</li>
        <li>
          Handles are 3 to 30 characters long and use letters, numbers and dots. Capital and
          small letters count as the same handle. Some words are reserved and can&apos;t be
          claimed.
        </li>
        <li>
          Once you pay, you can&apos;t change the email or the handle. Check both before you
          pay.
        </li>
        <li>
          You must meet the eligibility rules in our{" "}
          <LegalLink href="/tos">Terms of Service</LegalLink>, and the handle must not
          impersonate someone else or break those terms.
        </li>
      </ul>

      <h2 className={legal.h2}>3. Price and payment</h2>
      <p className={legal.p}>
        The price is a one-time payment, shown on the claim page before you pay. It depends on
        the country you visit from and is shown in that country&apos;s currency where we
        support it. Payments are processed by Razorpay. We never receive your card details.
        Your bank or card provider may add its own fees, such as for currency conversion.
      </p>

      <h2 className={legal.h2}>4. Delivery</h2>
      <p className={legal.p}>
        Handle claims are digital, and nothing is shipped. As soon as your payment is
        confirmed, the handle is locked to your email and the page shows it as yours. See the{" "}
        <LegalLink href="/shipping">Shipping and Delivery Policy</LegalLink>.
      </p>

      <h2 className={legal.h2}>5. Refunds</h2>
      <p className={legal.p}>
        You can ask for a refund within 7 days of paying, minus any fee the payment provider
        charged. A refund cancels your claim. See the{" "}
        <LegalLink href="/refunds">Refund and Cancellation Policy</LegalLink>.
      </p>

      <h2 className={legal.h2}>6. Changes to these terms</h2>
      <p className={legal.p}>
        We may update these terms. The version shown when you pay applies to your claim.
      </p>

      <h2 className={legal.h2}>7. Governing law</h2>
      <p className={legal.p}>
        These terms are governed by the laws of India. The courts at Faridabad, Haryana have
        jurisdiction, except where mandatory consumer protections in your country apply.
      </p>

      <h2 className={legal.h2}>8. Contact</h2>
      <p className={legal.p}>
        Questions about handle claims or payments:{" "}
        <LegalLink href="mailto:support@hiiipower.app">support@hiiipower.app</LegalLink>. See
        also our <LegalLink href="/contact">Contact page</LegalLink>.
      </p>
    </LegalPageLayout>
  );
}
