"use client";

import React from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { cinemaEase } from "@/components/experience/motion";
import { ShareButtons } from "@/components/data-wrapped/share-buttons";
import { WrappedFacts } from "@/components/data-wrapped/wrapped-result-panel";
import {
  WRAPPED_YEAR,
  fmtMoney,
  fmtNum,
  type WrappedResult,
} from "@/lib/data-wrapped";

const SLIDE_MS = 5500;

/** Number that counts up when its slide opens. */
function CountUp({ to, prefix = "" }: { to: number; prefix?: string }) {
  const [n, setN] = React.useState(0);
  React.useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const dur = 1400;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return (
    <>
      {prefix}
      {n.toLocaleString("en-US")}
    </>
  );
}

function Kicker({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] font-semibold tracking-[0.28em] text-white/45 uppercase">
      {children}
    </p>
  );
}

function Big({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-display my-3 text-6xl font-semibold leading-none tracking-tight text-accent sm:text-7xl">
      {children}
    </p>
  );
}

type Slide = { key: string; body: React.ReactNode; final?: boolean };

export function WrappedStory({
  handle,
  result: r,
  path,
  onClose,
}: {
  handle: string;
  result: WrappedResult;
  path: string;
  onClose: () => void;
}) {
  const second = r.perCompany[1];
  const metaApps =
    r.top.id === "meta" && r.top.apps.length > 0
      ? `${r.top.apps.join(", ").replace(/, ([^,]*)$/, " and $1")} ${r.top.apps.length > 1 ? "are" : "is"} Meta. `
      : "";

  const slides: Slide[] = [
    {
      key: "reveal",
      body: (
        <>
          <Kicker>@{handle} · {WRAPPED_YEAR}</Kicker>
          <p className="mt-8 text-xl text-white/80">This year, big tech made</p>
          <Big>
            <CountUp to={r.total} prefix="$" />
          </Big>
          <p className="text-xl text-white/80">off your data.</p>
          <p className="mt-10 text-sm text-white/45">You got a feed.</p>
        </>
      ),
    },
    {
      key: "lifetime",
      body: (
        <>
          <Kicker>Since {r.sinceYear}</Kicker>
          <p className="mt-8 text-xl text-white/80">
            Over {r.years} years, that adds up to
          </p>
          <Big>
            <CountUp to={r.lifetime} prefix="$" />
          </Big>
          <p className="text-xl text-white/80">made off you.</p>
          <p className="mt-10 text-sm text-white/45">You never saw a cent of it.</p>
        </>
      ),
    },
    {
      key: "top",
      body: (
        <>
          <Kicker>Made the most</Kicker>
          <p className="font-display mt-8 text-4xl font-semibold text-white">
            {r.top.name}
          </p>
          <p className="mt-2 text-lg text-white/70">made the most off you this year.</p>
          <Big>
            <CountUp to={r.top.value} prefix="$" />
          </Big>
          <p className="text-sm text-white/50">
            {metaApps}
            That&apos;s {r.top.share}% of your total
            {second ? `. ${second.name} came next with ${fmtMoney(second.value)}.` : "."}
          </p>
        </>
      ),
    },
    {
      key: "hours",
      body: (
        <>
          <Kicker>Time</Kicker>
          <p className="mt-8 text-xl text-white/80">You scrolled for</p>
          <Big>
            <CountUp to={r.hoursYear} />
          </Big>
          <p className="text-xl text-white/80">hours this year.</p>
          <p className="mt-10 text-sm text-white/50">
            That&apos;s {fmtNum(r.daysYear)} full days.
          </p>
        </>
      ),
    },
    ...(r.ads
      ? [
          {
            key: "ads",
            body: (
              <>
                <Kicker>Ads</Kicker>
                <p className="mt-8 text-xl text-white/80">On {r.ads.app},</p>
                <Big>1 in {r.ads.oneIn}</Big>
                <p className="text-xl text-white/80">posts in your feed is an ad.</p>
                <p className="mt-10 text-sm text-white/50">
                  You gave {r.ads.app} {fmtNum(r.ads.hoursYear)} hours this year.
                </p>
              </>
            ),
          },
        ]
      : []),
    {
      key: "type",
      body: (
        <>
          <Kicker>Your type</Kicker>
          <p className="font-display mt-10 text-4xl font-semibold leading-tight text-accent sm:text-5xl">
            {r.persona.name}
          </p>
          <p className="mx-auto mt-6 max-w-xs text-lg text-white/75">{r.persona.line}</p>
        </>
      ),
    },
    {
      key: "share",
      final: true,
      body: (
        <div className="w-full">
          <Kicker>@{handle} · {WRAPPED_YEAR} Data Wrapped</Kicker>
          <p className="mt-6 text-white/60">Big tech made</p>
          <p className="font-display text-5xl font-semibold tracking-tight text-accent">
            {fmtMoney(r.total)}
          </p>
          <p className="mb-5 text-white/60">off you in {WRAPPED_YEAR}.</p>
          <div className="text-left">
            <WrappedFacts result={r} />
          </div>
          <div className="mt-5" onClick={(e) => e.stopPropagation()}>
            <ShareButtons handle={handle} result={r} path={path} />
            <div className="mt-2 border-t border-white/10 pt-4">
              <p className="text-sm text-white/70">
                Real power over your data. HiiiPower has no ads and sells nothing you share.
              </p>
              <Link
                href="/download"
                className="mt-3 inline-flex items-center justify-center rounded-full border border-accent/60 px-5 py-2 text-sm font-medium text-accent transition hover:bg-accent/10"
              >
                Get HiiiPower on iPhone or Android
              </Link>
            </div>
          </div>
        </div>
      ),
    },
  ];

  const [i, setI] = React.useState(0);
  const current = slides[i];
  const last = slides.length - 1;

  const next = React.useCallback(() => setI((v) => Math.min(last, v + 1)), [last]);
  const prev = React.useCallback(() => setI((v) => Math.max(0, v - 1)), []);

  React.useEffect(() => {
    if (current.final) return;
    const t = setTimeout(next, SLIDE_MS);
    return () => clearTimeout(t);
  }, [i, current.final, next]);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose, next, prev]);

  const onTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (current.final) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (e.clientX - rect.left < rect.width * 0.3) prev();
    else next();
  };

  // Portal to <body> so the page shell (z-10) cannot stack the site header above us.
  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`Your ${WRAPPED_YEAR} Data Wrapped`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-sm"
    >
      <div
        className="relative flex h-[100dvh] w-full max-w-[440px] flex-col overflow-hidden bg-[#060606] sm:h-[min(92dvh,820px)] sm:rounded-2xl sm:border sm:border-white/10"
        style={{
          backgroundImage:
            "radial-gradient(circle at 50% 42%, rgba(255,51,102,0.12), rgba(255,51,102,0) 60%)",
        }}
      >
        <div className="flex gap-1 px-3 pt-3">
          {slides.map((s, idx) => (
            <div key={s.key} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/15">
              {idx < i && <div className="h-full w-full bg-white/90" />}
              {idx === i && (
                <motion.div
                  key={s.key}
                  className="h-full bg-white/90"
                  initial={{ width: s.final ? "100%" : "0%" }}
                  animate={{ width: "100%" }}
                  transition={{
                    duration: s.final ? 0 : SLIDE_MS / 1000,
                    ease: "linear",
                  }}
                />
              )}
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between px-4 pt-3">
          <span className="text-xs font-semibold text-white/60">HiiiPower</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full px-2 py-1 text-xl leading-none text-white/60 hover:text-white"
          >
            ×
          </button>
        </div>

        <div
          className="relative flex flex-1 cursor-pointer select-none items-center justify-center overflow-y-auto px-7 py-4 text-center"
          onClick={onTap}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={current.key}
              initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -16, filter: "blur(6px)" }}
              transition={{ duration: 0.45, ease: cinemaEase }}
              className="w-full"
            >
              {current.body}
            </motion.div>
          </AnimatePresence>
        </div>

        <p className="pb-4 text-center text-[11px] text-white/30">
          {current.final ? "Estimates. See how we got them below." : "Tap to continue"}
        </p>
      </div>
    </motion.div>,
    document.body,
  );
}
