"use client";
/* eslint-disable @next/next/no-img-element -- photos are moved in 3D every frame; next/image adds nothing here */

import React from "react";
import Link from "next/link";
import s from "./motion-home.module.css";
import {
  bell,
  clamp,
  ease,
  lerp,
  sceneProgress,
  seeded,
  settle,
  settleWords,
  win,
} from "./motion";
import { BrandMark } from "@/components/experience/brand-mark";
import { SiteMenu } from "@/components/experience/site-menu";
import { GetAppBlock } from "@/components/experience/get-app-block";
import { CompanyFooterLine } from "@/components/experience/company-footer-line";

/** Real posts from the app's discover feed, and the site's own photos. */
const PHOTOS = [
  "/home/post-cat.jpg",
  "/home/post-crowd.jpg",
  "/home/post-dogs.jpg",
  "/home/post-plant.jpg",
  "/home/post-car.jpg",
  "/home/copenhagen.jpg",
  "/home/rajasthan.jpg",
  "/home/turkey.jpg",
  "/home/golden-gate-park.jpg",
];
const photo = (i: number) => PHOTOS[i % PHOTOS.length];

const HERO_LINE = "Social media that’s actually yours.";
const FILM_LINES = ["Your life is online.", "Someone else owns it.", "Take it back."];
const WHAT = {
  title: "So what is HiiiPower?",
  body: "A social app for the people you actually know. What you share stays yours.",
};

type ChapterKind = "own" | "human" | "now" | "order";
const CHAPTERS: { k: ChapterKind; title: string; body: string; photos: number[]; chip?: string }[] = [
  {
    k: "own",
    title: "You own it. Really.",
    body: "Your posts, your data, your call. Delete anything, any time.",
    photos: [5, 2, 0],
    chip: "Deleted",
  },
  {
    k: "human",
    title: "Bots don’t get in.",
    body: "Everyone proves they’re human once, with a quick face check.",
    photos: [1, 6, 3],
    chip: "Verified human",
  },
  {
    k: "now",
    title: "Now, not your camera roll.",
    body: "Photos are taken in the app, in the moment. No filters, no edits.",
    photos: [7, 4, 8],
  },
  {
    k: "order",
    title: "Your friends, in order.",
    body: "No algorithm picking for you. Catch up, then put the phone down.",
    photos: [0, 3, 5],
  },
];
const ORDER_TAGS = ["2m ago", "18m ago", "1h ago"];

const STEPS = [
  { t: "Get an invite.", b: "Someone already on HiiiPower adds you." },
  { t: "Prove you’re human.", b: "One quick face check. Bots stay out." },
  { t: "Share what’s real.", b: "Your first moment, taken live." },
];

/* Deterministic layouts, so server and client render the same markup. */
const TUNNEL_LENGTH = 5600;
const TUNNEL = (() => {
  const r = seeded(11);
  return Array.from({ length: 24 }, (_, i) => ({
    wall: i % 4,
    z: -200 - Math.floor(i / 4) * 800 - (i % 4) * 190,
    o: (r() * 2 - 1) * 0.5,
  }));
})();
const CLOUD = (() => {
  const r = seeded(29);
  return Array.from({ length: 6 }, () => ({
    x: (r() * 2 - 1) * 0.85,
    y: (r() * 2 - 1) * 0.8,
    z: -400 - r() * 1400,
    rot: (r() * 2 - 1) * 40,
  }));
})();
const DRIFT = (() => {
  const r = seeded(47);
  return Array.from({ length: 6 }, () => ({
    x: (r() * 2 - 1) * 0.95,
    y: (r() * 2 - 1) * 0.75,
    z: -1300 - r() * 1500,
  }));
})();
const RING_COUNT = 10;

function Words({ text }: { text: string }) {
  const parts = text.split(" ");
  return (
    <>
      {parts.map((w, i) => (
        <React.Fragment key={i}>
          <span className={s.w} data-w>
            {w}
          </span>
          {i < parts.length - 1 ? " " : null}
        </React.Fragment>
      ))}
    </>
  );
}

function CardStack({ c }: { c: (typeof CHAPTERS)[number] }) {
  return (
    <div className={s.vis} data-vis={c.k}>
      {c.photos.map((p, j) => (
        <div key={j} className={s.vc} data-vc>
          <img src={photo(p)} alt="" decoding="async" />
          {c.k === "order" ? <span className={s.tag} data-tag>{ORDER_TAGS[j]}</span> : null}
          {j === 0 && c.k === "human" ? <div className={s.scan} data-scan /> : null}
          {j === 0 && c.k === "now" ? (
            <>
              <div className={s.flash} data-flash />
              <span className={s.tag} data-clock>
                Now
              </span>
            </>
          ) : null}
        </div>
      ))}
      {c.chip ? (
        <span className={s.chip} data-chip>
          {c.chip}
        </span>
      ) : null}
    </div>
  );
}

