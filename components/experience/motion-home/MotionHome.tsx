"use client";
/* eslint-disable @next/next/no-img-element -- photos are moved in 3D every frame; next/image adds nothing here */

import React from "react";
import Link from "next/link";
import s from "./motion-home.module.css";
import { bell, clamp, ease, lerp, sceneProgress, seeded, settle, settleWords, win } from "./motion";
import { SiteMenu } from "@/components/experience/site-menu";
import { BrandMark } from "@/components/experience/brand-mark";
import { GetAppBlock } from "@/components/experience/get-app-block";
import { CompanyFooterLine } from "@/components/experience/company-footer-line";

/* ------------------------------------------------------------------ */
/* Copy                                                                */
/* ------------------------------------------------------------------ */

const HERO_LINE = "Social media that’s actually yours.";
const FILM_LINES = ["Your life is online.", "Someone else owns it.", "Take it back."];
const WHAT = {
  title: "So what is HiiiPower?",
  body: "A social app where everyone is a real person, every photo is taken live, and your data stays yours.",
};

type ChapterKind = "own" | "human" | "now" | "order";
const CHAPTERS: { k: ChapterKind; title: string; body: string; chip?: string }[] = [
  {
    k: "own",
    title: "You own it. Really.",
    body: "No ads. No data harvesting. Your posts and your data stay yours, to keep or delete any time.",
  },
  {
    k: "human",
    title: "Bots don’t get in.",
    body: "Everyone proves they’re human once, with a quick face check. No bots, no brand pages, no fake profiles.",
    chip: "Verified human",
  },
  {
    k: "now",
    title: "Real moments. Taken live.",
    body: "Every photo is taken in the app, in the moment. No filters, no edits, no AI slop.",
    chip: "Taken live",
  },
  {
    k: "order",
    title: "Nothing pushed. Nothing buried.",
    body: "No algorithm picking for you. Catch up on your friends, then put the phone down.",
  },
];
const ORDER_TAGS = ["2m ago", "18m ago", "1h ago"];
/** Accounts that try to get in and bounce off the face check. */
const REJECTS = ["Bot", "Brand page", "Fake profile"];
/** A sample offer for the data chapter. The buyer is made up; offers are not live yet. */
const OFFER = { buyer: "Acme Fitness", what: "your step count from the last 30 days", price: 8 };

const STEPS = [
  { t: "Get an invite.", b: "Someone already on HiiiPower adds you." },
  { t: "Prove you’re human.", b: "One quick face check. Bots stay out." },
  { t: "Share what’s real.", b: "Your first moment, taken live." },
];

/* ------------------------------------------------------------------ */
/* The cast: twelve real posts travel through the whole page.          */
/* They fly in, land in the phone, become each chapter's card stack,   */
/* drift behind the steps, and at the end more and more posts fill in. */
/* ------------------------------------------------------------------ */

const ACTORS = [
  "/home/copenhagen.jpg", // 0  own
  "/home/post-dogs.jpg", // 1  own
  "/home/post-cat.jpg", // 2  own
  "/home/face-scan.jpg", // 3  human (real portrait, scanned in the chapter)
  "/home/post-crowd.jpg", // 4  human
  "/home/rajasthan.jpg", // 5  human
  "/home/moment-post.jpg", // 6  now (a live post with its place)
  "/home/post-car.jpg", // 7  now
  "/home/golden-gate-park.jpg", // 8  now
  "/home/turkey.jpg", // 9  order
  "/home/post-plant.jpg", // 10 order
  "/home/post-crowd.jpg", // 11 order
];
/** Posts that only fly past in the opening, for density. */
const EXTRAS = [
  "/home/post-plant.jpg",
  "/home/turkey.jpg",
  "/home/post-car.jpg",
  "/home/golden-gate-park.jpg",
  "/home/post-dogs.jpg",
  "/home/copenhagen.jpg",
  "/home/post-cat.jpg",
  "/home/rajasthan.jpg",
  "/home/post-crowd.jpg",
  "/home/moment-post.jpg",
];
/** Which actor lands in which phone slot. */
const SLOT_ACTORS = [0, 1, 2, 4, 5, 7];
/** More posts that only join at the end, so the wall keeps growing. */
const END_MORE = [
  "/home/post-cat.jpg",
  "/home/golden-gate-park.jpg",
  "/home/post-dogs.jpg",
  "/home/rajasthan.jpg",
  "/home/post-plant.jpg",
  "/home/moment-post.jpg",
  "/home/turkey.jpg",
  "/home/post-car.jpg",
  "/home/copenhagen.jpg",
  "/home/post-crowd.jpg",
  "/home/face-scan.jpg",
  "/home/post-cat.jpg",
  "/home/rajasthan.jpg",
  "/home/post-dogs.jpg",
];

const BASE_W = 200; // actor width before scaling; aspect 4:5

/** Random spots across the screen (-1..1), kept clear of the middle where the words sit, and not bunched up. */
function scatter(seed: number, n: number) {
  const r = seeded(seed);
  const out: { x: number; y: number }[] = [];
  for (let guard = 0; out.length < n && guard < 6000; guard++) {
    const x = r() * 2.2 - 1.1;
    const y = r() * 2.2 - 1.1;
    if (Math.hypot(x / 1.05, y / 0.9) < 0.5) continue;
    if (out.some((o) => Math.hypot(o.x - x, o.y - y) < 0.36)) continue;
    out.push({ x, y });
  }
  while (out.length < n) out.push({ x: r() * 2 - 1, y: r() > 0.5 ? 0.92 : -0.92 });
  return out;
}

