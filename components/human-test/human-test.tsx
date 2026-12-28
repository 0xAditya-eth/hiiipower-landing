"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ExperienceShell } from "@/components/experience/experience-shell";
import { cinemaEase } from "@/components/experience/motion";
import { GetAppBlock } from "@/components/experience/get-app-block";
import { SITE_URL } from "@/lib/seo";
import { drawHumanCard } from "@/lib/human-test-card";
import {
  HUMAN_SOURCES,
  ROUNDS,
  computeHuman,
  sharePath,
  shareText,
  type HumanResult,
  type Round,
  type RoundAnswer,
} from "@/lib/human-test";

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

function CaptchaBox({
  checked,
  failed,
  onClick,
  label = "I'm not a robot",
}: {
  checked?: boolean;
  failed?: boolean;
  onClick?: () => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full max-w-sm items-center gap-4 rounded-md border border-black/10 bg-[#f2f1ec] px-5 py-4 text-left shadow-[0_0_40px_rgba(255,51,102,0.15)] transition-transform active:scale-[0.98]"
    >
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] border-2 bg-white ${
          checked ? "border-[#1aa260]" : failed ? "border-[#ff3366]" : "border-[#c9c8c2]"
        }`}
      >
        {checked ? (
          <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden>
            <path d="M4 12.5l5 5L20 6" fill="none" stroke="#1aa260" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : failed ? (
          <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
            <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="#ff3366" strokeWidth="3.5" strokeLinecap="round" />
          </svg>
        ) : null}
      </span>
      <span className="text-lg font-medium text-[#1b1b1b]">{label}</span>
      <span className="ml-auto text-right text-[9px] leading-tight text-black/40">
        HiiiPower
        <br />
        humans only
      </span>
    </button>
  );
}

function RoundView({ round, onAnswer }: { round: Round; onAnswer: (v: RoundAnswer["value"]) => void }) {
  const [picked, setPicked] = React.useState<number[]>([]);
  const [slider, setSlider] = React.useState(50);
  const [text, setText] = React.useState("");

  const title = (
    <div className="mb-5">
      <h2 className="font-display text-2xl font-semibold leading-snug text-white sm:text-3xl">{round.prompt}</h2>
      {"hint" in round && round.hint ? <p className="mt-2 text-sm text-white/45">{round.hint}</p> : null}
    </div>
  );

  if (round.kind === "tiles") {
    return (
      <div>
        {title}
        <div className="grid grid-cols-3 gap-1.5 bg-white/5 p-1.5">
          {round.tiles.map((t, i) => {
            const on = picked.includes(i);
            return (
              <button
                key={t}
                type="button"
                aria-pressed={on}
                onClick={() => setPicked((p) => (on ? p.filter((x) => x !== i) : [...p, i]))}
                className={`relative flex min-h-[96px] items-center justify-center p-2 pt-6 text-center text-[12px] leading-snug font-medium transition-all sm:text-sm ${
                  on ? "scale-[0.9] bg-[#ff3366]/25 text-white" : "bg-[#181818] text-white/80 hover:bg-[#222]"
                }`}
              >
                {on ? (
                  <span className="absolute top-1.5 left-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#ff3366] text-[11px] text-black">
                    ✓
                  </span>
                ) : null}
                {t}
              </button>
            );
          })}
        </div>
        <div className="mt-4 flex justify-end">
          <Button size="md" onClick={() => onAnswer(picked)}>
            {picked.length ? "Verify" : "Skip"}
          </Button>
        </div>
      </div>
    );
  }

  if (round.kind === "choice") {
    return (
      <div>
        {title}
        <div className="space-y-2">
          {round.options.map((o, i) => (
            <button
              key={o}
              type="button"
              onClick={() => onAnswer(i)}
              className="block w-full border border-white/15 bg-white/[0.02] px-4 py-3.5 text-left text-base text-white/85 transition-colors hover:border-[#ff3366] hover:text-white"
            >
              {o}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (round.kind === "slider") {
    return (
      <div>
        {title}
        <input
          type="range"
          min={0}
          max={100}
          value={slider}
          onChange={(e) => setSlider(Number(e.target.value))}
          className="w-full accent-[#ff3366]"
          aria-label={round.prompt}
        />
        <div className="mt-2 flex justify-between text-xs text-white/50">
          <span>{round.left}</span>
          <span>{round.right}</span>
        </div>
        <div className="mt-5 flex justify-end">
          <Button size="md" onClick={() => onAnswer(slider)}>
            Verify
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onAnswer(text);
      }}
    >
      {title}
      <input
        type="text"
        value={text}
        maxLength={60}
        autoComplete="off"
        onChange={(e) => setText(e.target.value)}
        placeholder={round.placeholder}
        className="block w-full border border-white/15 bg-black/40 px-4 py-3 text-lg text-white outline-none placeholder:text-white/25 focus:border-[#ff3366]"
      />
      <div className="mt-4 flex justify-end">
        <Button size="md" type="submit">
          Verify
        </Button>
      </div>
    </form>
  );
}

function ShareRow({ r }: { r: HumanResult }) {
  const [note, setNote] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const url = `${SITE_URL}${sharePath(r.pct)}`;
  const text = shareText(r);
  const flash = (t: string) => {
    setNote(t);
    setTimeout(() => setNote(null), 2500);
  };
  const open = (href: string) => window.open(href, "_blank", "noopener");

  const onStory = async () => {
    setBusy(true);
    try {
      const blob = await drawHumanCard(r);
      const name = "im-human.png";
      const file = new File([blob], name, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], text: `${text} ${url}` });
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
            open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`)
          }
        >
          Post on X
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => open(`https://www.threads.net/intent/post?text=${encodeURIComponent(`${text} ${url}`)}`)}
        >
          Threads
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(url);
              flash("Link copied. Send it to the friend you suspect.");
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

