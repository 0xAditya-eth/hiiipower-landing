"use client";

import { LegalLink, LegalPageLayout, legal } from "@/components/experience/legal-page";

export default function ContactPage() {
  return (
    <LegalPageLayout eyebrow="Help" title="Contact Us">
      <p className={legal.p}>
        For payments, refunds, your handle claim, your account or anything else, email or call us.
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
          <strong className={legal.strong}>Phone:</strong>{" "}
          <LegalLink href="tel:+919650693121" external>+91 96506 93121</LegalLink>
        </li>
        <li>
          <strong className={legal.strong}>Registered office:</strong> Shop No. 2, Lakhi Market, Sector
          31, Mathura Road, Faridabad, Haryana 121003, India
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
