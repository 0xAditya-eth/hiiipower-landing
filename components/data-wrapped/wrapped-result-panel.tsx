"use client";

import React from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { cinemaEase } from "@/components/experience/motion";
import { ResultsWaitlistActions } from "@/components/experience/results-waitlist-actions";
import { ShareButtons } from "@/components/data-wrapped/share-buttons";
import {
  WRAPPED_YEAR,
  fmtMoney,
  fmtNum,
  type WrappedResult,
} from "@/lib/data-wrapped";

export function WrappedFacts({
  result,
  hideTopApp = false,
}: {
  result: WrappedResult;
  hideTopApp?: boolean;
}) {
  const facts: Array<[string, string]> = [
    [`Since ${result.sinceYear}`, fmtMoney(result.lifetime)],
    ...(hideTopApp
      ? []
      : [["Top app", `${result.topApp.name} · ${fmtMoney(result.topApp.value)}`] as [string, string]]),
    ["Hours scrolled", fmtNum(result.hoursYear)],
    ["Ads seen", fmtNum(result.adsYear)],
    ["Type", result.persona.name],
  ];
  return (
    <dl className="divide-y divide-white/10 border-y border-white/10">
      {facts.map(([k, v]) => (
        <div key={k} className="flex items-center justify-between gap-4 py-3">
          <dt className="text-sm text-white/50">{k}</dt>
          <dd className="text-right font-display text-base font-semibold text-white">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** What stays on the page after the story closes. */
export function WrappedResultPanel({
  handle,
  result,
  path,
  onReplay,
}: {
  handle: string;
  result: WrappedResult;
  path: string;
  onReplay: () => void;
}) {
  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: cinemaEase }}
        className="border border-white/10 bg-white/[0.03] px-6 py-10 sm:px-10"
      >
        <p className="text-center text-[10px] font-semibold tracking-[0.28em] text-white/40 uppercase">
          @{handle} · {WRAPPED_YEAR} Data Wrapped
        </p>
        <p className="mt-6 text-center text-white/60">Big tech made</p>
        <p className="font-display text-center text-5xl font-semibold tracking-tight text-accent sm:text-6xl">
          {fmtMoney(result.total)}
        </p>
        <p className="mb-8 text-center text-white/60">off you in {WRAPPED_YEAR}.</p>
        <WrappedFacts result={result} />
        <div className="mx-auto mt-8 max-w-sm">
          <ShareButtons handle={handle} result={result} path={path} />
          <div className="text-center">
            <Button variant="ghost" size="sm" onClick={onReplay}>
              Watch it again
            </Button>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.6, ease: cinemaEase }}
        className="border border-white/10 bg-white/[0.03] px-6 py-10 sm:px-10"
      >
        <div className="mx-auto max-w-2xl text-center">
          <p className="mb-3 text-[10px] font-semibold tracking-[0.28em] text-accent uppercase">
            Own your data
          </p>
          <h3 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            You can&apos;t get that money back. You can stop handing over more.
          </h3>
          <p className="mt-4 text-sm leading-relaxed text-white/50 sm:text-base">
            HiiiPower is a social app for verified humans. No ads, no
            algorithm, and your data stays yours. Live on iPhone and Android.
          </p>
          <ResultsWaitlistActions utmContent="wrapped" />
        </div>
      </motion.div>
    </div>
  );
}
