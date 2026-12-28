"use client";

import React from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ExperienceShell } from "@/components/experience/experience-shell";
import { cinemaEase } from "@/components/experience/motion";
import { GetAppBlock } from "@/components/experience/get-app-block";
import { SITE_URL } from "@/lib/seo";
import { drawFocusCard } from "@/lib/focus-thief-card";
import {
  DEFAULT_PICKUPS,
  DEFAULT_PINGS,
  FOCUS_SOURCES,
  MAX_PICKUPS,
  MAX_PINGS,
  MIN_PICKUPS,
  MIN_PINGS,
  STUDY_NOTIFICATIONS_PER_DAY,
  computeFocus,
  dayMinutes,
  dayWord,
  fmtGap,
  fmtInt,
  sharePath,
  type FocusResult,
} from "@/lib/focus-thief";

function shareText(r: FocusResult): string {
  const days = Math.round(r.focusDays);
  return `My phone pulled me off what I was doing ${fmtInt(r.pingsYear)} times this year. Getting back on track after each one cost me up to ${fmtInt(days)} ${dayWord(days)} of focus. I'm a ${r.type.name}.\n\nWork out yours:`;
}

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** One waking day as 16 rows of 60 minutes: pings, recovery, clear focus. */
function DayGrid({ pings }: { pings: number }) {
  const mins = React.useMemo(() => dayMinutes(pings), [pings]);
  const rows = Array.from({ length: 16 }, (_, r) => mins.slice(r * 60, r * 60 + 60));
  const clear = mins.reduce((n, v) => n + (v === 0 ? 1 : 0), 0);
  return (
    <div
      role="img"
      aria-label={`One waking day of 960 minutes: ${pings} pings, ${clear} minutes of clear focus`}
      className="space-y-[3px]"
    >
      {rows.map((row, r) => (
        <div key={r} className="flex gap-[1px]">
          {Array.from(row).map((v, c) => (
            <span
              key={c}
              className={`h-3 flex-1 transition-colors duration-500 sm:h-4 ${
                v === 2 ? "bg-[#ff3366]" : v === 1 ? "bg-[#ff3366]/30" : "bg-white/12"
              }`}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

function ShareRow({ r }: { r: FocusResult }) {
  const [note, setNote] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const url = `${SITE_URL}${sharePath(r)}`;
  const flash = (t: string) => {
    setNote(t);
    setTimeout(() => setNote(null), 2500);
  };

  const onStory = async () => {
    setBusy(true);
    try {
      const blob = await drawFocusCard(r);
      const name = "my-focus-thief.png";
      const file = new File([blob], name, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], text: `${shareText(r)} ${url}` });
          return;
        } catch (err) {
          if ((err as Error)?.name === "AbortError") return;
        }
      }
      download(blob, name);
      flash("Card saved. Add it to your story.");
    } finally {
      setBusy(false);
    }
  };

  const open = (href: string) => window.open(href, "_blank", "noopener");

  return (
    <div className="flex flex-col items-stretch gap-2.5">
      <Button size="md" onClick={onStory} disabled={busy}>
        {busy ? "Making your card..." : "Share to story"}
      </Button>
      <div className="grid grid-cols-3 gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() =>
            open(
              `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText(r))}&url=${encodeURIComponent(url)}`
            )
          }
        >
          Post on X
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() =>
            open(`https://www.threads.net/intent/post?text=${encodeURIComponent(`${shareText(r)} ${url}`)}`)
          }
        >
          Threads
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(url);
              flash("Link copied.");
            } catch {
              flash("Couldn't copy.");
            }
          }}
        >
          Copy link
        </Button>
      </div>
      <p className="min-h-4 text-center text-xs text-white/50" aria-live="polite">
        {note ?? ""}
      </p>
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  onChange,
  hint,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
  hint: string;
}) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between text-sm font-semibold text-white">
        {label}
        <span className="font-display text-2xl text-[#ff3366]">{value}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-3 w-full accent-[#ff3366]"
      />
      <span className="mt-2 block text-xs leading-relaxed text-white/40">{hint}</span>
    </label>
  );
}