type Phase = "intro" | "doubt" | "rounds" | "checking" | "result";

export function HumanTest({ sharedPct }: { sharedPct?: number }) {
  const [phase, setPhase] = React.useState<Phase>("intro");
  const [step, setStep] = React.useState(0);
  const [answers, setAnswers] = React.useState<RoundAnswer[]>([]);
  const startedAt = React.useRef(0);
  const [result, setResult] = React.useState<HumanResult | null>(null);

  React.useEffect(() => {
    startedAt.current = performance.now();
  }, [step, phase]);

  const begin = () => {
    setPhase("doubt");
    setTimeout(() => setPhase("rounds"), 1600);
  };

  const answer = (value: RoundAnswer["value"]) => {
    const next = [...answers, { value, ms: performance.now() - startedAt.current }];
    setAnswers(next);
    if (step + 1 < ROUNDS.length) {
      setStep(step + 1);
      return;
    }
    setPhase("checking");
    setTimeout(() => {
      setResult(computeHuman(next));
      setPhase("result");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 1800);
  };

  const restart = () => {
    setAnswers([]);
    setStep(0);
    setResult(null);
    setPhase("intro");
  };

  return (
    <ExperienceShell>
      <main className="min-h-[100svh]">
        <section className="px-5 pt-28 pb-10 sm:px-8 sm:pt-32 lg:px-12">
          <div className="mx-auto max-w-xl">
            <AnimatePresence mode="wait">
              {phase === "intro" || phase === "doubt" ? (
                <motion.div
                  key="intro"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.5, ease: cinemaEase }}
                >
                  {sharedPct !== undefined ? (
                    <p className="mb-5 inline-block border border-[#ff3366]/40 bg-[#ff3366]/10 px-3 py-1.5 text-xs text-white/80">
                      A friend scored {sharedPct}% human. They think you can&apos;t beat it.
                    </p>
                  ) : null}
                  <p className="mb-4 text-[10px] font-semibold tracking-[0.28em] text-white/40 uppercase">
                    The reverse CAPTCHA
                  </p>
                  <h1 className="font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                    For years, websites made you prove you&apos;re not a robot.{" "}
                    <span className="text-white/50">Now prove you&apos;re a person.</span>
                  </h1>
                  <p className="mt-5 text-sm leading-relaxed text-white/50 sm:text-base">
                    Ten challenges. No traffic lights, no crosswalks. Just
                    things only a human would get right. About a minute.
                  </p>
                  <div className="mt-8">
                    <CaptchaBox
                      onClick={phase === "intro" ? begin : undefined}
                      failed={phase === "doubt"}
                      label={phase === "doubt" ? "Hmm. Prove it." : "I'm not a robot"}
                    />
                  </div>
                </motion.div>
              ) : null}

              {phase === "rounds" ? (
                <motion.div
                  key={`round-${step}`}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.35, ease: cinemaEase }}
                >
                  <div className="mb-6 flex items-center gap-3">
                    <span className="text-[10px] font-semibold tracking-[0.28em] text-white/40 uppercase">
                      Challenge {step + 1} of {ROUNDS.length}
                    </span>
                    <span className="h-px flex-1 bg-white/10">
                      <span
                        className="block h-px bg-[#ff3366] transition-all duration-500"
                        style={{ width: `${(step / ROUNDS.length) * 100}%` }}
                      />
                    </span>
                  </div>
                  <RoundView round={ROUNDS[step]} onAnswer={answer} />
                </motion.div>
              ) : null}

              {phase === "checking" ? (
                <motion.div
                  key="checking"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center py-16 text-center"
                >
                  <span className="h-10 w-10 animate-spin rounded-full border-2 border-white/15 border-t-[#ff3366]" />
                  <p className="mt-6 text-white/70">Checking for a pulse...</p>
                </motion.div>
              ) : null}

              {phase === "result" && result ? (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, ease: cinemaEase }}
                  className="space-y-8"
                >
                  <CaptchaBox checked={result.pct >= 70} failed={result.pct < 70} label="I'm not a robot" />
                  <div className="text-center">
                    <p className="font-display text-8xl font-bold tracking-tight text-[#ff3366] sm:text-9xl">
                      {result.pct}%
                    </p>
                    <p className="font-display -mt-2 text-4xl font-bold tracking-tight text-white sm:text-5xl">HUMAN</p>
                    <p className="mt-5 inline-block -rotate-2 bg-[#ff3366] px-4 py-2 font-display text-xl font-bold text-black sm:text-2xl">
                      {result.label.name}
                    </p>
                    <p className="mt-4 text-base text-white/75 sm:text-lg">{result.label.line}</p>
                    {sharedPct !== undefined ? (
                      <p className="mt-4 text-sm font-semibold text-white">
                        {result.pct > sharedPct
                          ? `You beat your friend by ${result.pct - sharedPct} points. Send it back.`
                          : result.pct === sharedPct
                            ? "Exactly as human as your friend. Suspicious."
                            : `Your friend is ${sharedPct - result.pct} points more human than you. Rematch?`}
                      </p>
                    ) : null}
                  </div>

                  {result.tells.length ? (
                    <div className="border border-white/10 bg-white/[0.02] px-5 py-4">
                      <p className="text-[10px] font-semibold tracking-[0.28em] text-white/40 uppercase">What gave you away</p>
                      <ul className="mt-3 space-y-2 text-sm text-white/70">
                        {result.tells.map((t) => (
                          <li key={t}>{t}</li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <p className="text-center text-sm text-white/50">
                      Why not 100%? Nobody is. We checked.
                    </p>
                  )}

                  <ShareRow r={result} />

                  <button type="button" onClick={restart} className="mx-auto block text-sm text-white/50 underline underline-offset-4 hover:text-white">
                    Take it again
                  </button>

                  <div className="border-t border-white/10 pt-8 text-center">
                    <p className="text-sm text-white/50">
                      In 2024, bots made up 51% of all web traffic, more than people for the first time.
                    </p>
                    <p className="mt-3 text-base text-white sm:text-lg">
                      HiiiPower is a social app where every account is a verified human. No bots in your replies, no AI posts in your feed.
                    </p>
                    <div className="mt-6 flex justify-center">
                      <GetAppBlock utmContent="human-test" />
                    </div>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </section>

        <section className="px-5 pb-16 sm:px-8 lg:px-12">
          <details className="group mx-auto max-w-xl border border-white/10 bg-white/[0.02] px-6 py-5 sm:px-8">
            <summary className="cursor-pointer list-none text-sm font-semibold text-white">
              How the score works{" "}
              <span className="text-white/40 transition group-open:rotate-180">▾</span>
            </summary>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-white/55">
              <p>
                It&apos;s a game, not a real bot check. Everyone starts at 99%,
                because nobody is perfectly human. Answers that are too calm,
                too tidy or too fast cost points. What you type stays in your
                browser and is never sent anywhere.
              </p>
              <ul className="space-y-1.5">
                {HUMAN_SOURCES.map((s) => (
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
