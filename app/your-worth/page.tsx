"use client";

import React from "react";
import { ExperienceShell } from "@/components/experience/experience-shell";
import { HeroCascade } from "@/components/experience/motion";
import { DataWrapped } from "@/components/data-wrapped/data-wrapped";
import { WrappedMethod } from "@/components/data-wrapped/wrapped-method";
import { WRAPPED_YEAR } from "@/lib/data-wrapped";

export default function YourWorthPage() {
  return (
    <ExperienceShell>
      <main>
        <section className="px-5 pt-28 pb-10 sm:px-8 sm:pt-32 sm:pb-12 lg:px-12">
          <div className="mx-auto max-w-3xl text-center sm:text-left">
            <HeroCascade titleIndex={1}>
              <p className="mb-4 text-[10px] font-semibold tracking-[0.28em] text-white/40 uppercase">
                Your {WRAPPED_YEAR} Data Wrapped
              </p>
              <h1 className="font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                How much did big tech{" "}
                <span className="text-white/50">make off you this year?</span>
              </h1>
              <p className="mt-5 max-w-2xl text-sm leading-relaxed text-white/50 sm:text-base">
                Pick your apps and how long you spend on them. Get your year in
                slides: what they made off you this year and since you joined, the hours, the ads, and a card
                to share.
              </p>
            </HeroCascade>
          </div>
        </section>

        <section className="px-5 pb-16 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-3xl space-y-6">
            <DataWrapped />
            <WrappedMethod />
          </div>
        </section>
      </main>
    </ExperienceShell>
  );
}