function drawStack(v: HTMLElement, t: number) {
  const k = v.dataset.vis as ChapterKind;
  const cards = Array.from(v.querySelectorAll<HTMLElement>("[data-vc]"));
  const fan = ease(win(t, 0.05, 0.45));
  cards.forEach((c, j) => {
    let x = j * lerp(14, 46, fan);
    let y = -j * lerp(14, 20, fan);
    let z = -j * 90;
    let ry = lerp(-14, -4 + j * 9, fan);
    let rz = j * lerp(3, -5, fan);
    let op = 1;
    let blur = j * 1.2 * (1 - fan);
    let sc = 1;
    let clip = "none";
    if (k === "own" && j === 0) {
      // Delete: the top photo lifts off and dissolves
      const d = ease(win(t, 0.58, 0.78));
      op = 1 - d;
      blur = d * 14;
      sc = lerp(1, 1.18, d);
      y -= d * 30;
    }
    if (k === "order") {
      // Pile sorts itself into a timeline
      const e = ease(win(t, 0.1, 0.6));
      x = lerp(x, 0, e);
      y = lerp(y, (j - 1) * 128, e);
      z = lerp(z, 0, e);
      ry = lerp(ry, 0, e);
      rz = lerp(rz, 0, e);
      blur = lerp(blur, 0, e);
      clip = `inset(${(e * 33).toFixed(2)}% ${(e * 3).toFixed(2)}% ${(e * 33).toFixed(2)}% ${(e * 3).toFixed(2)}% round 18px)`;
    }
    c.style.transform = `translate3d(${x}px,${y}px,${z}px) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${sc})`;
    c.style.opacity = op.toFixed(3);
    c.style.filter = blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : "none";
    c.style.clipPath = clip;
    c.style.zIndex = String(10 - j);
  });
  const chip = v.querySelector<HTMLElement>("[data-chip]");
  if (k === "own" && chip) chip.style.opacity = bell(t, 0.8, 0.18).toFixed(3);
  if (k === "human") {
    const scan = v.querySelector<HTMLElement>("[data-scan]");
    if (scan) {
      scan.style.top = `${win(t, 0.28, 0.66) * 100}%`;
      scan.style.opacity = t > 0.26 && t < 0.68 ? "1" : "0";
    }
    if (chip) chip.style.opacity = win(t, 0.68, 0.76).toFixed(3);
  }
  if (k === "now") {
    const flash = v.querySelector<HTMLElement>("[data-flash]");
    if (flash) flash.style.opacity = (bell(t, 0.5, 0.05) * 0.95).toFixed(3);
    const clock = v.querySelector<HTMLElement>("[data-clock]");
    if (clock) clock.style.opacity = win(t, 0.52, 0.6).toFixed(3);
  }
  if (k === "order") {
    v.querySelectorAll<HTMLElement>("[data-tag]").forEach((g) => {
      g.style.opacity = win(t, 0.5, 0.62).toFixed(3);
    });
  }
}

