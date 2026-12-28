"use client";

import React from "react";
import { motion } from "framer-motion";
import { ExperienceShell } from "@/components/experience/experience-shell";
import { HeroCascade, cinemaEase } from "@/components/experience/motion";
import { Button } from "@/components/ui/button";
import { ResultsWaitlistActions } from "@/components/experience/results-waitlist-actions";
import { SITE_URL } from "@/lib/seo";
import {
  DUNBAR,
  LAYERS,
  PLATFORMS,
  REAL_FRIENDS_SOURCES,
  computeRealFriends,
  dotPlan,
  fmtNum,
  sharePath,
  shareText,
  type Platform,
  type RealFriendsResult,
} from "@/lib/real-friends";
import { drawRealFriendsCard } from "@/lib/real-friends-card";

const HANDLE_RE = /^[A-Za-z0-9._]{1,30}$/;

function cleanHandle(raw: string): string {
  const h = raw.trim().replace(/^@+/, "");
  return HANDLE_RE.test(h) ? h : "";
}

/* ---------- visuals ---------- */

const R_MIN = 24;
const R_MAX = 164;
const LOG_LO = Math.log10(LAYERS[0].size);
const LOG_HI = Math.log10(LAYERS[LAYERS.length - 1].size);

function ringRadius(n: number): number {
  const v = Math.log10(Math.max(n, 1));
  return R_MIN + ((v - LOG_LO) / (LOG_HI - LOG_LO)) * (R_MAX - R_MIN);
}

