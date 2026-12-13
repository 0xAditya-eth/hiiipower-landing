import { A, B, ContentPage, H2, P, UL, contentPageMetadata } from "@/components/seo/content-page";

const SLUG = "ai-free-social-media";
export const metadata = contentPageMetadata(SLUG);

export default function AiFreeSocialMediaPage() {
  return (
    <ContentPage
      slug={SLUG}
      showQuizCard
      intro="Every feed you open now carries pictures nobody took. On HiiiPower, every post is a photo a verified person just shot with the app's camera. Here's how that works, and where its limits are."
    >
      <H2>Why your feed is filling up with AI</H2>
      <P>
        Image generators got good enough that a made-up sunset, a made-up crowd
        or a made-up person passes at a glance. Ranked feeds reward whatever
        keeps you scrolling, and AI content is cheap to make in bulk. Add
        accounts run by software instead of people, and a growing share of what
        you see never happened.
      </P>
      <P>
        Labels and detectors don&apos;t fix it. They run after the post is up,
        they miss things, and they turn scrolling into a guessing game. If you
        think you&apos;d always spot the fake, <A href="/ai-or-not">try AI or Not</A>{" "}
        and see how you do.
      </P>

      <H2>How HiiiPower keeps AI images out</H2>
      <UL>
        <li>
          <B>Camera only.</B> Posts are shot with the in-app camera at the
          moment you post. There&apos;s no gallery upload for posts, so
          there&apos;s nowhere to paste a generated image. Your photo library is
          only used for your profile picture.
        </li>
        <li>
          <B>No filters, no editing.</B> What the camera caught is what goes
          up. Posts can&apos;t be edited later, only deleted.
        </li>
        <li>
          <B>A place on every post.</B> Each post carries a location label, and
          you choose whether it shows the place, the city or just the country.
        </li>
        <li>
          <B>Photos only, for now.</B> Video posting isn&apos;t live yet.
        </li>
      </UL>

      <H2>How it keeps AI accounts out</H2>
      <P>
        A camera rule is only half of it. So every account starts with a
        one-time face scan with a liveness check, done on your phone. It
        confirms a live person is holding it. Your face images never leave the
        device. We keep only an encrypted numeric template so the same face
        can&apos;t open a second account, and it&apos;s erased when you delete
        yours. More on that in <A href="/no-bots-social-app">how we keep bots out</A>.
      </P>
      <P>
        There are no brand or corporate accounts either. Everyone in your feed
        is a person.
      </P>

      <H2>Where we do use software</H2>
      <P>
        &ldquo;AI-free&rdquo; here means the posts and the people, and we&apos;d
        rather say that plainly. The app itself runs software checks: the face
        scan runs on your phone, and posts are screened for nudity before they
        show up. We never train AI on anything you post.
      </P>

      <H2>What it&apos;s like to use</H2>
      <P>
        Your feed shows people you follow, <A href="/social-media-without-algorithm">newest first</A>.
        No ranking, no ads, no likes or follower counts. You post when
        something happens, or you don&apos;t post at all. When you&apos;re
        caught up, you&apos;re done.
      </P>

      <H2>Who it&apos;s for</H2>
      <P>
        People who are tired of guessing. If you&apos;d rather see a blurry
        real photo from a friend than a perfect fake from a stranger, this is
        the trade we made for you.
      </P>

      <H2>How to get in</H2>
      <P>
        HiiiPower is on iPhone and Android, and invite-only for now. If a
        friend has a code, download the app and enter it there. If not,{" "}
        <A href="/invite">join the waitlist</A> and play AI or Not while you
        wait.
      </P>
    </ContentPage>
  );
}
