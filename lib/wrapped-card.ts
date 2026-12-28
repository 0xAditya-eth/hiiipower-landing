"use client";

import { STORY, fillCinemaBackground } from "@/lib/story-canvas";
import {
  BIG_MAC_USD,
  WRAPPED_YEAR,
  fmtMoney,
  fmtNum,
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
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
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
  /** Lighter sentence under that. */
  sub?: string;
  /** Source line, small. */
  src?: string;
  /** Up to two stat tiles above the footer. */
  tiles?: Array<{ label: string; value: string }>;
};

const L = 90;
const R = STORY.width - 90;
const INNER = R - L;

/**
 * 1080x1920 story card. Everything sits between y 250 and 1700 so Instagram's
 * top bar and reply box don't cover it.
 */
export async function drawStoryCard(handle: string, spec: CardSpec): Promise<Blob> {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }
  const canvas = document.createElement("canvas");
  canvas.width = STORY.width;
  canvas.height = STORY.height;
  const ctx = canvas.getContext("2d", { alpha: false })!;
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

  // Header: logo + name, year label on the right.
  const logo = await loadImage("/share/tri-white.png");
  let nameX = L;
  if (logo) {
    const size = 44;
    ctx.drawImage(logo, L, 262, size, size * (logo.height / logo.width));
    nameX = L + size + 16;
  }
  ctx.textAlign = "left";
  ctx.fillStyle = STORY.fg;
  ctx.font = font(700, 32, "display");
  ctx.fillText("HiiiPower", nameX, 300);
  ctx.textAlign = "right";
  ctx.fillStyle = STORY.muted;
  setSpacing(ctx, 4);
  ctx.font = font(600, 26, "body");
  ctx.fillText(`${WRAPPED_YEAR} DATA WRAPPED`, R, 298);
  setSpacing(ctx, 0);
  ctx.textAlign = "left";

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
    ctx.font = font(800, 76, "display");
    y += 30;
    for (const ln of wrap(ctx, spec.line, INNER)) {
      y += 70;
      ctx.fillText(ln, L, y);
      y += 14;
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

  // Stat tiles.
  const tiles = (spec.tiles ?? []).slice(0, 2);
  if (tiles.length) {
    const gap = 20;
    const tw = tiles.length === 1 ? INNER : (INNER - gap) / 2;
    const top = 1340;
    tiles.forEach((t, idx) => {
      const x = L + idx * (tw + gap);
      roundRect(ctx, x, top, tw, 170, 32);
      ctx.fillStyle = "rgba(255, 255, 255, 0.07)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = STORY.muted;
      setSpacing(ctx, 3);
      ctx.font = font(600, 22, "body");
      ctx.fillText(t.label.toUpperCase(), x + 30, top + 56);
      setSpacing(ctx, 0);
      ctx.fillStyle = STORY.fg;
      fitFont(ctx, t.value, 800, 56, 32, tw - 60, "display");
      ctx.fillText(t.value, x + 30, top + 132);
    });
  }

  // Footer.
  ctx.fillStyle = STORY.fg;
  ctx.font = font(800, 52, "display");
  ctx.fillText("Own your data.", L, 1625);
  ctx.fillStyle = STORY.muted;
  ctx.font = font(500, 30, "body");
  ctx.fillText("See yours at hiiipower.app/your-worth", L, 1680);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), "image/png")
  );
}

export const bigMacWord = (n: number) => (n === 1 ? "Big Mac" : "Big Macs");

export const BIG_MAC_SRC = `At $${BIG_MAC_USD.toFixed(2)} a Big Mac, the US price in The Economist's Big Mac index (July 2026).`;

/** The main card: this year's total in Big Macs. */
export function bigMacSpec(r: WrappedResult): CardSpec {
  return {
    lead: `Big tech made ${fmtMoney(r.total)} off my data this year. That's`,
    big: fmtNum(r.bigMacs),
    line: `${bigMacWord(r.bigMacs)}.`,
    sub: "Big tech ate well. I got the ads.",
    src: BIG_MAC_SRC,
    tiles: [
      { label: "Ads seen", value: fmtNum(r.adsYear) },
      { label: `Since ${r.sinceYear}`, value: fmtMoney(r.lifetime) },
    ],
  };
}

/** One card per story slide, so any slide can be shared on its own. */
export function slideSpec(key: string, r: WrappedResult): CardSpec | null {
  switch (key) {
    case "reveal":
      return {
        lead: "This year, big tech made",
        big: fmtMoney(r.total),
        line: "off my data.",
        sub: "I got a feed.",
      };
    case "bigmac":
      return bigMacSpec(r);
    case "lifetime":
      return {
        lead: `Since ${r.sinceYear}, big tech has made`,
        big: fmtMoney(r.lifetime),
        line: "off me.",
        sub: "I never saw a cent of it.",
      };
    case "top":
      return {
        lead: `${r.topApp.name} made the most off me this year.`,
        big: fmtMoney(r.topApp.value),
        line: `That's ${r.topApp.share}% of my total.`,
      };
    case "hours":
      return {
        lead: "I scrolled for",
        big: fmtNum(r.hoursYear),
        line: "hours this year.",
        sub: `That's ${fmtNum(r.daysYear)} full days.`,
      };
    case "ads":
      return {
        lead: "This year I saw about",
        big: fmtNum(r.adsYear),
        line: "ads.",
        sub: `Around ${fmtNum(r.adsPerDay)} a day, most picked using my data.`,
      };
    case "type":
      return {
        lead: "My type this year:",
        big: r.persona.name,
        sub: r.persona.line,
      };
    default:
      return null;
  }
}

export function drawWrappedCard(handle: string, r: WrappedResult): Promise<Blob> {
  return drawStoryCard(handle, bigMacSpec(r));
}