const FLIGHT = (() => {
  const r = seeded(11);
  return scatter(12, ACTORS.length).map((pt) => ({
    ...pt,
    z: -350 - r() * 2300,
    s: 0.78 + r() * 0.44, // size
    d: r(), // when it shows up
  }));
})();
const EXTRA_LENGTH = 6400;
const EXTRA_FLIGHT = (() => {
  const r = seeded(23);
  const order = EXTRAS.map((_, i) => ({ i, k: r() })).sort((a, b) => a.k - b.k);
  return scatter(29, EXTRAS.length).map((pt, i) => ({
    ...pt,
    z: -300 - ((order[i].i + r() * 0.9) / EXTRAS.length) * EXTRA_LENGTH,
    s: 0.78 + r() * 0.44,
  }));
})();
/** Resting places away from the middle, far back, for actors not on stage. */
const BACKDROP = (() => {
  const r = seeded(47);
  return ACTORS.map((_, i) => {
    const side = i % 2 ? 1 : -1;
    return { x: side * (0.62 + r() * 0.3), y: (r() * 2 - 1) * 0.8, z: -1300 - r() * 1400 };
  });
})();

/** End: a loose grid of spots that fills up as you scroll; order of arrival is shuffled. */
const END_COUNT = ACTORS.length + EXTRAS.length + END_MORE.length;
const END_SPOTS = (() => {
  const r = seeded(91);
  const cols = 6;
  const rows = Math.ceil(END_COUNT / cols);
  const spots = Array.from({ length: END_COUNT }, (_, k) => {
    const col = k % cols;
    const row = Math.floor(k / cols);
    return {
      x: ((col + 0.5) / cols) * 2 - 1 + (r() - 0.5) * 0.18,
      y: ((row + 0.5) / rows) * 2 - 1 + (r() - 0.5) * 0.18,
      z: -250 - r() * 1700,
      rank: r(),
    };
  });
  const sorted = spots.map((sp, k) => ({ k, rank: sp.rank })).sort((a, b) => a.rank - b.rank);
  sorted.forEach((o, i) => (spots[o.k].rank = i / END_COUNT));
  return spots;
})();

/** cx / cy crop the card from the sides / top and bottom (0..0.5 of its size), so it can fill any slot without stretching. */
type Actor = { x: number; y: number; z: number; w: number; o: number; b: number; br: number; g: number; cx: number; cy: number };
const HIDDEN: Actor = { x: 0, y: 0, z: -3000, w: BASE_W, o: 0, b: 0, br: 1, g: 0, cx: 0, cy: 0 };

function mix(a: Actor, b: Actor, t: number): Actor {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    z: lerp(a.z, b.z, t),
    w: lerp(a.w, b.w, t),
    o: lerp(a.o, b.o, t),
    b: lerp(a.b, b.b, t),
    br: lerp(a.br, b.br, t),
    g: lerp(a.g, b.g, t),
    cx: lerp(a.cx, b.cx, t),
    cy: lerp(a.cy, b.cy, t),
  };
}

function paint(el: HTMLElement, a: Actor) {
  el.style.opacity = clamp(a.o, 0, 1).toFixed(3);
  if (a.o <= 0.001) return;
  el.style.transform = `translate3d(${a.x.toFixed(1)}px,${a.y.toFixed(1)}px,${a.z.toFixed(1)}px) scale(${(a.w / BASE_W).toFixed(4)})`;
  el.style.zIndex = String(Math.round(6000 + a.z));
  const f: string[] = [];
  if (a.b > 0.2) f.push(`blur(${(Math.round(a.b * 2) / 2).toFixed(1)}px)`);
  if (a.g > 0.01) f.push(`grayscale(${a.g.toFixed(2)})`);
  if (Math.abs(a.br - 1) > 0.01) f.push(`brightness(${a.br.toFixed(3)})`);
  el.style.filter = f.length ? f.join(" ") : "none";
  el.style.clipPath =
    a.cx > 0.001 || a.cy > 0.001
      ? `inset(${(a.cy * 100).toFixed(2)}% ${(a.cx * 100).toFixed(2)}% ${(a.cy * 100).toFixed(2)}% ${(a.cx * 100).toFixed(2)}% round ${(18 / Math.max(0.2, a.w / BASE_W) * Math.min(1, a.w / BASE_W)).toFixed(1)}px)`
      : "none";
}

/** Centre of an element, relative to the viewport centre. */
function anchor(el: Element | null | undefined, W: number, H: number) {
  if (!el) return { x: 0, y: 0, w: 0, h: 0 };
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2 - W / 2, y: r.top + r.height / 2 - H / 2, w: r.width, h: r.height };
}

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

const CORNERS = ["tl", "tr", "bl", "br"] as const;

