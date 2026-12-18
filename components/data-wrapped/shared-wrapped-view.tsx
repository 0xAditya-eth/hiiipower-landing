"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ExperienceShell } from "@/components/experience/experience-shell";
import { cinemaEase } from "@/components/experience/motion";
import { WrappedFacts } from "@/components/data-wrapped/wrapped-result-panel";
import { WrappedMethod } from "@/components/data-wrapped/wrapped-method";
import { HiiiPowerPitch } from "@/components/data-wrapped/hiiipower-pitch";
import { WRAPPED_YEAR, fmtMoney, type WrappedResult } from "@/lib/data-wrapped";

/** What a friend sees when they open someone's Wrapped link. */
export function SharedWrappedView({
  handle,
  result,
}: {
  handle: string;
  result: WrappedResult;
}) {
  return (
    <ExperienceShell>
      <main className="px-5 pt-28 pb-16 sm:px-8 sm:pt-32 lg:px-12">
        <div className="mx-auto max-w-xl space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 28, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.7, ease: cinemaEase }}
            className="border border-white/10 bg-white/[0.03] px-6 py-10 sm:px-10"
          >
            <p className="text-center text-[10px] font-semibold tracking-[0.28em] text-white/40 uppercase">
              @{handle}&apos;s {WRAPPED_YEAR} Data Wrapped
            </p>
            <p className="mt-6 text-center text-white/60">Big tech made</p>
            <p className="font-display text-center text-5xl font-semibold tracking-tight text-accent sm:text-6xl">
              {fmtMoney(result.total)}
            </p>
            <p className="mb-8 text-center text-white/60">
              off @{handle} in {WRAPPED_YEAR}.
            </p>
            <WrappedFacts result={result} />
            <p className="mt-6 text-center text-sm italic text-white/50">
              &ldquo;{result.persona.line}&rdquo;
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6, ease: cinemaEase }}
            className="text-center"
          >
            <Link
              href="/your-worth"
              className="inline-flex w-full items-center justify-center rounded-full bg-accent px-7 py-3.5 text-base font-medium text-accent-ink transition hover:brightness-110"
            >
              Check yours
            </Link>
            <p className="mt-3 text-xs text-white/40">About 20 seconds. Nothing is saved.</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6, ease: cinemaEase }}
            className="border border-white/10 bg-white/[0.03] px-6 py-10 sm:px-10"
          >
            <HiiiPowerPitch utmContent="wrapped-shared" />
          </motion.div>

          <WrappedMethod />
        </div>
      </main>
    </ExperienceShell>
  );
}
