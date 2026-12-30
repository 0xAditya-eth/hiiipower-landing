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
          These are estimates, not your real account data. The yearly figure
          comes from the Web3 Foundation&apos;s &quot;The Hidden Price of
          Free&quot; report (May 2026). It puts a yearly value on one
          person&apos;s data for big tech and others, from ads, AI, data
          brokers and more, not just ad revenue. It gives a low, central and
          high figure for each region. Your hours a day pick a point in that
          range: an hour or less is the low end, about two and a half hours is
          the central figure, and five or more is the high end.
        </p>
        <p>
          &quot;Since&quot; adds up your years on social media, with each
          earlier year counted 5% lower than the one after it, since your data
          was worth a little less each year you go back. We split the yearly figure
          across your apps by what each one earns from an hour of your time,
          using each company&apos;s ad revenue per user from its own results.
          Meta reports one figure across Facebook, Instagram, WhatsApp and
          Threads, so those apps share it. TikTok and X don&apos;t publish
          results, so theirs come from industry estimates.
        </p>
        <p>
          Ads seen is a rough count from typical ad load per hour, taken about
          25% lower because not every minute in an app is spent in the feed
          where ads show. Big Macs use the US price in The Economist&apos;s
          Big Mac index (July 2026). The last line of the final card compares your hours with how long something else takes, like learning a language or a pilot&apos;s flight training, using the figures listed below. Your @ only
          labels your card. We can&apos;t see your account, and nothing you
          enter is stored.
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