/** Overlays that sit on top of a chapter's card stack (the photos themselves are actors). */
function StackOverlay({ c }: { c: (typeof CHAPTERS)[number] }) {
  return (
    <div className={s.vis} data-vis={c.k}>
      <div className={s.frame}>
        {c.k === "human" ? (
          <>
            <div className={s.faceRing} data-ring>
              <div className={s.scan} data-scan />
            </div>
            <svg className={s.ringSvg} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
              <ellipse cx="50" cy="50" rx="49" ry="49" pathLength={1} data-prog />
            </svg>
          </>
        ) : null}
        {c.k === "human" || c.k === "now"
          ? CORNERS.map((k) => <i key={k} className={`${s.corner} ${s[k]}`} data-corner={k} />)
          : null}
        {c.k === "now" ? (
          <>
            <div className={s.blink} data-blink />
            <span className={`${s.tag} ${s.live}`} data-clock>
              Live
            </span>
          </>
        ) : null}
      </div>
      {c.k === "human"
        ? REJECTS.map((t, j) => (
            <span key={t} className={s.reject} style={{ top: `${22 + j * 24}%` }} data-reject>
              {t}
            </span>
          ))
        : null}
      {c.k === "now" ? <span className={s.shutter} data-shutter /> : null}
      {c.k === "own" ? (
        <div className={s.offer} data-offer>
          <div className={s.offerTop}>
            <span className={s.soon}>Coming soon</span>
            <span>Data offer</span>
          </div>
          <p className={s.offerText}>
            <b>{OFFER.buyer}</b> wants to buy {OFFER.what}.
          </p>
          <div className={s.offerRow}>
            <span className={`font-display ${s.price}`} data-price>
              ${OFFER.price}
            </span>
            <span className={s.offerBtns} data-btns>
              <span className={s.reject2}>Reject</span>
              <span className={s.accept} data-accept>
                Accept
                <i className={s.tap} data-tap />
              </span>
            </span>
            <span className={s.offerDone} data-done>
              Accepted. ${OFFER.price} goes to you.
            </span>
          </div>
        </div>
      ) : null}
      {c.k === "order"
        ? ORDER_TAGS.map((t, j) => (
            <span key={t} className={`${s.tag} ${s.rowTag}`} style={{ top: `calc(50% + ${(j - 1) * 128}px)` }} data-tag>
              {t}
            </span>
          ))
        : null}
      {c.chip ? (
        <span className={s.chip} data-chip>
          {c.chip}
        </span>
      ) : null}
    </div>
  );
}

/** A pop in: small and blurred to full size. */
function pop(el: HTMLElement | null, t: number, base = "") {
  if (!el) return;
  const e = ease(clamp(t, 0, 1));
  const over = Math.sin(e * Math.PI) * 0.08; // a little overshoot
  el.style.opacity = e.toFixed(3);
  el.style.transform = `${base} scale(${(0.7 + 0.3 * e + over).toFixed(4)})`;
  el.style.filter = e < 0.999 ? `blur(${((1 - e) * 8).toFixed(1)}px)` : "none";
}

/** Viewfinder corners: wide open, then they close in on the subject. */
function drawCorners(v: HTMLElement, t: number, from: number[], to: number[], o: number) {
  v.querySelectorAll<HTMLElement>("[data-corner]").forEach((c) => {
    const k = c.dataset.corner ?? "tl";
    const xi = k.endsWith("l") ? 0 : 1;
    const yi = k.startsWith("t") ? 2 : 3;
    c.style.opacity = o.toFixed(3);
    c.style[xi === 0 ? "left" : "right"] = `${lerp(from[xi], to[xi], t).toFixed(2)}%`;
    c.style[yi === 2 ? "top" : "bottom"] = `${lerp(from[yi], to[yi], t).toFixed(2)}%`;
  });
}

