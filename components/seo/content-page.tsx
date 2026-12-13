import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ExperienceShell } from "@/components/experience/experience-shell";
import { GetAppBlock } from "@/components/experience/get-app-block";
import { getContentPage } from "@/lib/content-pages";
import { pageMetadata } from "@/lib/seo";

/** Metadata (title, description, canonical, OG, Twitter) for a content page. */
export function contentPageMetadata(slug: string): Metadata {
  const page = getContentPage(slug);
  return pageMetadata({
    path: `/${page.slug}`,
    title: page.title,
    description: page.description,
  });
}

const linkClass =
  "text-white underline decoration-white/20 underline-offset-2 transition-colors hover:text-accent hover:decoration-accent";

export function H2({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-display mt-12 mb-4 text-xl font-semibold tracking-tight text-white first:mt-0 sm:text-2xl">
      {children}
    </h2>
  );
}

export function P({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-6 text-sm leading-relaxed text-white/60 sm:text-base">
      {children}
    </p>
  );
}

export function UL({ children }: { children: React.ReactNode }) {
  return (
    <ul className="mb-6 list-disc space-y-3 pl-6 text-sm leading-relaxed text-white/60 sm:text-base">
      {children}
    </ul>
  );
}

export function B({ children }: { children: React.ReactNode }) {
  return <strong className="font-semibold text-white">{children}</strong>;
}

export function A({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className={linkClass}>
      {children}
    </Link>
  );
}

/**
 * Shared frame for search landing pages: heading, body copy, an optional
 * AI or Not card, and the download / waitlist block.
 */
export function ContentPage({
  slug,
  intro,
  showQuizCard = false,
  children,
}: {
  slug: string;
  intro: React.ReactNode;
  /** Show the "Play AI or Not" card above the download block. */
  showQuizCard?: boolean;
  children: React.ReactNode;
}) {
  const page = getContentPage(slug);
  return (
    <ExperienceShell>
      <main>
        <section className="px-5 pt-28 pb-10 sm:px-8 sm:pt-36 sm:pb-14 lg:px-12">
          <div className="mx-auto max-w-3xl">
            <p className="mb-4 text-[10px] font-semibold tracking-[0.28em] text-white/40 uppercase">
              {page.eyebrow}
            </p>
            <h1 className="font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              {page.heading}
            </h1>
            <p className="mt-6 text-base leading-relaxed text-white/70 sm:text-lg">
              {intro}
            </p>
          </div>
        </section>

        <section className="px-5 pb-10 sm:px-8 lg:px-12">
          <article className="mx-auto max-w-3xl">{children}</article>
        </section>

        {showQuizCard ? (
        <section className="px-5 pb-8 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-3xl rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <p className="font-display text-lg font-semibold text-white sm:text-xl">
              Think you can still tell what&apos;s real?
            </p>
            <p className="mt-2 text-sm leading-relaxed text-white/60 sm:text-base">
              Ten pictures, half of them made by AI. See how many you get
              right.
            </p>
            <Link
              href="/ai-or-not"
              className="mt-5 inline-flex items-center rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-accent hover:text-accent"
            >
              Play AI or Not
            </Link>
          </div>
        </section>
        ) : null}

        <section id="join" className="scroll-mt-24 px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Get HiiiPower
            </h2>
            <p className="mx-auto mt-4 max-w-md text-sm text-white/50 sm:text-base">
              On iPhone and Android. Invite-only for now: got a code, download
              the app. No code, join the waitlist.
            </p>
            <div className="relative mx-auto mt-10 flex justify-center">
              <GetAppBlock utmContent={page.slug} />
            </div>
          </div>
        </section>
      </main>
    </ExperienceShell>
  );
}
