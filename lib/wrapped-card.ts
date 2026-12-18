"use client";

import { STORY, fillCinemaBackground } from "@/lib/story-canvas";
import {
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

/**
 * 1080x1920 story card. Everything sits between y 250 and 1700 so Instagram's
 * top bar and reply box don't cover it. Left-aligned poster: handle, the
 * year's total, four stat tiles, the persona as a sticker, then the footer.
 */
export async function drawWrappedCard(
  handle: string,
  r: WrappedResult
): Promise<Blob> {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }
  const canvas = document.createElement("canvas");
  canvas.width = STORY.width;
  canvas.height = STORY.height;
  const ctx = canvas.getContext("2d", { alpha: false })!;
  const W = STORY.width;
  const H = STORY.height;
  const L = 90;
  const R = W - 90;
  const inner = R - L;

  fillCinemaBackground(ctx);
  // A stronger glow behind the number so the card reads as one bold colour.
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

  // Headline.
  ctx.textAlign = "left";
  ctx.fillStyle = STORY.fg;
  fitFont(ctx, `@${handle}`, 700, 58, 34, inner, "display");
  ctx.fillText(`@${handle}`, L, 440);

  ctx.fillStyle = "rgba(242, 241, 236, 0.75)";
  ctx.font = font(500, 48, "body");
  ctx.fillText("Big tech made", L, 530);

  ctx.fillStyle = STORY.accent;
  fitFont(ctx, fmtMoney(r.total), 800, 330, 140, inner, "display");
  ctx.fillText(fmtMoney(r.total), L - 6, 800);

  ctx.fillStyle = "rgba(242, 241, 236, 0.75)";
  ctx.font = font(500, 48, "body");
  ctx.fillText(`off my data in ${WRAPPED_YEAR}.`, L, 885);

  // Four stat tiles.
  const tiles: Array<{ label: string; value: string; accent?: boolean }> = [
    { label: "ADS SEEN", value: fmtNum(r.adsYear), accent: true },
    { label: "HOURS SCROLLED", value: fmtNum(r.hoursYear) },
    { label: "TOP APP", value: r.topApp.name },
    { label: `SINCE ${r.sinceYear}`, value: fmtMoney(r.lifetime) },
  ];
  const gap = 22;
  const tw = (inner - gap) / 2;
  const th = 200;
  const top = 960;
  tiles.forEach((t, idx) => {
    const x = L + (idx % 2) * (tw + gap);
    const y = top + Math.floor(idx / 2) * (th + gap);
    roundRect(ctx, x, y, tw, th, 36);
    ctx.fillStyle = t.accent ? STORY.accent : "rgba(255, 255, 255, 0.07)";
    ctx.fill();
    if (!t.accent) {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.textAlign = "left";
    ctx.fillStyle = t.accent ? "rgba(6, 6, 6, 0.7)" : STORY.muted;
    setSpacing(ctx, 3);
    ctx.font = font(600, 24, "body");
    ctx.fillText(t.label, x + 36, y + 66);
    setSpacing(ctx, 0);
    ctx.fillStyle = t.accent ? STORY.bg : STORY.fg;
    fitFont(ctx, t.value, 800, 76, 40, tw - 72, "display");
    ctx.fillText(t.value, x + 36, y + 160);
  });

  // Persona as a tilted sticker.
  const persona = `I'm ${r.persona.name}`;
  ctx.save();
  ctx.font = font(800, 50, "display");
  fitFont(ctx, persona, 800, 50, 32, inner - 80, "display");
  const pw = ctx.measureText(persona).width + 80;
  const py = 1475;
  ctx.translate(L + pw / 2, py);
  ctx.rotate(-0.035);
  roundRect(ctx, -pw / 2, -55, pw, 110, 55);
  ctx.fillStyle = STORY.fg;
  ctx.fill();
  ctx.fillStyle = STORY.bg;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(persona, 0, 4);
  ctx.restore();
  ctx.textBaseline = "alphabetic";

  // Footer.
  ctx.textAlign = "left";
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