/** Dunbar's circles with the visitor's following count drawn on top. */
function Rings({ following }: { following: number }) {
  const offChart = following > LAYERS[LAYERS.length - 1].size;
  const youR = offChart ? 176 : Math.max(8, ringRadius(following));
  const r150 = ringRadius(DUNBAR);
  return (
    <figure className="mx-auto w-full max-w-[420px]">
      <svg viewBox="0 0 380 380" className="h-auto w-full" role="img" aria-label={`Dunbar's circles of friendship with your ${fmtNum(following)} follows marked`}>
        <circle cx={190} cy={190} r={youR} fill="rgba(255,51,102,0.12)" />
        <circle cx={190} cy={190} r={r150} fill="rgba(242,241,236,0.07)" />
        {LAYERS.map((l) => {
          const r = ringRadius(l.size);
          const isDunbar = l.size === DUNBAR;
          return (
            <g key={l.size}>
              <circle
                cx={190}
                cy={190}
                r={r}
                fill="none"
                stroke={isDunbar ? "#f2f1ec" : "rgba(242,241,236,0.22)"}
                strokeWidth={isDunbar ? 1.6 : 1}
              />
              <text
                x={190}
                y={190 - r + 10}
                textAnchor="middle"
                fontSize={l.size >= 500 ? 9 : 8}
                fill={isDunbar ? "#f2f1ec" : "rgba(242,241,236,0.5)"}
                fontWeight={isDunbar ? 700 : 500}
              >
                {fmtNum(l.size)}
              </text>
            </g>
          );
        })}
        <motion.circle
          cx={190}
          cy={190}
          fill="none"
          stroke="#ff3366"
          strokeWidth={2.2}
          strokeDasharray="5 4"
          initial={{ r: r150, opacity: 0 }}
          animate={{ r: youR, opacity: 1 }}
          transition={{ duration: 1.4, ease: cinemaEase, delay: 0.3 }}
        />
        <text x={190} y={Math.min(376, 190 + youR + 14)} textAnchor="middle" fontSize={11} fontWeight={700} fill="#ff3366">
          You: {fmtNum(following)}
          {offChart ? " (off the chart)" : ""}
        </text>
      </svg>
      <figcaption className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-left text-xs text-white/55 sm:grid-cols-3">
        {LAYERS.map((l) => (
          <span key={l.size}>
            <span className={l.size === DUNBAR ? "font-semibold text-white" : "font-semibold text-white/75"}>
              {fmtNum(l.size)}
            </span>{" "}
            {l.name.toLowerCase()}: {l.note}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}

/** One dot per account (up to 1,000): 150 lit, the rest dim pink. */
function DotField({ following }: { following: number }) {
  const plan = dotPlan(following, 1000);
  const dots = React.useMemo(() => Array.from({ length: plan.total }, (_, i) => i), [plan.total]);
  return (
    <div>
      <style>{`@keyframes rf-dot{from{opacity:0;transform:scale(.4)}to{opacity:1;transform:scale(1)}}`}</style>
      <div className="flex flex-wrap justify-center gap-[3px]" aria-hidden>
        {dots.map((i) => (
          <span
            key={i}
            style={{ animation: `rf-dot 0.25s ease-out ${Math.min(1.6, i * 0.0016).toFixed(3)}s both` }}
            className={`block h-[6px] w-[6px] rounded-full ${
              i < plan.bright ? "bg-[#f2f1ec]" : "bg-accent/40"
            }`}
          />
        ))}
      </div>
      <p className="mt-3 text-center text-xs text-white/45">
        {plan.perDot === 1
          ? "1 dot = 1 account you follow."
          : `1 dot = about ${fmtNum(Math.round(plan.perDot))} accounts you follow.`}{" "}
        White: the {DUNBAR} your brain can keep up with. Pink: everyone else.
      </p>
    </div>
  );
}

/* ---------- sharing ---------- */

function shareUrl(path: string) {
  return `${SITE_URL}${path}`;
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

function ShareBlock({
  result,
  handle,
  platform,
}: {
  result: RealFriendsResult;
  handle: string;
  platform: Platform | null;
}) {
  const [note, setNote] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const path = sharePath(result);
  const text = shareText(result);

  const flash = (t: string) => {
    setNote(t);
    setTimeout(() => setNote(null), 2600);
  };

  const onStory = async () => {
    setBusy(true);
    try {
      const blob = await drawRealFriendsCard(result, handle, platform);
      const name = `real-friends-${result.strangerPct}.png`;
      const file = new File([blob], name, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], text: `${text} ${shareUrl(path)}` });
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
            window.open(
              `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl(path))}`,
              "_blank",
              "noopener"
            )
          }
        >
          Post on X
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() =>
            window.open(
              `https://www.threads.net/intent/post?text=${encodeURIComponent(`${text} ${shareUrl(path)}`)}`,
              "_blank",
              "noopener"
            )
          }
        >
          Threads
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(shareUrl(path));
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

/* ---------- page ---------- */

function Sources() {
  return (
    <details className="group border border-white/10 bg-white/[0.02] px-6 py-5 sm:px-8">
      <summary className="cursor-pointer list-none text-sm font-semibold text-white">
        Where the numbers come from{" "}
        <span className="text-white/40 transition group-open:rotate-180">▾</span>
      </summary>
      <div className="mt-4 space-y-3 text-sm leading-relaxed text-white/55">
        <p>
          Anthropologist Robin Dunbar found that the size of the human brain
          predicts a group of about 150: the number of people you can keep a
          real, two-way relationship with. Later work found these
          relationships come in layers of roughly 5, 15, 50 and 150, then about
          500 acquaintances and about 1,500 people you can put a name to.
        </p>
        <p>
          Social media didn&apos;t raise the limit. In Dunbar&apos;s 2016
          survey of more than 3,300 people, the average Facebook user had 155
          to 183 friends, and only about 4 of them were people they could turn
          to in a crisis.
        </p>
        <p>
          &quot;Strangers&quot; here means everyone past the first 150. It&apos;s
          a fun way to read your number, not a judgement on any one account.
          We can&apos;t see your account and nothing you type is stored.
        </p>
        <ul className="space-y-1.5">
          {REAL_FRIENDS_SOURCES.map((s) => (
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

export function RealFriendsTool({ sharedPct }: { sharedPct?: number }) {
  const [following, setFollowing] = React.useState("");
  const [handle, setHandle] = React.useState("");
  const [platform, setPlatform] = React.useState<Platform | null>(null);
  const [result, setResult] = React.useState<RealFriendsResult | null>(null);
  const [cardHandle, setCardHandle] = React.useState("");
  const resultRef = React.useRef<HTMLDivElement>(null);

  const n = Number(following.replace(/[^\d]/g, ""));
  const valid = following.trim() !== "" && Number.isFinite(n) && n > 0;

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    setResult(computeRealFriends(n));
    setCardHandle(cleanHandle(handle));
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  };

  return (
    <ExperienceShell>
      <main>
        <section className="px-5 pt-28 pb-8 sm:px-8 sm:pt-32 sm:pb-10 lg:px-12">
          <div className="mx-auto max-w-3xl text-center sm:text-left">
            <HeroCascade titleIndex={1}>
              <p className="mb-4 text-[10px] font-semibold tracking-[0.28em] text-white/40 uppercase">
                {sharedPct !== undefined
                  ? `A friend's feed is ${sharedPct}% strangers`
                  : "Dunbar's number check"}
              </p>
              <h1 className="font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                How many of the people you follow{" "}
                <span className="text-white/50">do you actually know?</span>
              </h1>
              <p className="mt-5 max-w-2xl text-sm leading-relaxed text-white/50 sm:text-base">
                Your brain can keep up with about 150 people. Type how many
                accounts you follow and see how much of your feed is past that
                line.
              </p>
            </HeroCascade>
          </div>
        </section>

        <section className="px-5 pb-10 sm:px-8 lg:px-12">
          <form
            onSubmit={onSubmit}
            className="mx-auto max-w-3xl space-y-5 border border-white/10 bg-white/[0.03] px-6 py-8 sm:px-10"
          >
            <label className="block">
              <span className="text-sm font-semibold text-white">How many accounts do you follow?</span>
              <input
                inputMode="numeric"
                autoComplete="off"
                placeholder="e.g. 1,240"
                value={following}
                onChange={(e) => setFollowing(e.target.value.replace(/[^\d,]/g, "").slice(0, 8))}
                className="mt-2 w-full border-b border-white/20 bg-transparent py-2 font-display text-4xl font-semibold tracking-tight text-white placeholder:text-white/20 focus:border-accent focus:outline-none"
              />
              <span className="mt-2 block text-xs text-white/40">
                It&apos;s the &quot;Following&quot; number on your profile.
              </span>
            </label>
            <div>
              <span className="text-sm text-white/60">On (optional)</span>
              <div className="mt-2 flex flex-wrap gap-2">
                {PLATFORMS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    aria-pressed={platform === p}
                    onClick={() => setPlatform(platform === p ? null : p)}
                    className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
                      platform === p
                        ? "border-accent bg-accent/15 text-accent"
                        : "border-white/15 text-white/70 hover:border-white/35 hover:text-white"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <label className="block">
              <span className="text-sm text-white/60">Your @ for the card (optional)</span>
              <input
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="@you"
                value={handle}
                maxLength={31}
                onChange={(e) => setHandle(e.target.value)}
                className="mt-2 w-full border-b border-white/20 bg-transparent py-2 text-lg text-white placeholder:text-white/25 focus:border-accent focus:outline-none"
              />
            </label>
            <Button type="submit" size="lg" disabled={!valid} className="w-full">
              Count my strangers
            </Button>
          </form>
        </section>

        {result && (
          <section ref={resultRef} className="scroll-mt-20 px-5 pb-10 sm:px-8 lg:px-12">
            <div className="mx-auto max-w-3xl space-y-6">
              <motion.div
                key={`${result.following}-${cardHandle}`}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: cinemaEase }}
                className="border border-white/10 bg-white/[0.03] px-6 py-10 sm:px-10"
              >
                <p className="text-center text-[10px] font-semibold tracking-[0.28em] text-white/40 uppercase">
                  {cardHandle ? `@${cardHandle}` : "Your feed"}
                  {platform ? ` · ${platform}` : ""}
                </p>
                <p className="mt-6 text-center text-white/60">
                  Your brain can keep up with {DUNBAR} people. You follow {fmtNum(result.following)}.
                </p>
                <p className="font-display mt-2 text-center text-7xl font-semibold tracking-tight text-accent sm:text-8xl">
                  {result.strangerPct}%
                </p>
                <p className="mb-8 text-center font-display text-xl font-semibold text-white sm:text-2xl">
                  {result.strangerPct === 0
                    ? "of your feed is strangers. It all fits in your head."
                    : "of your feed is people your brain can't hold."}
                </p>

                <DotField following={result.following} />

                <div className="mt-10 text-center">
                  <p className="text-[10px] font-semibold tracking-[0.28em] text-accent uppercase">You are a</p>
                  <p className="mt-2 font-display text-4xl font-semibold tracking-tight text-white">
                    {result.type.name}
                  </p>
                  <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-white/60 sm:text-base">
                    {result.type.line}
                  </p>
                  {result.strangers > 0 && (
                    <p className="mx-auto mt-3 max-w-md text-xs text-white/40">
                      That&apos;s {fmtNum(result.strangers)} accounts past the {DUNBAR} line.
                    </p>
                  )}
                </div>

                <div className="mx-auto mt-8 max-w-sm">
                  <ShareBlock result={result} handle={cardHandle} platform={platform} />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.6, ease: cinemaEase }}
                className="border border-white/10 bg-white/[0.03] px-6 py-10 sm:px-10"
              >
                <p className="mb-2 text-center text-[10px] font-semibold tracking-[0.28em] text-white/40 uppercase">
                  Where you sit in Dunbar&apos;s circles
                </p>
                <Rings following={result.following} />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.6, ease: cinemaEase }}
                className="border border-white/10 bg-white/[0.03] px-6 py-10 sm:px-10"
              >
                <div className="mx-auto max-w-2xl text-center">
                  <p className="mb-3 text-[10px] font-semibold tracking-[0.28em] text-accent uppercase">
                    A feed for your 150
                  </p>
                  <h3 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                    Keep the strangers. Just give your real friends their own place.
                  </h3>
                  <p className="mt-4 text-sm leading-relaxed text-white/50 sm:text-base">
                    HiiiPower is a social app for the people you actually know.
                    Every account is a verified human, every photo is shot live,
                    and the feed is in order. No ads, no bots. Live on iPhone
                    and Android.
                  </p>
                  <ResultsWaitlistActions utmContent="real-friends" />
                </div>
              </motion.div>
            </div>
          </section>
        )}

        <section className="px-5 pb-16 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-3xl">
            <Sources />
          </div>
        </section>
      </main>
    </ExperienceShell>
  );
}
