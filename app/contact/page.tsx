"use client";

import { LegalLink, LegalPageLayout, legal } from "@/components/experience/legal-page";

export default function ContactPage() {
  return (
    <LegalPageLayout eyebrow="Help" title="Contact Us">
      <p className={legal.p}>
        For payments, refunds, your handle claim, your account or anything else, email us.
      </p>

      <ul className={legal.ul}>
        <li>
          <strong className={legal.strong}>Company:</strong> HiiiPower Technologies Private
          Limited
        </li>
        <li>
          <strong className={legal.strong}>Email:</strong>{" "}
          <LegalLink href="mailto:support@hiiipower.app">support@hiiipower.app</LegalLink>
        </li>
        <li>
          <strong className={legal.strong}>Registered office:</strong> [REGISTERED OFFICE
          ADDRESS TO BE CONFIRMED]
        </li>
      </ul>

      <p className={legal.p}>
        For help with the app, see <LegalLink href="/support">Support</LegalLink>.
      </p>

      <h3 className={legal.h3}>Policies</h3>
      <ul className={legal.ul}>
        <li>
          <LegalLink href="/tos">Terms of Service</LegalLink>
        </li>
        <li>
          <LegalLink href="/claim-terms">Handle Claim Terms</LegalLink>
        </li>
        <li>
          <LegalLink href="/privacy">Privacy Policy</LegalLink>
        </li>
        <li>
          <LegalLink href="/refunds">Refund and Cancellation Policy</LegalLink>
        </li>
        <li>
          <LegalLink href="/shipping">Shipping and Delivery Policy</LegalLink>
        </li>
      </ul>
    </LegalPageLayout>
  );
}
