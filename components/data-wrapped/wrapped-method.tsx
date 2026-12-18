import React from "react";
import { WRAPPED_SOURCES } from "@/lib/data-wrapped";

/** Short, honest note on where the numbers come from. */
export function WrappedMethod() {
  return (
    <details className="group border border-white/10 bg-white/[0.02] px-6 py-5 sm:px-8">
      <summary className="cursor-pointer list-none text-sm font-semibold text-white">
        How we got these numbers{" "}
        <span className="text-white/40 transition group-open:rotate-180">▾</span>
      </summary>
      <div className="mt-4 space-y-3 text-sm leading-relaxed text-white/55">
        <p>
          These are estimates, not your real account data, and not money
          anyone owes you. The yearly figure is the Web3 Foundation&apos;s
          &quot;The Hidden Price of Free&quot; report (May 2026): the average
          yearly value of one person&apos;s data in your region, from ads, AI,
          data brokers and more, not just ad revenue. We use its central
          figure. Its low and high figures are its margin of error, so your
          hours don&apos;t move the number.
        </p>
        <p>
          &quot;Since&quot; is this year&apos;s figure times your years on
          social media. It counts every year at 2026&apos;s value, so it runs
          high for your early years. &quot;Made the most&quot; splits the
          yearly figure across the companies behind your apps by each
          one&apos;s ad revenue per user, from its latest quarter times four.
          Facebook, Instagram, WhatsApp and Threads all count as Meta. TikTok
          and X don&apos;t publish results, so theirs are industry estimates.
        </p>
        <p>
          The ads figure is WhistleOut&apos;s count of how many feed posts are
          ads on each app. It isn&apos;t measured for YouTube, WhatsApp or
          Threads. Hours are your own answers. Your type is just for fun. Your
          @ only labels your card. We can&apos;t see your account, and nothing
          you enter is stored.
        </p>
        <ul className="space-y-1.5">
          {WRAPPED_SOURCES.map((s) => (
            <li key={s.href}>
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/70 underline decoration-white/20 underline-offset-2 transition-colors hover:text-white"
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}