export function FocusThief({ sharedDays }: { sharedDays?: number }) {
  const [pings, setPings] = React.useState(DEFAULT_PINGS);
  const [pickups, setPickups] = React.useState(DEFAULT_PICKUPS);
  const [shown, setShown] = React.useState(false);
  const resultRef = React.useRef<HTMLDivElement>(null);

  const r = computeFocus(pings, pickups);
  const days = Math.round(r.focusDays);

  const reveal = () => {
    setShown(true);
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };

  return (
    <ExperienceShell>
      <main>
        <section className="px-5 pt-28 pb-8 sm:px-8 sm:pt-32 lg:px-12">
          <div className="mx-auto max-w-2xl">
            {sharedDays !== undefined ? (
              <p className="mb-5 inline-block border border-[#ff3366]/40 bg-[#ff3366]/10 px-3 py-1.5 text-xs text-white/80">
                A friend&apos;s phone stole {sharedDays} {dayWord(sharedDays)} of their focus. Your turn.
              </p>
            ) : null}
            <p className="mb-4 text-[10px] font-semibold tracking-[0.28em] text-white/40 uppercase">
              Focus thief
            </p>
            <h1 className="font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              How much focus did your phone{" "}
              <span className="text-white/50">steal this year?</span>
            </h1>
            <p className="mt-5 text-sm leading-relaxed text-white/50 sm:text-base">
              Every ping pulls you off what you were doing. Getting back takes
              a while. Two sliders, then the bill.
            </p>
          </div>
        </section>

        <section className="px-5 pb-10 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-2xl space-y-7 border border-white/10 bg-white/[0.02] px-5 py-6 sm:px-8 sm:py-8">
            <Slider
              label="Notifications a day that pull you off what you're doing"
              value={pings}
              min={MIN_PINGS}
              max={MAX_PINGS}
              onChange={setPings}
              hint={`Count only the ones you stop for: you read it, reply or open the app. It starts at ${DEFAULT_PINGS} as a placeholder, so move it to your own number. For scale, a 2014 study that logged 15 Android phones for a week found ${STUDY_NOTIFICATIONS_PER_DAY} notifications a day arriving in total.`}
            />
            <Slider
              label="Times you pick up your phone a day"
              value={pickups}
              min={MIN_PICKUPS}
              max={MAX_PICKUPS}
              onChange={setPickups}
              hint="Optional. Starts at 205, the average for an American in 2024. Screen Time shows yours under Pickups."
            />
            {!shown ? (
              <Button size="lg" className="w-full" onClick={reveal}>
                Show me the damage
              </Button>
            ) : null}
          </div>
        </section>

        {shown ? (
          <section ref={resultRef} className="scroll-mt-24 px-5 pb-12 sm:px-8 lg:px-12">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: cinemaEase }}
              className="mx-auto max-w-2xl space-y-8"
            >
              <div className="text-center">
                <p className="text-sm text-white/50 sm:text-base">
                  Your phone pulled you off what you were doing about{" "}
                  <span className="text-white">{fmtInt(r.pingsYear)} times</span> this year.
                  Getting back on track after each one cost you up to
                </p>
                <p className="mt-2 font-display text-7xl font-bold tracking-tight text-[#ff3366] sm:text-8xl">
                  {fmtInt(days)} {dayWord(days)}
                </p>
                <p className="mt-2 text-lg text-white sm:text-xl">of focus.</p>
                {r.pings > 0 ? (
                  <p className="mt-4 text-base text-white/80 sm:text-lg">
                    {r.capped ? (
                      <>
                        A ping every {fmtGap(r.pingGap)} you&apos;re awake. Getting back
                        takes 23 minutes. <span className="text-[#ff3366]">You never fully get back.</span>
                      </>
                    ) : (
                      <>
                        A ping every {fmtGap(r.pingGap)} you&apos;re awake. Getting back
                        takes 23 minutes.
                      </>
                    )}
                  </p>
                ) : null}
              </div>

              <div className="border border-white/10 bg-white/[0.02] p-4 sm:p-6">
                <DayGrid pings={pings} />
                <p className="mt-4 text-center text-xs text-white/50">
                  One waking day, a row per hour, a bar per minute. Bright pink
                  is a ping. Faded pink is the 23 minutes it takes to get back
                  on track. Grey is clear focus.
                </p>
              </div>

              <div className="text-center">
                <p className="text-xs tracking-[0.28em] text-white/40 uppercase">You are a</p>
                <p className="mt-2 font-display text-4xl font-bold text-[#ff3366] sm:text-5xl">
                  {r.type.name}
                </p>
                <p className="mt-2 text-sm text-white/60 sm:text-base">{r.type.line}</p>
              </div>

              {r.lotrTimes >= 1 ? (
                <p className="text-center text-base leading-relaxed text-white/80 sm:text-lg">
                  That&apos;s enough time to watch all three Lord of the Rings
                  extended editions{" "}
                  <span className="text-[#ff3366]">
                    {fmtInt(r.lotrTimes)} {r.lotrTimes === 1 ? "time" : "times"}
                  </span>
                  . Frodo had fewer interruptions, and he was carrying the Ring.
                </p>
              ) : null}

              {r.pickups > 0 ? (
                <p className="text-center text-sm text-white/55">
                  You also picked your phone up about {fmtInt(r.pickupsYear)} times
                  this year. That&apos;s once every {fmtGap(r.pickupGap)} you&apos;re
                  awake, no ping needed.
                </p>
              ) : null}

              <ShareRow r={r} />

              <div className="border-t border-white/10 pt-8 text-center">
                <p className="text-base text-white sm:text-lg">
                  HiiiPower won&apos;t give you the days back. It&apos;s a social
                  app with only real people, a feed in time order, and no ads
                  in it.
                </p>
                <div className="mt-6 flex justify-center">
                  <GetAppBlock utmContent="focus-thief" />
                </div>
              </div>
            </motion.div>
          </section>
        ) : null}

        <section className="px-5 pb-16 sm:px-8 lg:px-12">
          <details className="group mx-auto max-w-2xl border border-white/10 bg-white/[0.02] px-6 py-5 sm:px-8">
            <summary className="cursor-pointer list-none text-sm font-semibold text-white">
              How we worked it out{" "}
              <span className="text-white/40 transition group-open:rotate-180">▾</span>
            </summary>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-white/55">
              <p>
                The first slider is your own count of notifications that
                actually pull you off a task. Each one costs up to 23 minutes
                15 seconds, the average time Gloria
                Mark&apos;s research found it takes to get back to an
                interrupted task at work. Interruptions that overlap only count
                once, so the total never goes past your waking hours (16 a
                day, assuming 8 hours of sleep). It&apos;s an upper bound: Mark
                studied office workers, not phones, and some pulls cost less
                than 23 minutes. The {DEFAULT_PINGS} the slider starts on is a
                placeholder, not a statistic. Days are 24-hour days. Nothing you enter
                leaves your browser.
              </p>
              <ul className="space-y-1.5">
                {FOCUS_SOURCES.map((s) => (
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
        </section>
      </main>
    </ExperienceShell>
  );
}
