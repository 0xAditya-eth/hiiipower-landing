"use client";

import React from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ExperienceShell } from "@/components/experience/experience-shell";
import { cinemaEase } from "@/components/experience/motion";
import { GetAppBlock } from "@/components/experience/get-app-block";
import { SITE_URL } from "@/lib/seo";
import { drawLifeCard, GRID_COLUMNS } from "@/lib/life-on-phone-card";
import {
  COUNTRIES,
  COUNTRY_ORDER,
  DEFAULT_PHONE_MINUTES,
  LIFE_SOURCES,
  MAX_AGE,
  MAX_PHONE_MINUTES,
  MIN_AGE,
  MIN_PHONE_MINUTES,
  computeLife,
  fmtInt,
  fmtMinutes,
  fmtYears,
  sharePath,
  yearWord,
  type CountryKey,
  type LifeResult,
} from "@/lib/life-on-phone";

function shareText(r: LifeResult): string {
  return `I'll spend about ${fmtYears(r.phoneYears)} ${yearWord(r.phoneYears)} of my remaining life looking at my phone. That's ${Math.round(r.wakingShare * 100)}% of my waking hours.\n\nWork out yours:`;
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

function LifeGrid({ r }: { r: LifeResult }) {
  const start = r.remainingMonths - r.phoneMonths;
  return (
    <div
      className="grid gap-[3px] sm:gap-1"
      style={{ gridTemplateColumns: `repeat(${GRID_COLUMNS}, minmax(0, 1fr))` }}
      role="img"
      aria-label={`${fmtInt(r.remainingMonths)} months left, ${fmtInt(r.phoneMonths)} of them on your phone`}
    >
      {Array.from({ length: r.remainingMonths }).map((_, i) => (
        <span
          key={i}
          className={`aspect-square rounded-full transition-colors duration-500 ${
            i >= start ? "bg-[#ff3366]" : "bg-white/15"
          }`}
        />
      ))}
    </div>
  );
}

function ShareRow({ r }: { r: LifeResult }) {
  const [note, setNote] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const path = sharePath(r);
  const url = `${SITE_URL}${path}`;
  const flash = (t: string) => {
    setNote(t);
    setTimeout(() => setNote(null), 2500);
  };

  const onStory = async () => {
    setBusy(true);
    try {
      const blob = await drawLifeCard(r);
      const name = "my-life-on-my-phone.png";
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

export function LifeOnPhone({ sharedYears }: { sharedYears?: number }) {
  const [age, setAge] = React.useState(25);
  const [ageText, setAgeText] = React.useState("25");
  const [country, setCountry] = React.useState<CountryKey>("india");
  const [minutes, setMinutes] = React.useState(DEFAULT_PHONE_MINUTES);
  const [shown, setShown] = React.useState(false);
  const resultRef = React.useRef<HTMLDivElement>(null);

  const r = computeLife(age, country, minutes);

  const reveal = () => {
    setShown(true);
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };

  return (
    <ExperienceShell>
      <main>
        <section className="px-5 pt-28 pb-8 sm:px-8 sm:pt-32 lg:px-12">
          <div className="mx-auto max-w-2xl">
            {sharedYears !== undefined ? (
              <p className="mb-5 inline-block border border-[#ff3366]/40 bg-[#ff3366]/10 px-3 py-1.5 text-xs text-white/80">
                A friend will spend {sharedYears} {sharedYears === 1 ? "year" : "years"} on their phone. Your turn.
              </p>
            ) : null}
            <p className="mb-4 text-[10px] font-semibold tracking-[0.28em] text-white/40 uppercase">
              Your life on your phone
            </p>
            <h1 className="font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              How many years of your life{" "}
              <span className="text-white/50">will you spend looking at a phone?</span>
            </h1>
            <p className="mt-5 text-sm leading-relaxed text-white/50 sm:text-base">
              Three answers, ten seconds. Then a grid of every month you have
              left, with the phone part in pink.
            </p>
          </div>
        </section>

        <section className="px-5 pb-10 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-2xl space-y-7 border border-white/10 bg-white/[0.02] px-5 py-6 sm:px-8 sm:py-8">
            <label className="block">
              <span className="text-sm font-semibold text-white">Your age</span>
              <input
                type="number"
                inputMode="numeric"
                min={MIN_AGE}
                max={MAX_AGE}
                value={ageText}
                onChange={(e) => {
                  setAgeText(e.target.value);
                  const n = Number(e.target.value);
                  if (Number.isFinite(n) && n >= MIN_AGE && n <= MAX_AGE) setAge(Math.round(n));
                }}
                onBlur={() => setAgeText(String(age))}
                className="mt-2 block w-28 border border-white/15 bg-black/40 px-3 py-2.5 text-lg text-white outline-none focus:border-[#ff3366]"
              />
            </label>

            <div>
              <span className="text-sm font-semibold text-white">Where you live</span>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {COUNTRY_ORDER.map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setCountry(k)}
                    aria-pressed={country === k}
                    className={`border px-3 py-2.5 text-sm transition-colors ${
                      country === k
                        ? "border-[#ff3366] bg-[#ff3366]/15 text-white"
                        : "border-white/15 text-white/60 hover:text-white"
                    }`}
                  >
                    {COUNTRIES[k].label}
                  </button>
                ))}
              </div>
            </div>

            <label className="block">
              <span className="flex items-baseline justify-between text-sm font-semibold text-white">
                Phone time a day
                <span className="font-display text-2xl text-[#ff3366]">{fmtMinutes(minutes)}</span>
              </span>
              <input
                type="range"
                min={MIN_PHONE_MINUTES}
                max={MAX_PHONE_MINUTES}
                step={1}
                value={minutes}
                onChange={(e) => setMinutes(Number(e.target.value))}
                className="mt-3 w-full accent-[#ff3366]"
              />
              <span className="mt-2 block text-xs leading-relaxed text-white/40">
                Starts at 3h 46m, the worldwide average time online on a
                phone. Your phone&apos;s Screen Time or Digital Wellbeing has
                your real number.
              </span>
            </label>

            {!shown ? (
              <Button size="lg" className="w-full" onClick={reveal}>
                Show me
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
                <p className="text-sm text-white/50">You&apos;ll spend about</p>
                <p className="font-display text-7xl font-bold tracking-tight text-[#ff3366] sm:text-8xl">
                  {fmtYears(r.phoneYears)} {yearWord(r.phoneYears)}
                </p>
                <p className="mt-2 text-lg text-white sm:text-xl">
                  of your remaining life looking at your phone.
                </p>
                <p className="mt-3 text-sm text-white/50">
                  That&apos;s {Math.round(r.wakingShare * 100)}% of your waking
                  hours, if you sleep 8 hours a night.
                </p>
              </div>

              <div className="border border-white/10 bg-white/[0.02] p-4 sm:p-6">
                <LifeGrid r={r} />
                <p className="mt-4 text-center text-xs text-white/50">
                  Every dot is one of your {fmtInt(r.remainingMonths)} months
                  left. The {fmtInt(r.phoneMonths)} pink ones are your phone,
                  added up end to end.
                </p>
              </div>

              {r.spanishTimes >= 1 ? (
                <p className="text-center text-base leading-relaxed text-white/80 sm:text-lg">
                  That&apos;s {fmtInt(r.phoneHours)} hours. The US Foreign
                  Service Institute says a diplomat needs 600 to 750 class
                  hours to work in Spanish. Even at 750, you could learn
                  Spanish{" "}
                  <span className="text-[#ff3366]">
                    {fmtInt(r.spanishTimes)} {r.spanishTimes === 1 ? "time" : "times"}
                  </span>
                  , forget it, and learn it again.
                </p>
              ) : null}

              <ShareRow r={r} />

              <div className="border-t border-white/10 pt-8 text-center">
                <p className="text-base text-white sm:text-lg">
                  HiiiPower can&apos;t give those years back. It&apos;s a
                  social app with only real people, a feed in time order, and no
                  ads in it.
                </p>
                <div className="mt-6 flex justify-center">
                  <GetAppBlock utmContent="life-on-phone" />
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
                Years left is your country&apos;s life expectancy at birth
                minus your age, with a floor of 5 years. That&apos;s a
                simplification: people who have already reached an age tend to
                live a bit longer than the at-birth figure. Your phone years
                are years left times your hours a day divided by 24. The
                waking share divides your hours by 16, assuming 8 hours of
                sleep a night. Nothing you enter leaves your browser.
              </p>
              <ul className="space-y-1.5">
                {LIFE_SOURCES.map((s) => (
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
