import React from "react";
import { ResultsWaitlistActions } from "@/components/experience/results-waitlist-actions";

/** The HiiiPower pitch under a Wrapped result: results panel and shared page. */
export function HiiiPowerPitch({ utmContent }: { utmContent: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="mb-3 text-[10px] font-semibold tracking-[0.28em] text-accent uppercase">
        Real power over your data
      </p>
      <h3 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
        You can&apos;t get that money back.{" "}
        <span className="text-white/50">You can stop handing over more.</span>
      </h3>
      <p className="mt-4 text-sm leading-relaxed text-white/50 sm:text-base">
        HiiiPower is a social app for real people.{" "}
        <span className="font-semibold text-white">
          No ads, no algorithm, and nothing you share is sold.
        </span>{" "}
        Real people, real moments, real power. Live now on iPhone and Android.
      </p>
      <ResultsWaitlistActions utmContent={utmContent} />
    </div>
  );
}