function drawOverlay(v: HTMLElement, t: number) {
  const k = v.dataset.vis as ChapterKind;
  const chip = v.querySelector<HTMLElement>("[data-chip]");
  if (k === "own") {
    // A buyer asks for your data; you see the price and say yes or no
    const offer = v.querySelector<HTMLElement>("[data-offer]");
    const arrive = win(t, 0.3, 0.46);
    if (offer) settle(offer, arrive);
    const price = v.querySelector<HTMLElement>("[data-price]");
    if (price) price.textContent = `$${Math.round(OFFER.price * ease(win(t, 0.4, 0.56)))}`;
    const tap = v.querySelector<HTMLElement>("[data-tap]");
    const press = bell(t, 0.66, 0.03);
    const acc = v.querySelector<HTMLElement>("[data-accept]");
    if (acc) acc.style.transform = `scale(${(1 - press * 0.1).toFixed(3)})`;
    if (tap) {
      const r = win(t, 0.64, 0.74);
      tap.style.opacity = (r > 0 && r < 1 ? 1 - r : 0).toFixed(3);
      tap.style.transform = `translate(-50%,-50%) scale(${(0.3 + r * 2.2).toFixed(3)})`;
    }
    const done = ease(win(t, 0.72, 0.8));
    const btns = v.querySelector<HTMLElement>("[data-btns]");
    const doneEl = v.querySelector<HTMLElement>("[data-done]");
    if (btns) btns.style.opacity = (1 - done).toFixed(3);
    if (doneEl) {
      doneEl.style.opacity = done.toFixed(3);
      doneEl.style.transform = `translateY(${((1 - done) * 10).toFixed(1)}px)`;
    }
  }
  if (k === "human") {
    // Face check: corners close in, an oval locks on, a line sweeps while the ring fills, then verified.
    // Meanwhile bots, brand pages and fake profiles try to get in and bounce off.
    drawCorners(v, ease(win(t, 0.12, 0.3)), [2, 2, 2, 2], [11, 21, 9, 23], win(t, 0.1, 0.16) * (1 - win(t, 0.7, 0.76)));
    const ring = v.querySelector<HTMLElement>("[data-ring]");
    const scan = v.querySelector<HTMLElement>("[data-scan]");
    const prog = v.querySelector<SVGElement>("[data-prog]");
    const on = ease(win(t, 0.2, 0.3));
    const fill = ease(win(t, 0.3, 0.68));
    const ok = t >= 0.68;
    if (ring) {
      ring.style.opacity = on.toFixed(3);
      ring.style.transform = `scale(${lerp(1.25, 1, on).toFixed(4)})`;
      ring.style.borderColor = ok ? "#ff3366" : "rgba(242,241,236,0.45)";
    }
    if (prog) {
      prog.style.strokeDashoffset = (1 - fill).toFixed(4);
      prog.style.opacity = on.toFixed(3);
    }
    if (scan) {
      const sweep = win(t, 0.3, 0.66);
      scan.style.top = `${(Math.sin(sweep * Math.PI * 3 - Math.PI / 2) * 0.5 + 0.5) * 100}%`;
      scan.style.opacity = t > 0.29 && t < 0.67 ? "1" : "0";
    }
    const vw = v.offsetWidth || 300;
    v.querySelectorAll<HTMLElement>("[data-reject]").forEach((pill, j) => {
      const a = win(t, 0.24 + j * 0.13, 0.46 + j * 0.13);
      const come = ease(win(a, 0, 0.45));
      const hit = win(a, 0.45, 0.62);
      const fall = ease(win(a, 0.62, 1));
      const shake = Math.sin(hit * Math.PI * 6) * 7 * (1 - hit);
      const x = (1 - come) * vw * 0.9 + shake + fall * 24;
      pill.style.transform = `translate(calc(-55% + ${x.toFixed(1)}px), ${(fall * 70).toFixed(1)}px)`;
      pill.style.opacity = (come * (1 - fall)).toFixed(3);
      pill.style.filter = fall > 0.01 ? `blur(${(fall * 6).toFixed(1)}px)` : "none";
      pill.dataset.blocked = String(hit > 0.05);
    });
    pop(chip, win(t, 0.68, 0.78), "translateX(-50%)");
  }
  if (k === "now") {
    // A viewfinder: the shot is framed, the shutter is pressed, the live moment lands with its time
    drawCorners(v, ease(win(t, 0.18, 0.4)), [-2, -2, -2, -2], [6, 6, 6, 6], win(t, 0.14, 0.2) * (1 - win(t, 0.54, 0.6)));
    const shutter = v.querySelector<HTMLElement>("[data-shutter]");
    if (shutter) {
      const on = ease(win(t, 0.16, 0.26)) * (1 - ease(win(t, 0.58, 0.66)));
      const press = bell(t, 0.5, 0.025);
      shutter.style.opacity = on.toFixed(3);
      shutter.style.transform = `translateX(-50%) translateY(${((1 - on) * 16).toFixed(1)}px) scale(${(1 - press * 0.16).toFixed(3)})`;
      shutter.dataset.down = String(press > 0.3);
    }
    const blink = v.querySelector<HTMLElement>("[data-blink]");
    if (blink) blink.style.opacity = bell(t, 0.515, 0.02).toFixed(3);
    const clock = v.querySelector<HTMLElement>("[data-clock]");
    pop(clock, win(t, 0.56, 0.64));
    pop(chip, win(t, 0.64, 0.74), "translateX(-50%)");
  }
  if (k === "order") {
    v.querySelectorAll<HTMLElement>("[data-tag]").forEach((g) => {
      g.style.opacity = win(t, 0.5, 0.62).toFixed(3);
    });
  }
}

