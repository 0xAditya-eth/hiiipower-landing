"use client";

import { fillCinemaBackground, STORY, storyFont } from "@/lib/story-canvas";
import type { HumanResult } from "@/lib/human-test";

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(" ");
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

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** 1080x1920 story card: a CAPTCHA box, the human %, the label, the dare. */
export async function drawHumanCard(r: HumanResult): Promise<Blob> {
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
  ctx.fillStyle = STORY.muted;
  ctx.font = storyFont("600", 30, "body");
  ctx.fillText("THE REVERSE CAPTCHA", W / 2, 230);

  // CAPTCHA box
  const boxX = pad;
  const boxY = 300;
  const boxW = W - pad * 2;
  const boxH = 170;
  ctx.fillStyle = "#f2f1ec";
  roundRect(ctx, boxX, boxY, boxW, boxH, 18);
  ctx.fill();
  // checkbox
  const cb = 78;
  const cbX = boxX + 48;
  const cbY = boxY + (boxH - cb) / 2;
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#c9c8c2";
  ctx.lineWidth = 4;
  roundRect(ctx, cbX, cbY, cb, cb, 8);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = r.pct >= 70 ? "#1aa260" : STORY.accent;
  ctx.lineWidth = 12;
  ctx.lineCap = "round";
  ctx.beginPath();
  if (r.pct >= 70) {
    ctx.moveTo(cbX + 16, cbY + 42);
    ctx.lineTo(cbX + 33, cbY + 60);
    ctx.lineTo(cbX + 64, cbY + 20);
  } else {
    ctx.moveTo(cbX + 20, cbY + 20);
    ctx.lineTo(cbX + 58, cbY + 58);
    ctx.moveTo(cbX + 58, cbY + 20);
    ctx.lineTo(cbX + 20, cbY + 58);
  }
  ctx.stroke();
  ctx.textAlign = "left";
  ctx.fillStyle = "#1b1b1b";
  ctx.font = storyFont("600", 46, "body");
  ctx.fillText("I'm not a robot", cbX + cb + 36, boxY + boxH / 2 + 16);
  ctx.textAlign = "center";

  // Big number
  ctx.fillStyle = STORY.accent;
  let big = 330;
  ctx.font = storyFont("800", big);
  while (ctx.measureText(`${r.pct}%`).width > W - pad * 2 && big > 120) {
    big -= 10;
    ctx.font = storyFont("800", big);
  }
  ctx.fillText(`${r.pct}%`, W / 2, 840);
  ctx.fillStyle = STORY.fg;
  let human = 150;
  ctx.font = storyFont("800", human);
  while (ctx.measureText("HUMAN").width > W - pad * 2 && human > 60) {
    human -= 6;
    ctx.font = storyFont("800", human);
  }
  ctx.fillText("HUMAN", W / 2, 1010);

  // Label sticker
  ctx.save();
  ctx.translate(W / 2, 1160);
  ctx.rotate(-0.04);
  ctx.font = storyFont("800", 64);
  const lw = Math.min(ctx.measureText(r.label.name).width + 90, W - 120);
  ctx.fillStyle = STORY.accent;
  roundRect(ctx, -lw / 2, -66, lw, 108, 14);
  ctx.fill();
  ctx.fillStyle = "#060606";
  ctx.fillText(r.label.name, 0, 10);
  ctx.restore();

  ctx.fillStyle = STORY.fg;
  ctx.font = storyFont("500", 44, "body");
  const lines = wrap(ctx, r.label.line, W - pad * 2);
  const shown = lines.slice(0, 2);
  shown.forEach((l, i) => ctx.fillText(l, W / 2, 1300 + i * 58));

  // The funniest giveaway, if there was one.
  if (r.tells[0]) {
    ctx.fillStyle = STORY.accent;
    ctx.font = storyFont("500", 32, "body");
    const tell = wrap(ctx, `The giveaway: ${r.tells[0]}`, W - pad * 2).slice(0, 2);
    tell.forEach((l, i) => ctx.fillText(l, W / 2, 1300 + shown.length * 58 + 20 + i * 44));
  }

  ctx.fillStyle = STORY.muted;
  ctx.font = storyFont("500", 34, "body");
  ctx.fillText("Bots were 51% of web traffic in 2024.", W / 2, 1500);

  ctx.fillStyle = STORY.fg;
  ctx.font = storyFont("700", 64);
  ctx.fillText("Prove you are.", W / 2, 1590);

  ctx.fillStyle = STORY.muted;
  ctx.font = storyFont("600", 36, "body");
  ctx.fillText("hiiipower.app/human-test", W / 2, 1660);

  return await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), "image/png")
  );
}
