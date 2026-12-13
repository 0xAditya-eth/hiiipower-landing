import { A, B, ContentPage, H2, P, UL, contentPageMetadata } from "@/components/seo/content-page";

const SLUG = "social-media-that-doesnt-sell-your-data";
export const metadata = contentPageMetadata(SLUG);

export default function SocialMediaThatDoesntSellYourDataPage() {
  return (
    <ContentPage
      slug={SLUG}
      intro="Most free apps make their money from what they know about you. HiiiPower has no ads, so there's nobody to sell you to."
    >
      <H2>How the usual deal works</H2>
      <P>
        You get the app for free. In return, it tracks what you watch, what you
        click and how long you linger, builds a profile, and sells advertisers
        the chance to reach exactly you. The feed is tuned to keep you there,
        because more time means more ads and more data.
      </P>
      <P>
        Curious what that&apos;s worth? Our{" "}
        <A href="/your-worth">data worth calculator</A> estimates how much tech
        platforms earn from your personal data, based on where you live, how
        long you&apos;ve been online and how you use it.
      </P>

      <H2>What HiiiPower does instead</H2>
      <UL>
        <li>
          <B>No ads.</B> No sponsored posts, no brand accounts, no ad
          targeting.
        </li>
        <li>
          <B>We don&apos;t sell or share your data.</B> Not with advertisers,
          not with data brokers, not with anyone.
        </li>
        <li>
          <B>We never train AI on what you post.</B>
        </li>
        <li>
          <B>Your face stays on your phone.</B> The one-time face check runs on
          the device and your face images never leave it.
        </li>
        <li>
          <B>Encryption where it counts.</B> Chats are end-to-end encrypted.
          Private posts and your archive are encrypted.
        </li>
        <li>
          <B>You set the location.</B> Every post has a location label, and you
          choose whether it shows the place, the city or just the country.
        </li>
        <li>
          <B>Delete what you want.</B> Delete any post at any time. Delete your
          account and your face template goes with it.
        </li>
      </UL>

      <H2>What we do collect</H2>
      <P>
        An app can&apos;t run on nothing, so here&apos;s the honest version: your
        email to sign in, the profile you fill in, the posts you share, the
        people you connect with, and basic device information so the app
        works. The full list, with how long we keep each thing, is in our{" "}
        <A href="/privacy">privacy policy</A>.
      </P>

      <H2>No ads changes the whole app</H2>
      <P>
        Without advertisers to please, there&apos;s no reason to keep you
        scrolling. So the feed is <A href="/social-media-without-algorithm">newest
        first</A>, there are no likes or follower counts, and when you&apos;ve
        caught up you&apos;re done. Our business is built around the people
        using the app, not the ones paying to reach them.
      </P>

      <H2>Real people, real photos</H2>
      <P>
        Every account is a verified person, and every post is shot live with
        the in-app camera. No bots harvesting profiles, no AI images. Think
        you&apos;d spot one anyway? <A href="/ai-or-not">Play AI or Not</A>.
      </P>

      <H2>How to get in</H2>
      <P>
        HiiiPower is on iPhone and Android, invite-only for now. Got a code?
        Download the app. No code? <A href="/invite">Join the waitlist</A>.
      </P>
    </ContentPage>
  );
}
