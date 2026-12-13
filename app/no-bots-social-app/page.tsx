import { A, B, ContentPage, H2, P, UL, contentPageMetadata } from "@/components/seo/content-page";

const SLUG = "no-bots-social-app";
export const metadata = contentPageMetadata(SLUG);

export default function NoBotsSocialAppPage() {
  return (
    <ContentPage
      slug={SLUG}
      intro="Every HiiiPower account belongs to a verified human. Here's how the check works, what happens to your face data, and what else keeps fake accounts out."
    >
      <H2>Why bots are everywhere</H2>
      <P>
        Fake accounts are cheap to make and useful to someone. They pad
        follower counts, push scams, flood replies and, more and more, post AI
        content that looks like it came from a person. Most apps fight them
        after the fact, one report at a time, which is why they never go away.
      </P>
      <P>
        HiiiPower checks at the door instead.
      </P>

      <H2>How the face check works</H2>
      <UL>
        <li>
          <B>Get in.</B> HiiiPower is invite-only. Use a friend&apos;s code, or
          join the waitlist.
        </li>
        <li>
          <B>Sign up with your email.</B>
        </li>
        <li>
          <B>Do a one-time face scan.</B> A liveness check confirms a live
          person is in front of the camera, not a photo or a screen. It runs on
          your phone and can&apos;t be skipped.
        </li>
        <li>
          <B>That&apos;s it.</B> You do it once, not every time you open the
          app.
        </li>
      </UL>

      <H2>What happens to your face data</H2>
      <P>
        Your face images never leave your phone. We keep only an encrypted
        numeric template, which is how we stop one person from opening a second
        account. It&apos;s erased when you delete your account. We never train
        AI on it, or on anything else you post.
      </P>

      <H2>What else keeps fakes out</H2>
      <UL>
        <li>
          <B>No brand or corporate accounts.</B> Only people.
        </li>
        <li>
          <B>Camera-only posts.</B> Every post is shot with the in-app camera
          in the moment, so a fake account can&apos;t fill a feed with
          downloaded or AI-made pictures.
        </li>
        <li>
          <B>No public numbers.</B> No likes or follower counts, so there&apos;s
          no reason to buy fake ones.
        </li>
        <li>
          <B>Reports get read.</B> Report a post or a person in the app and we
          aim to review it within 2 to 3 business days.
        </li>
      </UL>

      <H2>What a verified network feels like</H2>
      <P>
        When someone messages you, there&apos;s a person on the other end. When
        a friend posts, it&apos;s their photo, from where they actually are.
        The feed is <A href="/social-media-without-algorithm">newest first</A>,
        with no ads and nothing pushed at you.
      </P>
      <P>
        If you want to see why this matters, <A href="/ai-or-not">play AI or Not</A>.
        Ten pictures, half of them AI. It gets harder every month.
      </P>

      <H2>How to get in</H2>
      <P>
        HiiiPower is on iPhone and Android, invite-only for now. Got a code?
        Download the app. No code? <A href="/invite">Join the waitlist</A>.
      </P>
    </ContentPage>
  );
}