/** Where card j of a chapter's stack sits, as the chapter plays (t 0..1). */
function stackActor(k: ChapterKind, j: number, t: number, box: { x: number; y: number; w: number; h: number }): Actor {
  const fan = ease(win(t, 0.05, 0.45));
  let x = j * lerp(12, 40, fan);
  let y = -j * lerp(12, 18, fan);
  let z = -j * 90;
  const o = 1;
  let b = j * 1.2 * (1 - fan);
  let br = 1;
  let sc = 1;
  let cx = 0;
  let cy = 0;
  if (k === "own") {
    // The stack lifts up and steps back as the offer comes in over it
    const lift = ease(win(t, 0.3, 0.46));
    y -= lift * 34;
    z -= lift * 120;
    br = lerp(1, 0.62, lift);
    b += lift * 1.5;
  }
  if (k === "human" && j > 0) {
    br = lerp(1, 0.6, ease(win(t, 0.2, 0.3)));
  }
  if (k === "now" && j === 0) {
    // Handheld: the frame drifts and is out of focus until the shot is taken
    const f = ease(win(t, 0.3, 0.5));
    const held = 1 - ease(win(t, 0.46, 0.52));
    x += Math.sin(t * 46) * 7 * held;
    y += Math.cos(t * 37) * 5 * held;
    b = Math.max(b, (1 - f) * 7);
    sc = lerp(1.06, 1, f) - bell(t, 0.515, 0.03) * 0.03;
  }
  if (k === "now" && j > 0) {
    br = lerp(1, 0.6, ease(win(t, 0.16, 0.26)) * (1 - ease(win(t, 0.6, 0.7))));
  }
  if (k === "order") {
    const e = ease(win(t, 0.1, 0.6)); // the pile sorts itself into a timeline
    x = lerp(x, 0, e);
    y = lerp(y, (j - 1) * 128, e);
    z = lerp(z, 0, e);
    b = lerp(b, 0, e);
    cy = e * 0.33;
    cx = e * 0.03;
  }
  const cw = Math.min(box.w * 0.86, box.h * 0.8);
  return { x: box.x + x, y: box.y + y, z, w: cw * sc, o, b, br, g: 0, cx, cy };
}

