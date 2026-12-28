"use client";

import { fillCinemaBackground, STORY, storyFont } from "@/lib/story-canvas";
import { dayMinutes, dayWord, fmtGap, fmtInt, type FocusResult } from "@/lib/focus-thief";

function fitText(ctx: CanvasRenderingContext2D, text: string, font: (size: number) => string, start: number, maxWidth: number) {
  let size = start;
  ctx.font = font(size);
  while (ctx.measureText(text).width > maxWidth && size > 20) {
    size -= 4;
    ctx.font = font(size);
  }
  return size;
}

/** 1080x1920 story card: days lost, the waking-day grid, type label. */
export async function drawFocusCard(r: FocusResult): Promise<Blob> {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }
  const canvas = document.createElement("canvas");
  canvas.width = STORY.width;
  canvas.height = STORY.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no canvas");

  fillCinemaBackground(ctx);
  const W = STORY.width;
  const pad = 100;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  ctx.fillStyle = STORY.muted;
  ctx.font = storyFont("600", 30, "body");
  ctx.fillText("MY FOCUS THIEF REPORT", W / 2, 170);

  ctx.fillStyle = STORY.fg;
  ctx.font = storyFont("700", 56);
  ctx.fillText("My phone stole up to", W / 2, 280);

  const days = Math.round(r.focusDays);
  const big = `${fmtInt(days)} ${dayWord(days)}`;
  ctx.fillStyle = STORY.accent;
  fitText(ctx, big, (s) => storyFont("800", s), 220, W - pad * 2);
  ctx.fillText(big, W / 2, 490);

  ctx.fillStyle = STORY.fg;
  ctx.font = storyFont("700", 52);
  ctx.fillText("of my focus this year.", W / 2, 580);

  ctx.fillStyle = STORY.muted;
  ctx.font = storyFont("500", 32, "body");
  ctx.fillText(
    r.pings > 0 ? `Pulled off task every ${fmtGap(r.pingGap)}. Getting back takes 23 minutes.` : "Zero pings. Total focus.",
    W / 2,
    650
  );

  // Waking day: 16 rows x 60 minutes
  const cols = 60;
  const rows = 16;
  const top = 720;
  const cell = (W - pad * 2) / cols;
  const left = pad;
  const mins = dayMinutes(r.pings);
  for (let i = 0; i < mins.length; i++) {
    const x = left + (i % cols) * cell;
    const y = top + Math.floor(i / cols) * cell * 1.6;
    const v = mins[i];
    ctx.fillStyle = v === 2 ? STORY.accent : v === 1 ? "rgba(255, 51, 102, 0.32)" : "rgba(242, 241, 236, 0.14)";
    ctx.fillRect(x + 1, y, cell - 2, cell * 1.6 - 4);
  }
  const bottom = top + rows * cell * 1.6;
  ctx.fillStyle = STORY.muted;
  ctx.font = storyFont("500", 28, "body");
  ctx.fillText("One waking day, minute by minute.", W / 2, bottom + 52);
  ctx.fillText("Pink line: a ping. Pink glow: getting back on track.", W / 2, bottom + 92);

  ctx.fillStyle = STORY.fg;
  ctx.font = storyFont("500", 30, "body");
  ctx.fillText("I'm a", W / 2, bottom + 190);
  ctx.fillStyle = STORY.accent;
  fitText(ctx, r.type.name, (s) => storyFont("800", s), 84, W - pad * 2);
  ctx.fillText(r.type.name, W / 2, bottom + 280);

  ctx.fillStyle = STORY.fg;
  ctx.font = storyFont("600", 34, "body");
  ctx.fillText(`Pulled off task ${fmtInt(r.pingsYear)} times this year.`, W / 2, bottom + 370);

  ctx.fillStyle = STORY.fg;
  ctx.font = storyFont("800", 44);
  ctx.fillText("hiiipower.app", W / 2, STORY.height - 120);
  ctx.fillStyle = STORY.muted;
  ctx.font = storyFont("500", 28, "body");
  ctx.fillText("Work out yours at hiiipower.app/focus-thief", W / 2, STORY.height - 70);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), "image/png")
  );
}
