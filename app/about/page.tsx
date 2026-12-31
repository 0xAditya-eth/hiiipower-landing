"use client";

import { LegalLink, LegalPageLayout, legal } from "@/components/experience/legal-page";
import { GetAppBlock } from "@/components/experience/get-app-block";
import { APP_STORE_LISTING_URL } from "@/lib/app-store";
import { PLAY_STORE_LISTING_URL } from "@/lib/play-store";
import { COMPANY, SITE_URL } from "@/lib/seo";

const { address } = COMPANY;

export default function AboutPage() {
  return (
    <LegalPageLayout eyebrow="Company" title="About HiiiPower">
      <p className={legal.p}>
        HiiiPower is a social app for real people. Every account belongs to a
        verified human, and every photo is taken in the moment with the
        in-app camera. There are no AI posts, no bots, no ads and no
        algorithm deciding what you see. HiiiPower is invite-only and
        available on the App Store and Google Play.
      </p>
      <p className={legal.p}>
        HiiiPower is built and operated by{" "}
        <strong className={legal.strong}>{COMPANY.legalName}</strong>, a
        company registered in India.
      </p>

      <h2 className={legal.h2}>What we build</h2>
      <ul className={legal.ul}>
        <li>
          <strong className={legal.strong}>Verified humans only:</strong> a
          one-time face scan with a liveness check confirms each person is real.
          Face images never leave the phone.
        </li>
        <li>
          <strong className={legal.strong}>Real moments:</strong> posts are
          captured live through the in-app camera, with no gallery uploads.
        </li>
        <li>
          <strong className={legal.strong}>No public metrics:</strong> no likes
          or follower counts to compare.
        </li>
        <li>
          <strong className={legal.strong}>Your data stays yours:</strong> you
          control who sees what you post and can delete it at any time. We
          don&apos;t sell your information to third parties.
        </li>
      </ul>

      <h2 className={legal.h2}>Company details</h2>
      <ul className={legal.ul}>
        <li>
          <strong className={legal.strong}>Legal name:</strong> {COMPANY.legalName}
        </li>
        {COMPANY.cin && (
          <li>
            <strong className={legal.strong}>CIN:</strong> {COMPANY.cin}
          </li>
        )}
        <li>
          <strong className={legal.strong}>Brand:</strong> HiiiPower
        </li>
        <li>
          <strong className={legal.strong}>Website:</strong>{" "}
          <LegalLink href={SITE_URL}>www.hiiipower.app</LegalLink>
        </li>
        <li>
          <strong className={legal.strong}>Registered office:</strong>{" "}
          {address.street}, {address.city}, {address.region} {address.postalCode},{" "}
          {address.country}
        </li>
        <li>
          <strong className={legal.strong}>Email:</strong>{" "}
          <LegalLink href={`mailto:${COMPANY.email}`}>{COMPANY.email}</LegalLink>
        </li>
        <li>
          <strong className={legal.strong}>Phone:</strong>{" "}
          <LegalLink href={COMPANY.phoneHref} external>
            {COMPANY.phone}
          </LegalLink>
        </li>
      </ul>

      <h2 className={legal.h2}>Our apps</h2>
      <ul className={legal.ul}>
        <li>
          <strong className={legal.strong}>iPhone:</strong>{" "}
          <LegalLink href={APP_STORE_LISTING_URL}>HiiiPower on the App Store</LegalLink>
        </li>
        <li>
          <strong className={legal.strong}>Android:</strong>{" "}
          <LegalLink href={PLAY_STORE_LISTING_URL}>HiiiPower on Google Play</LegalLink>{" "}
          (<code className={legal.code}>com.hiiipower.social</code>)
        </li>
      </ul>
      <div className="mb-8">
        <GetAppBlock utmContent="about" />
      </div>

      <h2 className={legal.h2}>Find us</h2>
      <ul className={legal.ul}>
        <li>
          <LegalLink href="https://www.instagram.com/hiiipower_app">Instagram</LegalLink>
        </li>
        <li>
          <LegalLink href="https://x.com/HiiiPoWeR_ZK">X</LegalLink>
        </li>
        <li>
          <LegalLink href="https://www.threads.com/@hiiipower_app">Threads</LegalLink>
        </li>
        <li>
          <LegalLink href="https://docs.hiiipower.app">Documentation</LegalLink>
        </li>
      </ul>

      <h2 className={legal.h2}>Policies</h2>
      <ul className={legal.ul}>
        <li>
          <LegalLink href="/tos">Terms of Service</LegalLink>
        </li>
        <li>
          <LegalLink href="/privacy">Privacy Policy</LegalLink>
        </li>
        <li>
          <LegalLink href="/support">Support</LegalLink>
        </li>
      </ul>
    </LegalPageLayout>
  );
}
