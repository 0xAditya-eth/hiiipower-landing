"use client";

import React from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ExperienceShell } from "@/components/experience/experience-shell";
import { cinemaEase } from "@/components/experience/motion";
import { GetAppBlock } from "@/components/experience/get-app-block";
import { SITE_URL } from "@/lib/seo";
import {
  CAPTION_MAX,
  MOMENT_PATH,
  dayKey,
  drawMomentCard,
  fmtTaken,
  type MomentPhoto,
} from "@/lib/real-moment-card";

const PAGE_URL = `${SITE_URL}${MOMENT_PATH}`;
const DAY_KEY = "hp-real-moment-day";

type Phase = "intro" | "camera" | "countdown" | "shot" | "done-today" | "no-camera";
type Facing = "environment" | "user";
type Shot = { photo: MomentPhoto; takenAt: Date };

function shareText(takenAt: Date): string {
  return `One shot, no retakes, no filters. This is my real moment from ${fmtTaken(takenAt)}.\n\nYour turn:`;
}

function download(blob: Blob, name: string) {
  const href = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = href;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}

function CopyLink({ onDone }: { onDone: (t: string) => void }) {
  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(PAGE_URL);
          onDone("Link copied.");
        } catch {
          onDone("Couldn't copy.");
        }
      }}
    >
      Copy link
    </Button>
  );
}

function ShareRow({ shot, caption }: { shot: Shot; caption: string }) {
  const [note, setNote] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const flash = (t: string) => {
    setNote(t);
    setTimeout(() => setNote(null), 2500);
  };
  const text = shareText(shot.takenAt);

  const onStory = async () => {
    setBusy(true);
    try {
      const blob = await drawMomentCard(document.createElement("canvas"), { ...shot, caption });
      const name = "my-real-moment.png";
      const file = new File([blob], name, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], text: `${text} ${PAGE_URL}` });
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
              `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(PAGE_URL)}`
            )
          }
        >
          Post on X
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() =>
            open(`https://www.threads.net/intent/post?text=${encodeURIComponent(`${text} ${PAGE_URL}`)}`)
          }
        >
          Threads
        </Button>
        <CopyLink onDone={flash} />
      </div>
      <p className="text-center text-xs leading-relaxed text-white/40">
        X and Threads only take text from a link, so the photo stays behind.
        Save the card with Share to story, then attach it to your post.
      </p>
      <p className="min-h-4 text-center text-xs text-white/50" aria-live="polite">
        {note ?? ""}
      </p>
    </div>
  );
}

function CardPreview({ shot, caption }: { shot: Shot; caption: string }) {
  const ref = React.useRef<HTMLCanvasElement>(null);
  React.useEffect(() => {
    if (!ref.current) return;
    drawMomentCard(ref.current, { ...shot, caption }).catch(() => {});
  }, [shot, caption]);
  return (
    <canvas
      ref={ref}
      className="mx-auto block aspect-[9/16] w-full max-w-[320px] border border-white/10"
      aria-label="Your one-shot story card"
    />
  );
}

