"use client";

import { fillCinemaBackground, STORY, storyFont } from "@/lib/story-canvas";
import { fmtInt, fmtYears, yearWord, type LifeResult } from "@/lib/life-on-phone";

export const GRID_COLUMNS = 24;

function fitText(ctx: CanvasRenderingContext2D, text: string, font: (size: number) => string, start: number, maxWidth: number) {
  let size = start;
  ctx.font = font(size);
  while (ctx.measureText(text).width > maxWidth && size > 20) {
    size -= 4;
    ctx.font = font(size);
  }
  return size;
}

/** 1080x1920 story card: big number, the life-in-months grid, hiiipower.app. */
export async function drawLifeCard(r: LifeResult): Promise<Blob> {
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
  const pad = 110;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  ctx.fillStyle = STORY.muted;
  ctx.font = storyFont("600", 30, "body");
  ctx.fillText("MY LIFE ON MY PHONE", W / 2, 190);

  ctx.fillStyle = STORY.fg;
  ctx.font = storyFont("700", 56);
  ctx.fillText("I'll spend about", W / 2, 300);

  const big = `${fmtYears(r.phoneYears)} ${yearWord(r.phoneYears)}`;
  ctx.fillStyle = STORY.accent;
  fitText(ctx, big, (s) => storyFont("800", s), 220, W - pad * 2);
  ctx.fillText(big, W / 2, 510);

  ctx.fillStyle = STORY.fg;
  ctx.font = storyFont("700", 52);
  ctx.fillText("of my remaining life", W / 2, 600);
  ctx.fillText("looking at my phone.", W / 2, 668);

  // Life in months grid
  const months = r.remainingMonths;
  const phone = r.phoneMonths;
  const rows = Math.ceil(months / GRID_COLUMNS);
  const gridTop = 760;
  const gridMaxH = 760;
  const cell = Math.min((W - pad * 2) / GRID_COLUMNS, gridMaxH / rows);
  const dot = cell * 0.72;
  const gridW = cell * GRID_COLUMNS;
  const left = (W - gridW) / 2;
  for (let i = 0; i < months; i++) {
    const col = i % GRID_COLUMNS;
    const row = Math.floor(i / GRID_COLUMNS);
    const x = left + col * cell + cell / 2;
    const y = gridTop + row * cell + cell / 2;
    ctx.beginPath();
    ctx.arc(x, y, dot / 2, 0, Math.PI * 2);
    ctx.fillStyle = i >= months - phone ? STORY.accent : "rgba(242, 241, 236, 0.16)";
    ctx.fill();
  }
  const gridBottom = gridTop + rows * cell;

  ctx.fillStyle = STORY.muted;
  ctx.font = storyFont("500", 30, "body");
  ctx.fillText(
    `Every dot is a month I have left. Pink is my phone.`,
    W / 2,
    gridBottom + 64
  );

  ctx.fillStyle = STORY.fg;
  ctx.font = storyFont("600", 38, "body");
  const wake = `${Math.round(r.wakingShare * 100)}% of my waking hours.`;
  ctx.fillText(wake, W / 2, gridBottom + 140);
  if (r.moonTrips >= 1) {
    ctx.fillText(
      `Enough to fly to the Moon and back ${fmtInt(r.moonTrips)} ${r.moonTrips === 1 ? "time" : "times"}.`,
      W / 2,
      gridBottom + 196
    );
  }

  ctx.fillStyle = STORY.fg;
  ctx.font = storyFont("800", 44);
  ctx.fillText("hiiipower.app", W / 2, STORY.height - 120);
  ctx.fillStyle = STORY.muted;
  ctx.font = storyFont("500", 28, "body");
  ctx.fillText("Work out yours at hiiipower.app/life-on-phone", W / 2, STORY.height - 70);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), "image/png")
  );
}
