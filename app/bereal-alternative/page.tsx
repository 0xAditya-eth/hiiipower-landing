import { A, B, ContentPage, H2, P, UL, contentPageMetadata } from "@/components/seo/content-page";

const SLUG = "bereal-alternative";
export const metadata = contentPageMetadata(SLUG);

export default function BerealAlternativePage() {
  return (
    <ContentPage
      slug={SLUG}
      intro="BeReal got one big thing right: a photo from right now beats a photo from your camera roll. HiiiPower starts from the same idea and changes the parts that wore people out."
    >
      <H2>What stays the same</H2>
      <P>
        Posts are taken in the moment with the in-app camera. No gallery
        uploads, no filters, no editing. The point is the same as it was on
        BeReal: show what&apos;s actually happening, not what you staged.
      </P>

      <H2>What&apos;s different</H2>
      <UL>
        <li>
          <B>No daily alarm.</B> BeReal pings everyone at one random time and
          gives you two minutes. HiiiPower has no timer and no posting window.
          Post when something happens, or skip the day. Posting is optional.
        </li>
        <li>
          <B>Every account is a verified person.</B> Signing up on HiiiPower
          includes a one-time face scan with a liveness check, done on your
          phone. Your face images never leave the device. No bots, no fake
          profiles, no brand accounts.
        </li>
        <li>
          <B>No likes, no follower counts.</B> Nothing public to keep score
          with. If a post means something to you, you can send the person an
          appreciation, which arrives as a private message.
        </li>
        <li>
          <B>No ads.</B> No sponsored posts, no brands in your feed.
        </li>
        <li>
          <B>Circles.</B> Friends sit in an Outer Circle or a closer Inner
          Circle.
        </li>
        <li>
          <B>Places that count.</B> Every post shows where it was taken, at the
          level you choose: place, city or country. Long-press a post&apos;s
          location to add that place to your Bucket List. It&apos;s marked done
          when you post from there yourself.
        </li>
        <li>
          <B>Medals.</B> You earn medals and achievements as you go, for
          things you actually did.
        </li>
      </UL>

      <H2>Who should switch</H2>
      <P>
        If you liked BeReal for the honesty and drifted away because of the
        alarm, the strangers, or the feeling of performing on a two-minute
        clock, HiiiPower is worth a look. If the daily ritual is what you love,
        BeReal still does that, and we&apos;re not trying to copy it.
      </P>

      <H2>The feed</H2>
      <P>
        People you follow, <A href="/social-media-without-algorithm">newest first</A>.
        No ranking and no suggested strangers. You see what your friends
        posted, then you close the app.
      </P>

      <H2>Is it free?</H2>
      <P>
        Yes, free to download and use, with no ads. We don&apos;t sell or share
        your data, and we never train AI on your posts.
      </P>

      <H2>Before you switch</H2>
      <P>
        Check your eye first. <A href="/ai-or-not">AI or Not</A> shows you ten
        pictures, half of them made by AI. It&apos;s a quick reminder of why
        camera-only matters. Then get the app on iPhone or Android. It&apos;s
        invite-only for now, so if no friend has a code,{" "}
        <A href="/invite">join the waitlist</A>.
      </P>
    </ContentPage>
  );
}
