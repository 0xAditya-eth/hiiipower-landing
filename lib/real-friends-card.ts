"use client";

import { STORY, fillCinemaBackground } from "@/lib/story-canvas";
import {
  DUNBAR,
  dotPlan,
  fmtNum,
  type RealFriendsResult,
} from "@/lib/real-friends";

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

/** Largest size (down to min) at which text fits maxWidth; sets ctx.font. */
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

function setSpacing(ctx: CanvasRenderingContext2D, px: number) {
  (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${px}px`;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(" ").filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Grid of dots: the first `bright` lit, the rest dim pink. */
function drawDots(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  total: number,
  bright: number
) {
  if (total <= 0) return;
  // Pick a column count so the grid roughly fills the box.
  const cols = Math.max(1, Math.min(total, Math.round(Math.sqrt((total * w) / h))));
  const rows = Math.ceil(total / cols);
  const step = Math.min(w / cols, h / rows, 90);
  const r = Math.max(2, step * 0.34);
  const gw = step * cols;
  const gh = step * rows;
  const ox = x + (w - gw) / 2 + step / 2;
  const oy = y + (h - gh) / 2 + step / 2;
  for (let i = 0; i < total; i++) {
    const cx = ox + (i % cols) * step;
    const cy = oy + Math.floor(i / cols) * step;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = i < bright ? STORY.fg : "rgba(255, 51, 102, 0.42)";
    ctx.fill();
  }
}

export async function drawRealFriendsCard(
  r: RealFriendsResult,
  handle: string,
  platform: string | null
): Promise<Blob> {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }
  const W = STORY.width;
  const H = STORY.height;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no canvas");

  fillCinemaBackground(ctx, W, H);
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  // Kicker
  ctx.fillStyle = STORY.muted;
  ctx.font = font(600, 30, "body");
  setSpacing(ctx, 6);
  const who = handle ? `@${handle}` : "MY FEED";
  ctx.fillText(
    `${who.toUpperCase()}${platform ? ` · ${platform.toUpperCase()}` : ""}`,
    W / 2,
    170
  );
  setSpacing(ctx, 0);

  // Big number
  const zero = r.strangerPct === 0;
  ctx.fillStyle = STORY.accent;
  const big = `${r.strangerPct}%`;
  fitFont(ctx, big, 800, zero ? 260 : 300, 160, W - 160, "display");
  ctx.fillText(big, W / 2, 470);

  ctx.fillStyle = STORY.fg;
  ctx.font = font(700, 62, "display");
  ctx.fillText("of my feed is strangers.", W / 2, 565);

  ctx.fillStyle = STORY.muted;
  ctx.font = font(500, 38, "body");
  ctx.fillText(
    `My brain can keep up with ${DUNBAR}. I follow ${fmtNum(r.following)}.`,
    W / 2,
    640
  );

  // Dot field
  const plan = dotPlan(r.following, 1500);
  drawDots(ctx, 90, 700, W - 180, 760, plan.total, plan.bright);

  ctx.fillStyle = STORY.muted;
  ctx.font = font(500, 28, "body");
  const legend =
    plan.perDot === 1
      ? "1 dot = 1 account · white = the 150 your brain can hold"
      : `1 dot ≈ ${fmtNum(Math.round(plan.perDot))} accounts · white = the 150 your brain can hold`;
  ctx.fillText(legend, W / 2, 1505);

  // Type
  ctx.fillStyle = STORY.fg;
  fitFont(ctx, r.type.name, 800, 76, 48, W - 180, "display");
  ctx.fillText(r.type.name, W / 2, 1610);

  ctx.fillStyle = "rgba(242, 241, 236, 0.72)";
  ctx.font = font(500, 34, "body");
  const lines = wrap(ctx, r.type.line, W - 220).slice(0, 3);
  lines.forEach((l, i) => ctx.fillText(l, W / 2, 1668 + i * 46));

  // Footer
  ctx.fillStyle = STORY.accent;
  ctx.font = font(700, 34, "display");
  ctx.fillText("How many of yours do you know?", W / 2, 1830);
  ctx.fillStyle = STORY.muted;
  ctx.font = font(600, 30, "body");
  setSpacing(ctx, 2);
  ctx.fillText("hiiipower.app/real-friends", W / 2, 1878);
  setSpacing(ctx, 0);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), "image/png")
  );
}