export function MotionHome() {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const endRef = React.useRef<HTMLElement>(null);

  const scrollToEnd = React.useCallback(() => {
    const el = endRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (el.offsetHeight - window.innerHeight) * 0.85 });
  }, []);

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const q = <T extends HTMLElement = HTMLElement>(sel: string, r: ParentNode = root) => r.querySelector<T>(sel);
    const qa = <T extends HTMLElement = HTMLElement>(sel: string, r: ParentNode = root) =>
      Array.from(r.querySelectorAll<T>(sel));

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;

    const order = ["intro", "what", "chapters", "steps", "end"] as const;
    type SceneId = (typeof order)[number];
    const scenes: Record<SceneId, HTMLElement | null> = {
      intro: q("[data-scene=intro]"),
      what: q("[data-scene=what]"),
      chapters: q("[data-scene=chapters]"),
      steps: q("[data-scene=steps]"),
      end: q("[data-scene=end]"),
    };

    const actorEls = qa("[data-actor]");
    const extraEls = qa("[data-extra]");

    const wm = q("[data-wm]");
    const letters = qa("[data-letter]");
    const sub = q("[data-sub]");
    const hint = q("[data-hint]");
    const tint = q("[data-tint]");
    const filmLines = qa("[data-film-line]");

    const phone = q("[data-phone]");
    const halo = q("[data-halo]");
    const scr = q("[data-scr]");
    const screenBack = q("[data-screen-back]");
    const slots = qa("[data-slot]");

    const track = q("[data-track]");
    const panels = qa("[data-panel]");
    const dots = qa("[data-dot]");

    const stepCards = qa("[data-step]");
    const rail = q("[data-rail]");

    const moreEls = qa("[data-more]");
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

    /** Scene clock: 0 when the scene's top enters at the bottom, 1 when its sticky part ends. */
    const clockOf = (el: HTMLElement | null) => {
      if (!el) return -1;
      const r = el.getBoundingClientRect();
      return (window.innerHeight - r.top) / (r.height || 1);
    };

    /* ----- formations: where every actor is meant to be in each scene ----- */
    const flightW = (W: number) => clamp(W * 0.17, 130, 230);

    const introActor = (i: number, p: number, W: number, H: number): Actor => {
      const c = FLIGHT[i];
      const z = c.z - (1 - p) * 6000;
      const show = ease(win(p, 0.08 + c.d * 0.1, 0.2 + c.d * 0.1));
      const fog = clamp((z + 6600) / 1600, 0, 1);
      const grey = ease(bell(p, 0.6, 0.1) * 1.6);
      const lit = ease(win(p, 0.74, 0.96));
      return {
        x: c.x * W * 0.5 + px * z * -0.02,
        y: c.y * H * 0.5 + py * z * -0.02,
        z,
        w: flightW(W) * c.s,
        o: show * fog,
        b: Math.min(8, Math.abs(z + 900) / 380),
        br: lerp(0.9, 0.35, grey) + lit * 0.2,
        g: grey,
        cx: 0,
        cy: 0,
      };
    };
    const backdropActor = (i: number, W: number, H: number, drift = 0, o = 0.42): Actor => {
      const c = BACKDROP[i];
      const z = c.z + drift;
      return {
        x: c.x * W * 0.5 + px * z * -0.02,
        y: c.y * H * 0.5 + py * z * -0.02,
        z,
        w: flightW(W),
        o,
        b: Math.min(10, Math.abs(z + 600) / 240),
        br: 0.55,
        g: 0,
        cx: 0,
        cy: 0,
      };
    };
    const whatTarget = (i: number, W: number, H: number): Actor => {
      const slot = SLOT_ACTORS.indexOf(i);
      if (slot < 0) return backdropActor(i, W, H);
      const a = anchor(slots[slot], W, H);
      // Fill the slot edge to edge: size the card to cover it, then crop the overflow
      const tall = a.h / Math.max(1, a.w) > 1.25;
      const w = tall ? a.h / 1.25 : a.w;
      const cx = tall ? (w - a.w) / (2 * w) : 0;
      const cy = tall ? 0 : (w * 1.25 - a.h) / (2 * w * 1.25);
      return { x: a.x, y: a.y, z: 0, w, o: 1, b: 0, br: 1, g: 0, cx, cy };
    };
    /** Chapter timeline u: 0..n, one unit per chapter, from the scene clock (starts while scrolling in). */
    const chapterU = (cc: number) => (reduce ? panels.length : clamp((cc - 0.08) / 0.92, 0, 1) * panels.length);
    const chapterLocal = (cc: number, idx: number) => clamp(chapterU(cc) - idx, 0, 1);
    /** Track position in panels: slides to the next chapter in the first 30% of its unit, then holds. */
    const trackPos = (cc: number) => {
      const n = panels.length;
      const u = chapterU(cc);
      const i = Math.min(n - 1, Math.floor(u));
      if (i === 0) return 0;
      return i - 1 + ease(win(u - i, 0, 0.3));
    };
    const chaptersTarget = (i: number, cc: number, W: number, H: number): Actor => {
      const ci = Math.floor(i / 3);
      const k = CHAPTERS[ci].k;
      const v = panels[ci]?.querySelector("[data-vis]");
      return stackActor(k, i % 3, chapterLocal(cc, ci), anchor(v, W, H));
    };
    const stepsTarget = (i: number, p: number, W: number, H: number): Actor => backdropActor(i, W, H, p * 700, 0.4);
    /** End spot k, and how far along its arrival is at scene clock t. */
    const endSpot = (k: number, W: number, H: number): Actor => {
      const sp = END_SPOTS[k];
      return {
        x: sp.x * W * 0.56 + px * sp.z * -0.02,
        y: sp.y * H * 0.56 + py * sp.z * -0.02,
        z: sp.z,
        w: flightW(W) * 0.9,
        o: 1,
        b: Math.min(9, Math.abs(sp.z + 500) / 220),
        br: 0.5,
        g: 0,
        cx: 0,
        cy: 0,
      };
    };
    const endArrival = (k: number, t: number) => {
      const a = 0.04 + END_SPOTS[k].rank * 0.8;
      return reduce ? 1 : ease(win(t, a, a + 0.14));
    };
    const endFromFar = (k: number, t: number, W: number, H: number): Actor => {
      const spot = endSpot(k, W, H);
      const d = endArrival(k, t);
      const far = { ...spot, z: spot.z - 2600, b: 10, o: 0 };
      const st = mix(far, spot, d);
      st.o = ease(win(d, 0, 0.35));
      return st;
    };

    const visible = (el: HTMLElement | null) => {
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return r.bottom > 0 && r.top < window.innerHeight;
    };
    const prog = (el: HTMLElement | null) => (el ? (reduce ? 1 : sceneProgress(el)) : 0);

    let raf = 0;
    let lastClock = "";
    const frame = (time: number) => {
      px = lerp(px, tx, 0.06);
      py = lerp(py, ty, 0.06);
      const W = window.innerWidth;
      const H = window.innerHeight;

      /* ---------- scene text and props ---------- */
      const pIntro = scenes.intro ? sceneProgress(scenes.intro) : 0;
      if (scenes.intro && visible(scenes.intro)) {
        const p = reduce ? 0.3 : pIntro;
        const fly = ease(win(p, 0.1, 0.24));
        if (wm) {
          const still = 1 - fly;
          wm.style.transform = `translate3d(${(px * 10 * still).toFixed(1)}px,${(py * 8 * still).toFixed(1)}px,0)`;
          wm.style.opacity = (1 - ease(win(p, 0.18, 0.25))).toFixed(3);
        }
        letters.forEach((l, i) => {
          const n = i - (letters.length - 1) / 2;
          l.style.transform = `translate3d(${(n * fly * 90).toFixed(1)}px,${((i % 2 ? 1 : -1) * fly * 40).toFixed(1)}px,${(fly * 520).toFixed(1)}px)`;
        });
        if (sub) settle(sub, 1, reduce ? 0 : win(p, 0.06, 0.12));
        if (hint) hint.style.opacity = (1 - win(p, 0, 0.04)).toFixed(3);
        if (tint) tint.style.opacity = (ease(win(p, 0.74, 0.96)) * (1 - ease(win(p, 0.97, 1)))).toFixed(3);
        const centers = [0.38, 0.6, 0.83];
        const w = 0.09;
        filmLines.forEach((line, i) => {
          const c = centers[i];
          settle(line, win(p, c - w, c - w * 0.3), i === filmLines.length - 1 ? win(p, 0.94, 1) : win(p, c + w * 0.35, c + w));
        });
      }

      if (scenes.what && visible(scenes.what)) {
        const p = reduce ? 1 : clamp(clockOf(scenes.what), 0, 1);
        const rise = ease(win(p, 0.02, 0.42));
        if (phone) {
          phone.style.transform = `perspective(1000px) translate3d(${(px * 8).toFixed(1)}px,calc(${((1 - rise) * 40).toFixed(2)}vh + ${(py * 6).toFixed(1)}px),${(-(1 - rise) * 380).toFixed(1)}px)`;
          phone.style.opacity = ease(win(p, 0, 0.2)).toFixed(3);
        }
        if (halo) halo.style.opacity = rise.toFixed(3);
        if (screenBack && scr) {
          // The white screen sits in the photo layer, just under the posts, following the phone as it rises
          const r = scr.getBoundingClientRect();
          const k = r.width / (scr.offsetWidth || 1);
          const rad = parseFloat(getComputedStyle(scr).borderTopLeftRadius) || 0;
          screenBack.style.opacity = phone ? phone.style.opacity : "1";
          screenBack.style.width = `${r.width.toFixed(1)}px`;
          screenBack.style.height = `${r.height.toFixed(1)}px`;
          screenBack.style.borderRadius = `${(rad * k).toFixed(1)}px`;
          screenBack.style.transform = `translate3d(${r.left.toFixed(1)}px,${r.top.toFixed(1)}px,0)`;
        }
        settleWords(qa("[data-w]", scenes.what), win(p, 0.08, 0.4));
        qa("[data-body]", scenes.what).forEach((b) => settle(b, win(p, 0.32, 0.48)));
      } else if (screenBack) {
        screenBack.style.opacity = "0";
      }

      const pCh = scenes.chapters ? clamp(clockOf(scenes.chapters), 0, 1) : 0;
      if (scenes.chapters && visible(scenes.chapters)) {
        const n = panels.length;
        if (track) track.style.transform = `translate3d(${(-trackPos(pCh) * W).toFixed(1)}px,0,0)`;
        const current = Math.min(n - 1, Math.floor(chapterU(pCh)));
        dots.forEach((d, i) => d.setAttribute("data-on", String(i === current)));
        panels.forEach((pn, i) => {
          const lp = chapterLocal(pCh, i);
          settleWords(qa("[data-w]", pn), win(lp, 0.05, 0.4));
          qa("[data-body]", pn).forEach((b) => settle(b, win(lp, 0.12, 0.32)));
          const v = pn.querySelector<HTMLElement>("[data-vis]");
          if (v) {
            const inn = ease(win(lp, 0, 0.3));
            // A slow idle float keeps the stack alive even between scrolls; the cards follow it
            const bob = reduce ? 0 : Math.sin(time / 1300 + i * 1.7) * 6;
            v.style.transform = `translate3d(${((1 - inn) * 60 + px * 8).toFixed(1)}px,${(py * 6 + bob).toFixed(1)}px,0)`;
            drawOverlay(v, lp);
          }
        });
      }

      const pSteps = prog(scenes.steps);
      if (scenes.steps && visible(scenes.steps)) {
        const c = reduce ? 1 : clamp(clockOf(scenes.steps), 0, 1);
        settleWords(qa("[data-w]", scenes.steps), win(c, 0.05, 0.3));
        stepCards.forEach((card, i) => settle(card, win(c, 0.25 + i * 0.14, 0.42 + i * 0.14)));
        if (rail) {
          const r = ease(win(c, 0.3, 0.8)).toFixed(4);
          rail.style.transform = W <= 760 ? `scaleY(${r})` : `scaleX(${r})`;
        }
      }

      let pEnd = 0;
      if (scenes.end && visible(scenes.end)) {
        pEnd = reduce ? 1 : clamp(clockOf(scenes.end), 0, 1);
        settleWords(qa("[data-w]", scenes.end), win(pEnd, 0.12, 0.34));
        if (endSub) settle(endSub, win(pEnd, 0.3, 0.42));
        if (endApp) {
          const a = win(pEnd, 0.38, 0.5);
          settle(endApp, a);
          const live = a > 0.6;
          endApp.style.pointerEvents = live ? "auto" : "none";
          endApp.inert = !live;
        }
      }
      if (cta) {
        const hide = ease(win(pEnd, 0.3, 0.45));
        cta.style.opacity = (1 - hide).toFixed(3);
        cta.style.pointerEvents = hide > 0.5 ? "none" : "auto";
      }

      /* ---------- the cast: one continuous flight through every scene ---------- */
      const sceneClock = order.map((id) => clockOf(scenes[id]));
      let active = -1;
      for (let k = 0; k < order.length; k++) if (sceneClock[k] >= 0 && sceneClock[k] < 1) active = k;
      if (active === -1 && sceneClock[0] < 0) active = 0;
      const activeId: SceneId | null = active >= 0 ? order[active] : null;

      actorEls.forEach((el, i) => {
        let st: Actor = HIDDEN;
        const t = active >= 0 ? sceneClock[active] : 0;
        const done = reduce ? 1 : 0;
        if (activeId === "intro") {
          st = introActor(i, pIntro, W, H);
        } else if (activeId === "what") {
          const d = done || ease(win(t, i * 0.012, 0.38 + i * 0.012));
          st = mix(introActor(i, 1, W, H), whatTarget(i, W, H), d);
        } else if (activeId === "chapters") {
          const d = done || ease(win(t, 0.005 + i * 0.008, 0.17 + i * 0.008));
          st = mix(whatTarget(i, W, H), chaptersTarget(i, pCh, W, H), d);
        } else if (activeId === "steps") {
          const d = done || ease(win(t, 0.08 + i * 0.02, 0.42 + i * 0.02));
          st = mix(chaptersTarget(i, 1, W, H), stepsTarget(i, pSteps, W, H), d);
        } else if (activeId === "end") {
          // The posts already on screen drift to their spots while more keep arriving
          st = mix(stepsTarget(i, 1, W, H), endSpot(i, W, H), done || ease(win(t, 0, 0.3)));
        }
        paint(el, st);
      });

      // Extra posts fly past in the opening, then return at the end
      const endClock = active >= 0 ? sceneClock[active] : 0;
      const atEnd = activeId === "end";
      moreEls.forEach((el, i) => {
        paint(el, atEnd ? endFromFar(ACTORS.length + EXTRAS.length + i, endClock, W, H) : HIDDEN);
      });
      // In the opening they fly past on a loop; as the phone comes up they keep going, past the camera
      const inWhat = activeId === "what";
      const showExtras = (activeId === "intro" || inWhat) && !reduce;
      extraEls.forEach((el, i) => {
        if (atEnd) {
          paint(el, endFromFar(ACTORS.length + i, endClock, W, H));
          return;
        }
        if (!showExtras) {
          el.style.opacity = "0";
          return;
        }
        const c = EXTRA_FLIGHT[i];
        const pi = inWhat ? 1 : pIntro;
        let z = c.z + pi * 7600;
        z = ((((z + EXTRA_LENGTH - 600) % EXTRA_LENGTH) + EXTRA_LENGTH) % EXTRA_LENGTH) - EXTRA_LENGTH + 600;
        if (inWhat) z += endClock * 4200;
        const fog = clamp((z + EXTRA_LENGTH) / 1600, 0, 1) * clamp((600 - z) / 350, 0, 1);
        const grey = ease(bell(pi, 0.6, 0.1) * 1.6);
        const lit = ease(win(pi, 0.74, 0.96));
        paint(el, {
          x: c.x * W * 0.5 + px * z * -0.02,
          y: c.y * H * 0.5 + py * z * -0.02,
          z,
          w: flightW(W) * c.s,
          o: ease(win(pi, 0.1, 0.26)) * fog,
          b: Math.min(8, Math.abs(z + 900) / 380),
          br: lerp(0.9, 0.35, grey) + lit * 0.2,
          g: grey,
          cx: 0,
          cy: 0,
        });
      });

      const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      if (now !== lastClock) {
        lastClock = now;
        clocks.forEach((c) => (c.textContent = `Live · ${now}`));
      }

      raf = window.requestAnimationFrame(frame);
    };
    raf = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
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

      {/* The cast: real posts that travel through every scene */}
      <div className={s.actors} aria-hidden>
        <div className={s.screenBack} data-screen-back />
        {EXTRAS.map((src, i) => (
          <div key={`x${i}`} className={s.actor} data-extra>
            <img src={src} alt="" decoding="async" />
          </div>
        ))}
        {ACTORS.map((src, i) => (
          <div key={`a${i}`} className={s.actor} data-actor>
            <img src={src} alt="" decoding="async" />
          </div>
        ))}
        {END_MORE.map((src, i) => (
          <div key={`m${i}`} className={s.actor} data-more>
            <img src={src} alt="" decoding="async" loading="lazy" />
          </div>
        ))}
      </div>

      <main>
        {/* 1. Hero + film: letters fly apart, posts fly in facing the screen */}
        <section className={s.scene} style={{ height: "380vh" }} data-scene="intro">
          <div className={s.stick}>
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

        {/* 2. What it is: the same posts land in the phone's feed */}
        <section className={s.scene} style={{ height: "200vh" }} data-scene="what">
          <div className={s.stick}>
            <div className={s.split}>
              <div className={s.copy}>
                <h2 className={`font-display ${s.h2}`}>
                  <Words text={WHAT.title} />
                </h2>
                <p className={s.p} data-body>
                  {WHAT.body}
                </p>
              </div>
              <div className={s.phone} data-phone>
                <div className={s.scr} data-scr>
                  <span className={`font-display ${s.scrTitle}`}>Discover</span>
                  {SLOT_ACTORS.map((a) => (
                    <div key={a} className={s.slot} data-slot />
                  ))}
                </div>
                <div className={s.glare} />
                <i className={s.btnL} />
                <i className={s.btnR} />
                <div className={s.halo} data-halo />
              </div>
            </div>
          </div>
        </section>

        {/* 3. Chapters: the posts leave the phone and become each chapter's stack */}
        <section className={s.scene} style={{ height: "380vh" }} data-scene="chapters">
          <div className={s.stick}>
            <div className={s.track} data-track>
              {CHAPTERS.map((c) => (
                <div key={c.k} className={s.panel} data-panel>
                  <div className={s.split}>
                    <div className={s.copy}>
                      <h2 className={`font-display ${s.h2}`}>
                        <Words text={c.title} />
                      </h2>
                      <p className={s.p} data-body>
                        {c.body}
                      </p>
                    </div>
                    <StackOverlay c={c} />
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

        {/* 4. How you get in: the posts drift behind the steps */}
        <section className={s.scene} style={{ height: "170vh" }} data-scene="steps">
          <div className={s.stick}>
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

        {/* 5. End: more and more posts fill in behind the app links */}
        <section ref={endRef} className={s.scene} style={{ height: "200vh" }} data-scene="end">
          <div className={s.stick}>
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
