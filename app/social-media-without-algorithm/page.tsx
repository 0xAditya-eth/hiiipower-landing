import { A, B, ContentPage, H2, P, UL, contentPageMetadata } from "@/components/seo/content-page";

const SLUG = "social-media-without-algorithm";
export const metadata = contentPageMetadata(SLUG);

export default function SocialMediaWithoutAlgorithmPage() {
  return (
    <ContentPage
      slug={SLUG}
      intro="On HiiiPower your feed is the posts from people you follow, newest first. That's the whole sorting logic. Here's why we built it that way and what it costs you."
    >
      <H2>What an algorithm does to a feed</H2>
      <P>
        A ranked feed picks posts by what&apos;s likely to keep you there:
        outrage, envy, a stranger&apos;s highlight reel, an ad every few
        swipes. Your friends&apos; posts compete with all of that, and they
        usually lose. You end up seeing what performs, not what happened.
      </P>
      <P>
        It changes how people post, too. When reach depends on the algorithm,
        everyone starts writing for it. Captions get louder, photos get more
        edited, and the feed drifts further from anyone&apos;s actual life.
      </P>

      <H2>How the HiiiPower feed works</H2>
      <UL>
        <li>
          <B>Newest first.</B> Posts show in the order they were posted.
          Nothing gets boosted and nothing gets buried.
        </li>
        <li>
          <B>People, not content.</B> No ads, no sponsored posts and no brand
          accounts. Every account belongs to a verified person.
        </li>
        <li>
          <B>No scorekeeping.</B> No likes, no follower counts and no public
          numbers of any kind, so there&apos;s nothing to optimise for.
        </li>
        <li>
          <B>An end.</B> When you&apos;ve seen what your friends posted,
          you&apos;ve seen it. Close the app and get on with your day.
        </li>
      </UL>

      <H2>Why the posts stay worth seeing</H2>
      <P>
        Without ranking there&apos;s no reason to post for reach. Every post is
        a live photo from the in-app camera, with no filters and no gallery
        uploads, and it can&apos;t be edited after the fact. So the feed stays
        a record of what people actually did, in the order they did it.
      </P>

      <H2>What you give up</H2>
      <P>
        Nothing gets surfaced for you. If you don&apos;t open the app for a
        week, you scroll back a week. We think that&apos;s the right trade: a
        friend&apos;s post sits where it belongs in time, not where a model
        decided it would get the most attention.
      </P>

      <H2>No algorithm, no AI filler</H2>
      <P>
        Ranked feeds and AI content feed each other: cheap generated posts are
        built to win the ranking. HiiiPower has neither. Read more about{" "}
        <A href="/ai-free-social-media">AI-free social media</A>, or test your
        eye with <A href="/ai-or-not">AI or Not</A>.
      </P>

      <H2>How to get in</H2>
      <P>
        HiiiPower is on iPhone and Android, invite-only for now. Got a code?
        Download the app. No code? <A href="/invite">Join the waitlist</A>.
      </P>
    </ContentPage>
  );
}
