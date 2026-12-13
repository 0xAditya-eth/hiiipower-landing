import { A, B, ContentPage, H2, P, UL, contentPageMetadata } from "@/components/seo/content-page";

const SLUG = "private-photo-sharing-app";
export const metadata = contentPageMetadata(SLUG);

export default function PrivatePhotoSharingAppPage() {
  return (
    <ContentPage
      slug={SLUG}
      intro="Group chats bury photos and public apps turn them into content. HiiiPower is for sharing what's happening with the people you're actually close to."
    >
      <H2>Built for friends, not an audience</H2>
      <P>
        There are no public likes, no follower counts and no view numbers on
        HiiiPower. Nobody is performing, because there&apos;s nothing to win.
        When a friend&apos;s photo means something to you, you send them an
        appreciation, and it arrives as a private message, not a public
        reaction.
      </P>

      <H2>Who sees what</H2>
      <UL>
        <li>
          <B>Circles.</B> Friends sit in an Outer Circle or a closer Inner
          Circle.
        </li>
        <li>
          <B>Private posts are encrypted.</B> So is your archive.
        </li>
        <li>
          <B>Chats are end-to-end encrypted.</B> Only you and the person
          you&apos;re talking to can read them.
        </li>
        <li>
          <B>You choose how precise the location is.</B> Every post carries a
          location label, and you decide whether it shows the place, the city
          or just the country.
        </li>
        <li>
          <B>Delete anything.</B> Posts can&apos;t be edited, but you can delete
          any of them, any time.
        </li>
      </UL>

      <H2>The people are real</H2>
      <P>
        Privacy doesn&apos;t mean much if the friend request came from a fake.
        Every account passes a one-time face scan with a liveness check, done
        on the phone. Face images never leave the device. There are no bots and
        no brand accounts, so the people you share with are people.{" "}
        <A href="/no-bots-social-app">How the face check works</A>.
      </P>

      <H2>The photos are real</H2>
      <P>
        Posts are taken with the in-app camera in the moment, with no gallery
        uploads and no filters. That keeps your feed free of AI images and
        reposted screenshots. Photos only for now; video isn&apos;t live yet.
        Curious how good AI images have got? <A href="/ai-or-not">Play AI or Not</A>.
      </P>

      <H2>Your data stays yours</H2>
      <P>
        No ads, so nobody is paying to reach you. We don&apos;t sell or share
        your data with anyone, and we never train AI on your photos. More on
        that in <A href="/social-media-that-doesnt-sell-your-data">how we handle
        your data</A>.
      </P>

      <H2>How to get in</H2>
      <P>
        HiiiPower is on iPhone and Android, invite-only for now. Ask a friend
        who&apos;s already on it for a code, or{" "}
        <A href="/invite">join the waitlist</A>.
      </P>
    </ContentPage>
  );
}
