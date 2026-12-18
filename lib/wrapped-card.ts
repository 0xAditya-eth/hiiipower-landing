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

/** 1080x1920 story card: handle, total, four facts, footer. */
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
  const cx = W / 2;

  fillCinemaBackground(ctx);
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  ctx.fillStyle = STORY.muted;
  ctx.font = font(600, 30, "body");
  ctx.fillText(`MY ${WRAPPED_YEAR} DATA WRAPPED`, cx, 220);

  ctx.fillStyle = STORY.fg;
  fitFont(ctx, `@${handle}`, 700, 64, 36, W - 160, "display");
  ctx.fillText(`@${handle}`, cx, 310);

  ctx.fillStyle = STORY.fg;
  ctx.font = font(500, 46, "body");
  ctx.fillText("Big tech made", cx, 470);

  ctx.fillStyle = STORY.accent;
  fitFont(ctx, fmtMoney(r.total), 800, 230, 120, W - 120, "display");
  ctx.fillText(fmtMoney(r.total), cx, 705);

  ctx.fillStyle = STORY.fg;
  ctx.font = font(500, 46, "body");
  ctx.fillText(`off me in ${WRAPPED_YEAR}.`, cx, 795);

  const rows: Array<[string, string]> = [
    [`Since ${r.sinceYear}`, fmtMoney(r.lifetime)],
    ["Top app", `${r.topApp.name} · ${fmtMoney(r.topApp.value)}`],
    ["Hours scrolled", fmtNum(r.hoursYear)],
    ["Ads seen", fmtNum(r.adsYear)],
    ["My type", r.persona.name],
  ];
  const left = 120;
  const right = W - 120;
  let y = 960;
  ctx.strokeStyle = "rgba(242, 241, 236, 0.12)";
  ctx.lineWidth = 2;
  for (const [label, value] of rows) {
    ctx.beginPath();
    ctx.moveTo(left, y - 70);
    ctx.lineTo(right, y - 70);
    ctx.stroke();
    ctx.textAlign = "left";
    ctx.fillStyle = STORY.muted;
    ctx.font = font(500, 34, "body");
    ctx.fillText(label, left, y);
    ctx.textAlign = "right";
    ctx.fillStyle = STORY.fg;
    fitFont(ctx, value, 700, 40, 26, right - left - 300, "display");
    ctx.fillText(value, right, y);
    y += 120;
  }

  ctx.textAlign = "center";
  ctx.fillStyle = STORY.fg;
  ctx.font = font(800, 64, "display");
  ctx.fillText("Own your data.", cx, 1610);

  ctx.fillStyle = STORY.muted;
  ctx.font = font(500, 32, "body");
  ctx.fillText("See yours at hiiipower.app/your-worth", cx, 1680);

  const logo = await loadImage("/share/tri-white.png");
  if (logo) {
    const size = 56;
    ctx.globalAlpha = 0.9;
    ctx.drawImage(logo, cx - size / 2, 1750, size, size * (logo.height / logo.width));
    ctx.globalAlpha = 1;
  }

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), "image/png")
  );
}