export function MotionHome() {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const endRef = React.useRef<HTMLElement>(null);

  const scrollToEnd = React.useCallback(() => {
    const el = endRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (el.offsetHeight - window.innerHeight) * 0.75 });
  }, []);

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const q = <T extends HTMLElement = HTMLElement>(sel: string, r: ParentNode = root) =>
      r.querySelector<T>(sel);
    const qa = <T extends HTMLElement = HTMLElement>(sel: string, r: ParentNode = root) =>
      Array.from(r.querySelectorAll<T>(sel));

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;

    const scenes = {
      intro: q("[data-scene=intro]"),
      what: q("[data-scene=what]"),
      chapters: q("[data-scene=chapters]"),
      steps: q("[data-scene=steps]"),
      end: q("[data-scene=end]"),
    };

    // Intro
    const glass = q("[data-glass]");
    const wm = q("[data-wm]");
    const letters = qa("[data-letter]");
    const sub = q("[data-sub]");
    const hint = q("[data-hint]");
    const tint = q("[data-tint]");
    const tunnel = qa("[data-tunnel-card]");
    const filmLines = qa("[data-film-line]");
    // What
    const phone = q("[data-phone]");
    const halo = q("[data-halo]");
    const slots = qa("[data-slot]");
    const cloud = qa("[data-cloud-card]");
    const whatStick = scenes.what?.querySelector<HTMLElement>("[data-stick]") ?? null;
    const whatWords = scenes.what ? qa("[data-w]", scenes.what) : [];
    const whatBody = scenes.what ? q("[data-body]", scenes.what) : null;
    // Chapters
    const track = q("[data-track]");
    const panels = qa("[data-panel]");
    const dots = qa("[data-dot]");
    // Steps
    const stepWords = scenes.steps ? qa("[data-w]", scenes.steps) : [];
    const stepCards = qa("[data-step]");
    const rail = q("[data-rail]");
    const drift = qa("[data-drift]");
    // End
    const ring = q("[data-ring]");
    const ringInner = q("[data-ring-inner]");
    const ringCards = qa("[data-ring-card]");
    const endWords = scenes.end ? qa("[data-w]", scenes.end) : [];
    const endSub = q("[data-end-sub]");
    const endApp = q("[data-end-app]");
    const cta = q("[data-cta]");
    const clocks = qa("[data-clock]");

    let px = 0;
    let py = 0;
    let tx = 0;
    let ty = 0;
    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    if (finePointer && !reduce) window.addEventListener("pointermove", onMove);

    const placeRing = () => {
      const R = Math.min(window.innerWidth * 0.42, 520);
      ringCards.forEach((c, i) => {
        c.style.transform = `translate(-50%,-50%) rotateY(${(i * 360) / RING_COUNT}deg) translateZ(${R}px)`;
      });
    };
    placeRing();
    window.addEventListener("resize", placeRing);

    const visible = (el: HTMLElement | null) => {
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return r.bottom > 0 && r.top < window.innerHeight;
    };

    let raf = 0;
    let lastClock = "";
    const frame = () => {
      px = lerp(px, tx, 0.06);
      py = lerp(py, ty, 0.06);
      const W = window.innerWidth;
      const H = window.innerHeight;

      /* ---------- intro: glass clears, letters fly apart, tunnel ---------- */
      if (visible(scenes.intro)) {
        const p = reduce ? 0.13 : sceneProgress(scenes.intro!);
        const clear = ease(win(p, 0, 0.12));
        if (glass) {
          glass.style.setProperty("--gb", `${((1 - clear) * 26).toFixed(1)}px`);
          glass.style.setProperty("--sheen", `${lerp(-60, 80, clear).toFixed(1)}%`);
          glass.style.opacity = (1 - ease(win(p, 0.08, 0.14))).toFixed(3);
        }
        const fly = ease(win(p, 0.16, 0.3));
        if (wm) {
          const tilt = 1 - fly;
          wm.style.transform = `rotateX(${(py * -6 * tilt).toFixed(2)}deg) rotateY(${(px * 8 * tilt).toFixed(2)}deg) scale(${lerp(1.08, 1, clear).toFixed(4)})`;
          wm.style.opacity = (1 - ease(win(p, 0.24, 0.31))).toFixed(3);
        }
        letters.forEach((l, i) => {
          const n = i - (letters.length - 1) / 2;
          l.style.transform = `translate3d(${(n * fly * 90).toFixed(1)}px,${((i % 2 ? 1 : -1) * fly * 40).toFixed(1)}px,${(fly * 520).toFixed(1)}px) rotate(${(n * fly * 6).toFixed(2)}deg)`;
        });
        if (sub) settle(sub, reduce ? 1 : win(p, 0.04, 0.11), reduce ? 0 : win(p, 0.14, 0.19));
        if (hint) hint.style.opacity = (1 - win(p, 0, 0.04)).toFixed(3);

        // Tunnel: flown through by scroll; depth blur gives the glass-and-depth look
        const show = ease(win(p, 0.14, 0.3));
        const cam = p * 7000;
        const grey = ease(bell(p, 0.62, 0.1) * 1.6);
        const lit = ease(win(p, 0.74, 0.96));
        const R = Math.min(W, 1200) * 0.5;
        const Ry = Math.min(H, 900) * 0.42;
        tunnel.forEach((el, i) => {
          const c = TUNNEL[i];
          let z = c.z + cam;
          z = (((z + TUNNEL_LENGTH - 500) % TUNNEL_LENGTH) + TUNNEL_LENGTH) % TUNNEL_LENGTH - TUNNEL_LENGTH + 500;
          const fog = clamp((z + TUNNEL_LENGTH) / 1500, 0, 1) * clamp((500 - z) / 300, 0, 1);
          const op = show * fog;
          el.style.opacity = op.toFixed(3);
          if (op <= 0) return;
          let t = "";
          if (c.wall === 0) t = `translate3d(${-R}px,${c.o * Ry}px,${z}px) rotateY(90deg)`;
          else if (c.wall === 1) t = `translate3d(${R}px,${c.o * Ry}px,${z}px) rotateY(-90deg)`;
          else if (c.wall === 2) t = `translate3d(${c.o * R}px,${-Ry}px,${z}px) rotateX(-90deg)`;
          else t = `translate3d(${c.o * R}px,${Ry}px,${z}px) rotateX(90deg)`;
          el.style.transform = `translate(-50%,-50%) ${t}`;
          const depthBlur = Math.round(Math.min(8, Math.abs(z + 900) / 350) * 2) / 2;
          el.style.filter = `blur(${depthBlur}px) grayscale(${grey.toFixed(2)}) brightness(${(lerp(0.85, 0.35, grey) + lit * 0.25).toFixed(2)})`;
        });
        const tunnelLayer = tunnel[0]?.parentElement;
        if (tunnelLayer) tunnelLayer.style.perspectiveOrigin = `${50 + px * 6}% ${50 + py * 6}%`;
        if (tint) tint.style.opacity = lit.toFixed(3);

        const centers = [0.42, 0.62, 0.84];
        const w = 0.09;
        filmLines.forEach((line, i) => {
          const c = centers[i];
          settle(line, win(p, c - w, c - w * 0.3), i === filmLines.length - 1 ? win(p, 0.95, 1) : win(p, c + w * 0.35, c + w));
        });
      }

      /* ---------- what: phone rises, photos assemble into it ---------- */
      if (visible(scenes.what)) {
        const p = reduce ? 1 : sceneProgress(scenes.what!);
        const rise = ease(win(p, 0, 0.45));
        if (phone) {
          phone.style.transform = `translateY(${((1 - rise) * 50).toFixed(2)}vh) rotateX(${((1 - rise) * 38).toFixed(2)}deg) rotateZ(${((1 - rise) * -8 + px * 2).toFixed(2)}deg) rotateY(${(px * -8).toFixed(2)}deg) scale(${(0.88 + 0.12 * rise).toFixed(4)})`;
          phone.style.opacity = ease(win(p, 0, 0.2)).toFixed(3);
        }
        if (halo) halo.style.opacity = rise.toFixed(3);
        const stickRect = whatStick?.getBoundingClientRect();
        const cx = stickRect ? stickRect.left + stickRect.width / 2 : W / 2;
        const cy = stickRect ? stickRect.top + stickRect.height / 2 : H / 2;
        const gather = win(p, 0.12, 0.7);
        cloud.forEach((el, i) => {
          const c = CLOUD[i];
          const slot = slots[i];
          if (!slot) return;
          const sr = slot.getBoundingClientRect();
          const d = ease(win(gather, i * 0.05, 0.75 + i * 0.05));
          el.style.width = `${sr.width}px`;
          el.style.opacity = "1";
          el.style.transform = `translate(-50%,-50%) translate3d(${lerp(c.x * W * 0.5, sr.left + sr.width / 2 - cx, d).toFixed(1)}px,${lerp(c.y * H * 0.5, sr.top + sr.height / 2 - cy, d).toFixed(1)}px,${lerp(c.z, 0, d).toFixed(1)}px) rotate(${lerp(c.rot, 0, d).toFixed(2)}deg) scale(${lerp(2.2, 1, d).toFixed(4)})`;
          const b = (1 - d) * 6;
          el.style.filter = b > 0.2 ? `blur(${b.toFixed(1)}px)` : "none";
        });
        settleWords(whatWords, reduce ? 1 : win(p, 0.05, 0.42));
        if (whatBody) settle(whatBody, reduce ? 1 : win(p, 0.35, 0.55));
      }

      /* ---------- chapters: slide sideways, card stacks act each one out ---------- */
      if (visible(scenes.chapters)) {
        const p = sceneProgress(scenes.chapters!);
        const n = panels.length;
        if (track) track.style.transform = `translate3d(${(-p * (n - 1) * W).toFixed(1)}px,0,0)`;
        const current = Math.round(p * (n - 1));
        dots.forEach((d, i) => d.setAttribute("data-on", String(i === current)));
        panels.forEach((pn, i) => {
          const lp = reduce ? 1 : clamp(p * (n - 1) - i + 0.55, 0, 1.1) / 1.1;
          settleWords(qa("[data-w]", pn), win(lp, 0.05, 0.4));
          const body = q("[data-body]", pn);
          if (body) settle(body, win(lp, 0.3, 0.5));
          const v = q("[data-vis]", pn);
          if (v) {
            const inn = ease(win(lp, 0, 0.4));
            v.style.transform = `perspective(1000px) rotateY(${((1 - inn) * -35 + px * 7).toFixed(2)}deg) rotateX(${(py * -5).toFixed(2)}deg) translateX(${((1 - inn) * 80).toFixed(1)}px)`;
            drawStack(v, lp);
          }
        });
      }

      /* ---------- how you get in: cards arrive from depth, rail draws ---------- */
      if (visible(scenes.steps)) {
        const p = reduce ? 1 : sceneProgress(scenes.steps!);
        settleWords(stepWords, win(p, 0, 0.25));
        stepCards.forEach((c, i) => settle(c, win(p, 0.2 + i * 0.17, 0.4 + i * 0.17)));
        if (rail) {
          const r = ease(win(p, 0.25, 0.8)).toFixed(4);
          rail.style.transform = W <= 760 ? `scaleY(${r})` : `scaleX(${r})`;
        }
        const cam = p * 900;
        drift.forEach((el, i) => {
          const c = DRIFT[i];
          const z = c.z + cam;
          el.style.opacity = (0.55 * clamp((z + 3200) / 900, 0, 1)).toFixed(3);
          el.style.transform = `translate(-50%,-50%) translate3d(${(c.x * W * 0.55 + px * z * -0.02).toFixed(1)}px,${(c.y * H * 0.5 + py * z * -0.02).toFixed(1)}px,${z.toFixed(1)}px)`;
          el.style.filter = `blur(${Math.min(10, Math.abs(z + 600) / 240).toFixed(1)}px)`;
        });
      }

      /* ---------- end: photos orbit back in, call to action arrives ---------- */
      let endP = 0;
      if (visible(scenes.end)) {
        endP = reduce ? 1 : sceneProgress(scenes.end!);
        if (ring) ring.style.opacity = ease(win(endP, 0, 0.3)).toFixed(3);
        if (ringInner) {
          const R = Math.min(W * 0.42, 520);
          ringInner.style.transform = `translateZ(${-R * 1.1}px) rotateX(${(-10 + py * 4).toFixed(2)}deg) rotateY(${(-endP * 120 + px * 10).toFixed(2)}deg)`;
        }
        settleWords(endWords, win(endP, 0.05, 0.35));
        if (endSub) settle(endSub, win(endP, 0.3, 0.45));
        if (endApp) {
          const a = win(endP, 0.4, 0.55);
          settle(endApp, a);
          const live = a > 0.6;
          endApp.style.pointerEvents = live ? "auto" : "none";
          endApp.inert = !live;
        }
      }
      if (cta) {
        const hide = ease(win(endP, 0.25, 0.4));
        cta.style.opacity = (1 - hide).toFixed(3);
        cta.style.pointerEvents = hide > 0.5 ? "none" : "auto";
      }

      const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      if (now !== lastClock) {
        lastClock = now;
        clocks.forEach((c) => (c.textContent = `Now · ${now}`));
      }

      raf = window.requestAnimationFrame(frame);
    };
    raf = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", placeRing);
    };
  }, []);

  return (
    <div ref={rootRef} className={s.root}>
      <header className={s.top}>
        <Link href="/" className={s.brand}>
          <BrandMark size={18} src="/icon2-inverted.png" invert={false} priority />
          HiiiPower
        </Link>
        <SiteMenu onJoin={scrollToEnd} />
      </header>

      <Link href="/download" className={s.cta} data-cta>
        Get the app
      </Link>

      <main>
        {/* 1. Hero + film: glass clears, letters fly apart, tunnel of real posts */}
        <section className={s.scene} style={{ height: "620vh" }} data-scene="intro">
          <div className={s.stick}>
            <div className={s.glow} />
            <div className={s.tunnel}>
              {TUNNEL.map((_, i) => (
                <div key={i} className={s.card} data-tunnel-card>
                  <img src={photo(i)} alt="" decoding="async" />
                </div>
              ))}
            </div>
            <div className={s.tint} data-tint />
            <div className={s.vignette} />
            <div className={s.center}>
              <div>
                <h1 className={`font-display ${s.wm}`} data-wm aria-label="HiiiPower">
                  {"HiiiPower".split("").map((ch, i) => (
                    <span key={i} data-letter aria-hidden>
                      {ch}
                    </span>
                  ))}
                </h1>
                <p className={`font-display ${s.sub}`} data-sub>
                  {HERO_LINE}
                </p>
              </div>
            </div>
            <div className={s.glass} data-glass />
            {FILM_LINES.map((l) => (
              <div key={l} className={s.line}>
                <h2 className={`font-display ${s.big}`} data-film-line>
                  {l}
                </h2>
              </div>
            ))}
            <div className={s.hint} data-hint>
              Scroll
              <i />
            </div>
          </div>
        </section>

        {/* 2. What it is: phone rises, posts assemble into its feed */}
        <section className={s.scene} style={{ height: "280vh" }} data-scene="what">
          <div className={s.stick} data-stick>
            <div className={s.split}>
              <div>
                <h2 className={`font-display ${s.h2}`}>
                  <Words text={WHAT.title} />
                </h2>
                <p className={s.p} data-body>
                  {WHAT.body}
                </p>
              </div>
              <div className={s.phone} data-phone>
                <div className={s.scr}>
                  <span className={s.notch} />
                  <span className={`font-display ${s.scrTitle}`}>Discover</span>
                  {CLOUD.map((_, i) => (
                    <div key={i} className={s.slot} data-slot />
                  ))}
                </div>
                <div className={s.halo} data-halo />
              </div>
            </div>
            <div className={s.cloud}>
              {CLOUD.map((_, i) => (
                <div key={i} className={s.card} data-cloud-card>
                  <img src={photo(i)} alt="" decoding="async" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Chapters: slide sideways while scrolling down */}
        <section className={s.scene} style={{ height: "520vh" }} data-scene="chapters">
          <div className={s.stick}>
            <div className={s.glow} style={{ opacity: 0.6 }} />
            <div className={s.track} data-track>
              {CHAPTERS.map((c) => (
                <div key={c.k} className={s.panel} data-panel>
                  <div className={s.split}>
                    <div>
                      <h2 className={`font-display ${s.h2}`}>
                        <Words text={c.title} />
                      </h2>
                      <p className={s.p} data-body>
                        {c.body}
                      </p>
                    </div>
                    <CardStack c={c} />
                  </div>
                </div>
              ))}
            </div>
            <div className={s.dots} aria-hidden>
              {CHAPTERS.map((c) => (
                <i key={c.k} data-dot />
              ))}
            </div>
          </div>
        </section>

        {/* 4. How you get in */}
        <section className={s.scene} style={{ height: "240vh" }} data-scene="steps">
          <div className={s.stick}>
            <div className={s.field}>
              {DRIFT.map((_, i) => (
                <div key={i} className={s.card} data-drift>
                  <img src={photo(i + 3)} alt="" decoding="async" />
                </div>
              ))}
            </div>
            <div className={s.stepsWrap}>
              <h2 className={`font-display ${s.h2}`}>
                <Words text="How you get in" />
              </h2>
              <div className={s.steps}>
                <div className={s.rail} data-rail />
                {STEPS.map((st) => (
                  <div key={st.t} className={s.step} data-step>
                    <h3 className="font-display">{st.t}</h3>
                    <p>{st.b}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 5. End: photos orbit back, app links arrive */}
        <section ref={endRef} className={s.scene} style={{ height: "220vh" }} data-scene="end">
          <div className={s.stick}>
            <div className={s.ring} data-ring>
              <div className={s.ringInner} data-ring-inner>
                {Array.from({ length: RING_COUNT }, (_, i) => (
                  <div key={i} className={s.card} data-ring-card>
                    <img src={photo(i + 1)} alt="" decoding="async" />
                  </div>
                ))}
              </div>
            </div>
            <div className={s.vignette} />
            <div className={s.endCopy}>
              <h2 className={`font-display ${s.h2}`}>
                <Words text="Ready to join the real world?" />
              </h2>
              <p className={`font-display ${s.endSub}`} data-end-sub>
                Real people. Real moments. Real power.
              </p>
              <div className={s.endApp} data-end-app>
                <GetAppBlock utmContent="home" />
              </div>
            </div>
          </div>
        </section>
      </main>

      <div className={s.footer}>
        <CompanyFooterLine />
      </div>
    </div>
  );
}
