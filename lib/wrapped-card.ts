"use client";

import { STORY, fillCinemaBackground } from "@/lib/story-canvas";
import {
  BIG_MAC_USD,
  PAST_YEAR_DROP,
  WRAPPED_YEAR,
  fmtMoney,
  fmtNum,
  pickHoursSwap,
  type WrappedResult,
} from "@/lib/data-wrapped";

/** The site loads Syne / DM Sans with next/font, which renames the families. */
function siteFamily(role: "display" | "body"): string {
  if (typeof document === "undefined") return "system-ui, sans-serif";
  const v = getComputedStyle(document.body)
    .getPropertyValue(role === "display" ? "--font-display" : "--font-body")
    .trim();
  return v ? `${v}, system-ui, sans-serif` : "system-ui, sans-serif";
}

function font(weight: number, size: number, role: "display" | "body") {
  return `${weight} ${size}px ${siteFamily(role)}`;
}

/** Largest font size (down to min) at which text fits maxWidth. */
function fitFont(
  ctx: CanvasRenderingContext2D,
  text: string,
  weight: number,
  size: number,
  min: number,
  maxWidth: number,
  role: "display" | "body"
) {
  let s = size;
  ctx.font = font(weight, s, role);
  while (s > min && ctx.measureText(text).width > maxWidth) {
    s -= 4;
    ctx.font = font(weight, s, role);
  }
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function setSpacing(ctx: CanvasRenderingContext2D, px: number) {
  // letterSpacing is newer canvas API; older browsers just ignore it.
  (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${px}px`;
}

/** Split text into lines that fit maxWidth with the current font. */
function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(" ").filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line);
      line = w;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** What one story card says. Written in the first person, as the sharer. */
export type CardSpec = {
  /** Small text above the big figure. */
  lead: string;
  /** The big pink figure or name. */
  big: string;
  /** Large white text under it. */
  line?: string;
  /** Font size of line (default 76). */
  lineSize?: number;
  /** Set "body" for a quote in the lighter body font. */
  lineRole?: "display" | "body";
  /** Lighter sentence under that. */
  sub?: string;
  /** Source line, small. */
  src?: string;
  /** Drawing under the text, given the y where the text ended. */
  extra?: (ctx: CanvasRenderingContext2D, top: number) => void;
};

const L = 90;
const R = STORY.width - 90;
const INNER = R - L;
/** Lowest y for drawings, so they stay clear of the footer. */
const ART_BOTTOM = 1550;

function newCanvas() {
  const canvas = document.createElement("canvas");
  canvas.width = STORY.width;
  canvas.height = STORY.height;
  const ctx = canvas.getContext("2d", { alpha: false })!;
  return { canvas, ctx };
}

function toBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), "image/png")
  );
}

async function fontsReady() {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }
}

/** Logo, name and year label along the top. */
async function drawHeader(ctx: CanvasRenderingContext2D, ink: string, muted: string) {
  const logo = await loadImage("/share/tri-white.png");
  let nameX = L;
  if (logo) {
    const size = 44;
    ctx.drawImage(logo, L, 262, size, size * (logo.height / logo.width));
    nameX = L + size + 16;
  }
  ctx.textAlign = "left";
  ctx.fillStyle = ink;
  ctx.font = font(700, 32, "display");
  ctx.fillText("HiiiPower", nameX, 300);
  ctx.textAlign = "right";
  ctx.fillStyle = muted;
  setSpacing(ctx, 4);
  ctx.font = font(600, 26, "body");
  ctx.fillText(`${WRAPPED_YEAR} DATA WRAPPED`, R, 298);
  setSpacing(ctx, 0);
  ctx.textAlign = "left";
}

function drawFooter(ctx: CanvasRenderingContext2D, ink: string, muted: string) {
  ctx.textAlign = "left";
  ctx.fillStyle = ink;
  ctx.font = font(800, 52, "display");
  ctx.fillText("Own your data.", L, 1625);
  ctx.fillStyle = muted;
  ctx.font = font(500, 30, "body");
  ctx.fillText("See yours at hiiipower.app/wrapped", L, 1680);
}

function darkBackground(ctx: CanvasRenderingContext2D) {
  const W = STORY.width;
  const H = STORY.height;
  fillCinemaBackground(ctx);
  const glow = ctx.createRadialGradient(W * 0.85, H * 0.3, 0, W * 0.85, H * 0.3, W * 0.9);
  glow.addColorStop(0, "rgba(255, 51, 102, 0.38)");
  glow.addColorStop(0.5, "rgba(255, 51, 102, 0.1)");
  glow.addColorStop(1, "rgba(255, 51, 102, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = "alphabetic";
}

/**
 * 1080x1920 story card for one slide. Everything sits between y 250 and 1700
 * so Instagram's top bar and reply box don't cover it.
 */
export async function drawStoryCard(handle: string, spec: CardSpec): Promise<Blob> {
  await fontsReady();
  const { canvas, ctx } = newCanvas();
  darkBackground(ctx);
  await drawHeader(ctx, STORY.fg, STORY.muted);

  ctx.fillStyle = STORY.fg;
  fitFont(ctx, `@${handle}`, 700, 56, 34, INNER, "display");
  ctx.fillText(`@${handle}`, L, 420);

  // Lead.
  let y = 520;
  ctx.fillStyle = "rgba(242, 241, 236, 0.75)";
  ctx.font = font(500, 50, "body");
  for (const ln of wrap(ctx, spec.lead, INNER)) {
    ctx.fillText(ln, L, y);
    y += 64;
  }

  // Big figure: the largest size where it fits, on one line when big, two when small.
  let size = 300;
  let bigLines: string[] = [];
  for (; size >= 80; size -= 6) {
    ctx.font = font(800, size, "display");
    bigLines = wrap(ctx, spec.big, INNER);
    const fits = bigLines.every((l) => ctx.measureText(l).width <= INNER);
    if (fits && bigLines.length <= (size > 160 ? 1 : 2)) break;
  }
  ctx.fillStyle = STORY.accent;
  y += 20;
  for (const ln of bigLines) {
    y += size * 0.78;
    ctx.fillText(ln, L - 4, y);
    y += size * 0.12;
  }

  if (spec.line) {
    ctx.fillStyle = STORY.fg;
    const ls = spec.lineSize ?? 76;
    ctx.font =
      spec.lineRole === "body" ? font(500, ls, "body") : font(800, ls, "display");
    y += 30;
    for (const ln of wrap(ctx, spec.line, INNER)) {
      y += ls * 0.92;
      ctx.fillText(ln, L, y);
      y += ls * 0.18;
    }
  }
  if (spec.sub) {
    ctx.fillStyle = "rgba(242, 241, 236, 0.75)";
    ctx.font = font(500, 44, "body");
    y += 30;
    for (const ln of wrap(ctx, spec.sub, INNER)) {
      y += 50;
      ctx.fillText(ln, L, y);
      y += 8;
    }
  }
  if (spec.src) {
    ctx.fillStyle = STORY.muted;
    ctx.font = font(500, 26, "body");
    y += 14;
    for (const ln of wrap(ctx, spec.src, INNER)) {
      y += 34;
      ctx.fillText(ln, L, y);
    }
  }

  if (spec.extra) {
    ctx.save();
    spec.extra(ctx, y + 50);
    ctx.restore();
  }

  drawFooter(ctx, STORY.fg, STORY.muted);
  return toBlob(canvas);
}

/* ---------- drawings ---------- */

/** One small burger: bun, patty, bun. */
function burger(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.fillStyle = STORY.fg;
  ctx.beginPath();
  ctx.ellipse(x + s / 2, y + s * 0.38, s / 2, s * 0.32, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = STORY.accent;
  roundRect(ctx, x, y + s * 0.42, s, s * 0.2, s * 0.08);
  ctx.fill();
  ctx.fillStyle = STORY.fg;
  roundRect(ctx, x + s * 0.04, y + s * 0.66, s * 0.92, s * 0.18, s * 0.09);
  ctx.fill();
}

/** A grid with one burger per Big Mac, sized to fill the space left. */
function burgerGrid(count: number) {
  return (ctx: CanvasRenderingContext2D, top: number) => {
    const h = ART_BOTTOM - top;
    if (h < 60 || count < 1) return;
    let cell = 110;
    let cols = 1;
    for (; cell > 8; cell -= 2) {
      cols = Math.floor(INNER / cell);
      if (Math.ceil(count / cols) * cell <= h) break;
    }
    const s = cell * 0.8;
    for (let i = 0; i < count; i++) {
      const cx = L + (i % cols) * cell;
      const cy = top + Math.floor(i / cols) * cell;
      if (cy + cell > ART_BOTTOM + 1) break;
      burger(ctx, cx, cy, s);
    }
  };
}

/** One bar per year on social media, this year last and tallest. */
function yearBars(r: WrappedResult) {
  return (ctx: CanvasRenderingContext2D, top: number) => {
    const n = r.years;
    const base = ART_BOTTOM - 40;
    const maxH = Math.min(320, base - top - 50);
    if (maxH < 60) return;
    const gap = n > 10 ? 8 : 14;
    const bw = (INNER - gap * (n - 1)) / n;
    for (let k = 0; k < n; k++) {
      // k = 0 is the first year; each later year is 5% higher than the one before.
      const share = Math.pow(1 - PAST_YEAR_DROP, n - 1 - k);
      const bh = maxH * share;
      const x = L + k * (bw + gap);
      roundRect(ctx, x, base - bh, bw, bh, Math.min(10, bw / 3));
      ctx.fillStyle = k === n - 1 ? STORY.accent : "rgba(242, 241, 236, 0.22)";
      ctx.fill();
    }
    ctx.fillStyle = STORY.muted;
    ctx.font = font(500, 28, "body");
    ctx.textAlign = "left";
    ctx.fillText(String(r.sinceYear), L, base + 40);
    ctx.textAlign = "right";
    ctx.fillText(String(WRAPPED_YEAR), R, base + 40);
    ctx.fillStyle = STORY.accent;
    ctx.font = font(800, 34, "display");
    ctx.fillText(fmtMoney(r.total), R, base - maxH - 16);
    ctx.textAlign = "left";
  };
}

/** Each app's share of the year, as bars. */
function appBars(r: WrappedResult) {
  return (ctx: CanvasRenderingContext2D, top: number) => {
    const rows = r.perApp.slice(0, 4);
    const rowH = 128;
    const max = rows[0]?.value ?? 1;
    rows.forEach((a, idx) => {
      const y = top + idx * rowH;
      if (y + rowH > ART_BOTTOM + 20) return;
      ctx.fillStyle = idx === 0 ? STORY.fg : "rgba(242, 241, 236, 0.75)";
      ctx.font = font(700, 44, "display");
      ctx.textAlign = "left";
      ctx.fillText(a.name, L, y + 44);
      ctx.textAlign = "right";
      ctx.fillText(fmtMoney(a.value), R, y + 44);
      ctx.textAlign = "left";
      roundRect(ctx, L, y + 66, INNER, 24, 12);
      ctx.fillStyle = "rgba(242, 241, 236, 0.12)";
      ctx.fill();
      roundRect(ctx, L, y + 66, Math.max(24, (INNER * a.value) / max), 24, 12);
      ctx.fillStyle = idx === 0 ? STORY.accent : "rgba(255, 51, 102, 0.5)";
      ctx.fill();
    });
  };
}

/* ---------- more drawings ---------- */

/** Two bars: what big tech made, and what you made (nothing). */
function themVsMe(r: WrappedResult) {
  return (ctx: CanvasRenderingContext2D, top: number) => {
    const rows: Array<[string, string, number]> = [
      ["Big tech", fmtMoney(r.total), 1],
      ["Me", "$0", 0],
    ];
    rows.forEach(([who, amount, share], idx) => {
      const y = top + 20 + idx * 150;
      if (y + 110 > ART_BOTTOM + 20) return;
      ctx.fillStyle = idx === 0 ? STORY.fg : "rgba(242, 241, 236, 0.6)";
      ctx.font = font(700, 44, "display");
      ctx.textAlign = "left";
      ctx.fillText(who, L, y + 44);
      ctx.textAlign = "right";
      ctx.fillText(amount, R, y + 44);
      ctx.textAlign = "left";
      roundRect(ctx, L, y + 68, INNER, 40, 20);
      ctx.fillStyle = "rgba(242, 241, 236, 0.12)";
      ctx.fill();
      if (share > 0) {
        roundRect(ctx, L, y + 68, INNER * share, 40, 20);
        ctx.fillStyle = STORY.accent;
        ctx.fill();
      }
    });
  };
}

/** A square for each day of the year, filled for the days spent scrolling. */
function dayGrid(r: WrappedResult) {
  return (ctx: CanvasRenderingContext2D, top: number) => {
    const days = 365;
    const cols = 25;
    const rows = Math.ceil(days / cols);
    const avail = ART_BOTTOM - top - 50;
    const cell = Math.min(INNER / cols, avail / rows);
    if (cell < 6) return;
    const s = cell * 0.78;
    const filled = Math.min(days, r.daysYear);
    for (let i = 0; i < days; i++) {
      const x = L + (i % cols) * cell;
      const y = top + Math.floor(i / cols) * cell;
      roundRect(ctx, x, y, s, s, s * 0.25);
      ctx.fillStyle = i < filled ? STORY.accent : "rgba(242, 241, 236, 0.14)";
      ctx.fill();
    }
    ctx.fillStyle = STORY.muted;
    ctx.font = font(500, 28, "body");
    ctx.fillText(`${fmtNum(filled)} of 365 days`, L, top + rows * cell + 36);
  };
}

/** A messy pile of ad cards, the top one pink. */
function adPile(r: WrappedResult) {
  return (ctx: CanvasRenderingContext2D, top: number) => {
    const cx = L + INNER / 2;
    const cy = top + (ART_BOTTOM - top) / 2 - 10;
    const w = 620;
    const h = 180;
    const angles = [-0.22, 0.16, -0.1, 0.24, -0.3, 0.08, -0.16, 0.12, 0.02];
    angles.forEach((a, i) => {
      const last = i === angles.length - 1;
      ctx.save();
      ctx.translate(cx + (i % 3 - 1) * 26, cy + (i % 2 ? 14 : -14));
      ctx.rotate(a);
      roundRect(ctx, -w / 2, -h / 2, w, h, 22);
      ctx.fillStyle = last ? STORY.accent : `rgba(${i % 2 ? "60, 58, 56" : "44, 42, 40"}, 1)`;
      ctx.fill();
      ctx.strokeStyle = "rgba(6, 6, 6, 0.6)";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = last ? "#060606" : "rgba(242, 241, 236, 0.55)";
      ctx.font = font(700, last ? 40 : 30, last ? "display" : "body");
      ctx.fillText("Sponsored", -w / 2 + 34, -h / 2 + 62);
      ctx.fillStyle = last ? "rgba(6, 6, 6, 0.75)" : "rgba(242, 241, 236, 0.3)";
      roundRect(ctx, -w / 2 + 34, -h / 2 + 92, w * 0.6, 18, 9);
      ctx.fill();
      roundRect(ctx, -w / 2 + 34, -h / 2 + 124, w * 0.4, 18, 9);
      ctx.fill();
      ctx.restore();
    });
    ctx.fillStyle = STORY.muted;
    ctx.font = font(500, 30, "body");
    ctx.textAlign = "center";
    ctx.fillText(`Today's pile: about ${fmtNum(r.adsPerDay)}.`, cx, ART_BOTTOM - 4);
    ctx.textAlign = "left";
  };
}

/* ---------- the final recap card ---------- */

/**
 * The share slide's card: on a pink background, this year's total, then the
 * year in three framed numbers: hours, ads and Big Macs.
 */
export async function drawRecapCard(handle: string, r: WrappedResult): Promise<Blob> {
  await fontsReady();
  const { canvas, ctx } = newCanvas();
  const W = STORY.width;
  const H = STORY.height;
  const INK = "#060606";
  const INK_SOFT = "rgba(6, 6, 6, 0.62)";

  ctx.fillStyle = STORY.accent;
  ctx.fillRect(0, 0, W, H);
  const shade = ctx.createRadialGradient(W * 0.1, H * 0.95, 0, W * 0.1, H * 0.95, W * 1.2);
  shade.addColorStop(0, "rgba(6, 6, 6, 0.28)");
  shade.addColorStop(1, "rgba(6, 6, 6, 0)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = "alphabetic";

  await drawHeader(ctx, INK, INK_SOFT);

  ctx.fillStyle = INK;
  fitFont(ctx, `@${handle}`, 800, 60, 34, INNER, "display");
  ctx.fillText(`@${handle}`, L, 420);

  // The total.
  ctx.fillStyle = INK_SOFT;
  ctx.font = font(600, 40, "body");
  ctx.fillText(`Big tech made this off me in ${WRAPPED_YEAR}:`, L, 510);
  ctx.fillStyle = INK;
  fitFont(ctx, fmtMoney(r.total), 800, 250, 120, INNER, "display");
  ctx.fillText(fmtMoney(r.total), L - 6, 720);
  ctx.fillStyle = INK_SOFT;
  ctx.font = font(600, 38, "body");
  ctx.fillText(`And ${fmtMoney(r.lifetime)} since ${r.sinceYear}. I got $0.`, L, 790);

  ctx.fillStyle = "rgba(6, 6, 6, 0.2)";
  ctx.fillRect(L, 850, INNER, 3);

  // Three framed numbers.
  const stats: Array<{ num: string; text: string; note: string }> = [
    {
      num: fmtNum(r.hoursYear),
      text: "hours of free labour",
      note: `${fmtNum(r.daysYear)} full days of scrolling, unpaid.`,
    },
    {
      num: fmtNum(r.adsYear),
      text: "ads I never asked for",
      note: `About ${fmtNum(r.adsPerDay)} a day, picked using my data.`,
    },
    (() => {
      const pick = pickHoursSwap(r.hoursYear, handle);
      return { num: fmtNum(pick.count), text: pick.text, note: pick.swap.note };
    })(),
  ];
  stats.forEach((st, idx) => {
    const y = 960 + idx * 215;
    ctx.fillStyle = INK;
    fitFont(ctx, st.num, 800, 96, 60, INNER, "display");
    ctx.fillText(st.num, L, y);
    ctx.fillStyle = INK;
    fitFont(ctx, st.text, 700, 44, 30, INNER, "display");
    ctx.fillText(st.text, L, y + 58);
    ctx.fillStyle = INK_SOFT;
    ctx.font = font(500, 30, "body");
    ctx.fillText(st.note, L, y + 102);
  });

  drawFooter(ctx, INK, INK_SOFT);
  return toBlob(canvas);
}

/* ---------- specs per slide ---------- */

export const bigMacWord = (n: number) => (n === 1 ? "Big Mac" : "Big Macs");

export const BIG_MAC_SRC = `At $${BIG_MAC_USD.toFixed(2)} a Big Mac, the US price in The Economist's Big Mac index (July 2026).`;

/** One card per story slide, so any slide can be shared on its own. */
export function slideSpec(key: string, r: WrappedResult): CardSpec | null {
  switch (key) {
    case "reveal":
      return {
        lead: "This year, big tech made",
        big: fmtMoney(r.total),
        line: "off my data.",
        sub: "I got a feed.",
        extra: themVsMe(r),
      };
    case "bigmac":
      return {
        lead: `Big tech made ${fmtMoney(r.total)} off my data this year. That's`,
        big: fmtNum(r.bigMacs),
        line: `${bigMacWord(r.bigMacs)}.`,
        sub: "They ate well. I got the ads.",
        src: BIG_MAC_SRC,
        extra: burgerGrid(r.bigMacs),
      };
    case "lifetime":
      return {
        lead: `Since ${r.sinceYear}, big tech has made`,
        big: fmtMoney(r.lifetime),
        line: "off me.",
        sub: "I never saw a cent of it.",
        extra: yearBars(r),
      };
    case "top":
      return {
        lead: "The app that made the most off me:",
        big: r.topApp.name,
        sub: `${fmtMoney(r.topApp.value)} of my ${fmtMoney(r.total)} this year.`,
        extra: appBars(r),
      };
    case "hours":
      return {
        lead: "I scrolled for",
        big: fmtNum(r.hoursYear),
        line: "hours this year.",
        sub: `That's ${fmtNum(r.daysYear)} full days, or about ${fmtNum(Math.max(1, Math.round(r.hoursYear / 2)))} movies.`,
        extra: dayGrid(r),
      };
    case "ads":
      return {
        lead: "This year I saw about",
        big: fmtNum(r.adsYear),
        line: "ads.",
        sub: `Around ${fmtNum(r.adsPerDay)} a day, most picked using my data.`,
        extra: adPile(r),
      };
    case "type":
      return {
        lead: `My ${WRAPPED_YEAR} type:`,
        big: r.persona.name,
        line: `\u201c${r.persona.line}\u201d`,
        lineSize: 56,
        lineRole: "body",
        sub: `${fmtNum(r.hoursPerDay)} hours a day. Top app: ${r.topApp.name}.`,
      };
    default:
      return null;
  }
}

/** The main card, shared from the last slide: the year's recap. */
export function drawWrappedCard(handle: string, r: WrappedResult): Promise<Blob> {
  return drawRecapCard(handle, r);
}
