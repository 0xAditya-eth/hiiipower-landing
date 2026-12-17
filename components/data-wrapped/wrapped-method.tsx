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
          These are estimates, not your real account data. We start from what
          each company earns per user, from its own quarterly results where it
          publishes them. We adjust for where you live and how much you use
          each app compared with a typical user, capped at three times the
          average. Meta reports one figure per person across Facebook,
          Instagram, WhatsApp and Threads, so those apps share it.
        </p>
        <p>
          TikTok and X don&apos;t publish results, so theirs come from
          industry estimates. Ads seen is a rough count from typical ad load
          per hour. Your @ only labels your card. We can&apos;t see your
          account, and nothing you enter is stored.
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