export function RealMoment() {
  const [phase, setPhase] = React.useState<Phase>("intro");
  const [facing, setFacing] = React.useState<Facing>("environment");
  const [count, setCount] = React.useState(3);
  const [shot, setShot] = React.useState<Shot | null>(null);
  const [caption, setCaption] = React.useState("");
  const [camError, setCamError] = React.useState<string | null>(null);
  const [linkNote, setLinkNote] = React.useState<string | null>(null);
  const [streamId, setStreamId] = React.useState(0);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const streamRef = React.useRef<MediaStream | null>(null);
  const resultRef = React.useRef<HTMLDivElement>(null);

  const stopStream = React.useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  React.useEffect(() => {
    try {
      if (localStorage.getItem(DAY_KEY) === dayKey()) setPhase("done-today");
    } catch {}
    return () => stopStream();
  }, [stopStream]);

  const startCamera = React.useCallback(
    async (want: Facing) => {
      stopStream();
      setCamError(null);
      if (!navigator.mediaDevices?.getUserMedia) {
        setPhase("no-camera");
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: want }, width: { ideal: 1920 }, height: { ideal: 1440 } },
        });
        streamRef.current = stream;
        setStreamId((n) => n + 1);
        setPhase("camera");
      } catch (err) {
        const name = (err as Error)?.name;
        if (name === "NotFoundError" || name === "OverconstrainedError") {
          setPhase("no-camera");
        } else {
          setCamError(
            "Your browser blocked the camera. Allow camera access for this site in your browser settings, then reload."
          );
          setPhase("intro");
        }
      }
    },
    [stopStream]
  );

  React.useEffect(() => {
    const v = videoRef.current;
    const stream = streamRef.current;
    if (phase !== "camera" || !v || !stream || v.srcObject === stream) return;
    v.srcObject = stream;
    v.play().catch(() => {});
  }, [phase, streamId]);

  const flip = () => {
    const next: Facing = facing === "environment" ? "user" : "environment";
    setFacing(next);
    startCamera(next);
  };

  const snap = React.useCallback(() => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return false;
    const c = document.createElement("canvas");
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    const ctx = c.getContext("2d");
    if (!ctx) return false;
    if (facing === "user") {
      ctx.translate(c.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(v, 0, 0, c.width, c.height);
    stopStream();
    setShot({ photo: c, takenAt: new Date() });
    setPhase("shot");
    try {
      localStorage.setItem(DAY_KEY, dayKey());
    } catch {}
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    return true;
  }, [facing, stopStream]);

  const go = () => {
    setPhase("countdown");
    setCount(3);
  };

  React.useEffect(() => {
    if (phase !== "countdown") return;
    if (count === 0) {
      // Camera not streaming frames yet: try again shortly instead of hanging.
      if (snap()) return;
      const retry = setInterval(() => {
        if (snap()) clearInterval(retry);
      }, 150);
      return () => clearInterval(retry);
    }
    const t = setTimeout(() => setCount((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, count, snap]);

  const cheat = () => {
    try {
      localStorage.removeItem(DAY_KEY);
    } catch {}
    setShot(null);
    setCaption("");
    startCamera(facing);
  };

  const live = phase === "camera" || phase === "countdown";

  return (
    <ExperienceShell>
      <main>
        <section className="px-5 pt-28 pb-8 sm:px-8 sm:pt-32 lg:px-12">
          <div className="mx-auto max-w-2xl">
            <p className="mb-4 text-[10px] font-semibold tracking-[0.28em] text-white/40 uppercase">
              One shot. No retakes.
            </p>
            <h1 className="font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              Your camera roll is full of retakes.{" "}
              <span className="text-white/50">This page gives you one.</span>
            </h1>
            <p className="mt-5 text-sm leading-relaxed text-white/50 sm:text-base">
              Tap start, count down from three, and the camera fires once. No
              second try, no filters, no picking the good one. Whatever is in
              front of you right now is your photo.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-white/50 sm:text-base">
              Your photo never leaves your phone. It&apos;s turned into a card
              right here in your browser and nothing is uploaded.
            </p>
          </div>
        </section>

        <section className="px-5 pb-10 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-2xl">
            {phase === "intro" ? (
              <div className="space-y-4 border border-white/10 bg-white/[0.02] px-5 py-6 sm:px-8 sm:py-8">
                <Button size="lg" className="w-full" onClick={() => startCamera(facing)}>
                  Start
                </Button>
                {camError ? (
                  <p className="text-center text-sm leading-relaxed text-[#ff3366]">{camError}</p>
                ) : (
                  <p className="text-center text-xs text-white/40">
                    Opens your back camera. You can flip to selfie before the countdown.
                  </p>
                )}
              </div>
            ) : null}

            {phase === "no-camera" ? (
              <div className="space-y-4 border border-white/10 bg-white/[0.02] px-5 py-6 text-center sm:px-8 sm:py-8">
                <p className="text-base text-white">
                  No camera here. This one only works live, so there&apos;s no
                  upload button either.
                </p>
                <p className="text-sm text-white/50">Open it on your phone:</p>
                <p className="font-display text-xl text-[#ff3366]">hiiipower.app/real-moment</p>
                <div className="flex justify-center">
                  <CopyLink
                    onDone={(t) => {
                      setLinkNote(t);
                      setTimeout(() => setLinkNote(null), 2500);
                    }}
                  />
                </div>
                <p className="min-h-4 text-xs text-white/50" aria-live="polite">
                  {linkNote ?? ""}
                </p>
              </div>
            ) : null}

            {live ? (
              <div className="space-y-4">
                <div className="relative mx-auto aspect-[3/4] w-full max-w-md overflow-hidden border border-white/10 bg-black">
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    autoPlay
                    className="h-full w-full object-cover"
                    style={facing === "user" ? { transform: "scaleX(-1)" } : undefined}
                  />
                  {phase === "countdown" ? (
                    <motion.div
                      key={count}
                      initial={{ scale: 1.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.4, ease: cinemaEase }}
                      className="absolute inset-0 flex items-center justify-center font-display text-[9rem] font-bold text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.7)]"
                    >
                      {count > 0 ? count : ""}
                    </motion.div>
                  ) : null}
                </div>
                {phase === "camera" ? (
                  <div className="mx-auto grid max-w-md grid-cols-3 gap-2">
                    <Button variant="secondary" size="md" onClick={flip}>
                      Flip
                    </Button>
                    <Button size="md" className="col-span-2" onClick={go}>
                      3, 2, 1, shoot
                    </Button>
                  </div>
                ) : (
                  <p className="text-center text-sm text-white/60">Hold still. No second chances.</p>
                )}
              </div>
            ) : null}

            {phase === "done-today" ? (
              <div className="space-y-4 border border-white/10 bg-white/[0.02] px-5 py-6 text-center sm:px-8 sm:py-8">
                <p className="font-display text-2xl text-white">You already took today&apos;s shot.</p>
                <p className="text-sm text-white/50">That was the one. Try again tomorrow.</p>
                <button
                  type="button"
                  onClick={cheat}
                  className="text-xs text-white/40 underline decoration-white/20 underline-offset-2 hover:text-white/70"
                >
                  I&apos;m a cheater, let me retake
                </button>
              </div>
            ) : null}
          </div>
        </section>

        {phase === "shot" && shot ? (
          <section ref={resultRef} className="scroll-mt-24 px-5 pb-12 sm:px-8 lg:px-12">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: cinemaEase }}
              className="mx-auto max-w-2xl space-y-6"
            >
              <p className="text-center font-display text-3xl text-white sm:text-4xl">
                That&apos;s the one. <span className="text-[#ff3366]">No retakes.</span>
              </p>
              <CardPreview shot={shot} caption={caption} />
              <label className="mx-auto block max-w-md">
                <span className="text-sm font-semibold text-white">Add a caption (optional)</span>
                <input
                  type="text"
                  maxLength={CAPTION_MAX}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="What's actually going on"
                  className="mt-2 block w-full border border-white/15 bg-black/40 px-3 py-2.5 text-base text-white outline-none focus:border-[#ff3366]"
                />
              </label>
              <div className="mx-auto max-w-md">
                <ShareRow shot={shot} caption={caption} />
              </div>
              <p className="text-center text-xs text-white/40">
                Come back tomorrow for another shot.{" "}
                <button
                  type="button"
                  onClick={cheat}
                  className="underline decoration-white/20 underline-offset-2 hover:text-white/70"
                >
                  I&apos;m a cheater, let me retake
                </button>
              </p>
            </motion.div>
          </section>
        ) : null}

        <section className="px-5 pb-16 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-2xl border-t border-white/10 pt-8 text-center">
            <p className="text-base text-white sm:text-lg">
              HiiiPower works like this every day. Every photo is shot live in
              the app, by real people, with no gallery uploads and no filters.
            </p>
            <div className="mt-6 flex justify-center">
              <GetAppBlock utmContent="real-moment" />
            </div>
          </div>
        </section>
      </main>
    </ExperienceShell>
  );
}
