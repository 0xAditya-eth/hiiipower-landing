import { STORY, fillCinemaBackground, storyFont } from "./story-canvas";

export const MOMENT_PATH = "/real-moment";
export const MOMENT_URL_LABEL = "hiiipower.app/real-moment";
export const CAPTION_MAX = 60;

/** Anything drawImage accepts that also reports its own pixel size. */
export type MomentPhoto = CanvasImageSource & { width: number; height: number };

export type MomentCardInput = {
  photo: MomentPhoto;
  takenAt: Date;
  caption?: string;
};

/** "11:47 AM, Sun 28 Dec" in the visitor's own clock (12h or 24h). */
export function fmtTaken(d: Date): string {
  const time = d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  const date = d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  return `${time}, ${date}`;
}

/** Local calendar day, used for the soft one-shot-a-day rule. */
export function dayKey(d = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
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

/** Shrinks the font until the text fits maxWidth. Returns the size used. */
function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  start: number,
  min: number,
  font: (size: number) => string
): number {
  let size = start;
  ctx.font = font(size);
  while (size > min && ctx.measureText(text).width > maxWidth) {
    size -= 2;
    ctx.font = font(size);
  }
  return size;
}

/** Draws the 1080x1920 polaroid story card onto ctx. */
export function paintMomentCard(ctx: CanvasRenderingContext2D, input: MomentCardInput) {
  const W = STORY.width;
  const H = STORY.height;
  fillCinemaBackground(ctx, W, H);
  ctx.textBaseline = "alphabetic";

  // Top label
  ctx.textAlign = "center";
  ctx.fillStyle = STORY.muted;
  ctx.font = storyFont("600", 30, "body");
  ctx.fillText("ONE SHOT. NO RETAKES.", W / 2, 170);

  // Polaroid frame, tilted a touch
  const frameW = 840;
  const pad = 40;
  const photoW = frameW - pad * 2; // 760
  const photoH = Math.round((photoW * 4) / 3); // 1013
  const bottom = 210;
  const frameH = pad + photoH + bottom;
  const fx = (W - frameW) / 2;
  const fy = 250;

  ctx.save();
  ctx.translate(W / 2, fy + frameH / 2);
  ctx.rotate((-1.6 * Math.PI) / 180);
  ctx.translate(-W / 2, -(fy + frameH / 2));

  ctx.shadowColor = "rgba(0,0,0,0.6)";
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 24;
  ctx.fillStyle = STORY.fg;
  roundRect(ctx, fx, fy, frameW, frameH, 10);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // Photo, cover-cropped to 3:4
  const px = fx + pad;
  const py = fy + pad;
  const src = input.photo;
  const sRatio = src.width / src.height;
  const dRatio = photoW / photoH;
  let sw = src.width;
  let sh = src.height;
  let sx = 0;
  let sy = 0;
  if (sRatio > dRatio) {
    sw = src.height * dRatio;
    sx = (src.width - sw) / 2;
  } else {
    sh = src.width / dRatio;
    sy = (src.height - sh) / 2;
  }
  ctx.fillStyle = "#111";
  ctx.fillRect(px, py, photoW, photoH);
  ctx.drawImage(src, sx, sy, sw, sh, px, py, photoW, photoH);

  // Caption + time on the polaroid's bottom strip
  const caption = (input.caption ?? "").trim().slice(0, CAPTION_MAX);
  const taken = fmtTaken(input.takenAt);
  const stripTop = py + photoH;
  ctx.textAlign = "left";
  if (caption) {
    ctx.fillStyle = "#121212";
    fitText(ctx, caption, photoW, 46, 26, (s) => storyFont("700", s, "body"));
    ctx.fillText(caption, px, stripTop + 88);
    ctx.fillStyle = "#6f6e69";
    ctx.font = storyFont("500", 30, "body");
    ctx.fillText(taken, px, stripTop + 146);
  } else {
    ctx.fillStyle = "#121212";
    fitText(ctx, taken, photoW, 50, 28, (s) => storyFont("700", s, "body"));
    ctx.fillText(taken, px, stripTop + 118);
  }
  ctx.restore();

  // Stamp over the photo's lower right corner
  const stampText = "SHOT LIVE · NO RETAKES · NO FILTERS";
  ctx.save();
  fitText(ctx, stampText, 600, 34, 20, (s) => storyFont("700", s, "body"));
  const tw = ctx.measureText(stampText).width;
  const sWd = tw + 56;
  const sHt = 72;
  ctx.translate(W / 2 + 30, fy + pad + photoH - 80);
  ctx.rotate((-6 * Math.PI) / 180);
  ctx.fillStyle = "rgba(6,6,6,0.55)";
  roundRect(ctx, -sWd / 2, -sHt / 2, sWd, sHt, 8);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = STORY.accent;
  roundRect(ctx, -sWd / 2, -sHt / 2, sWd, sHt, 8);
  ctx.stroke();
  ctx.fillStyle = STORY.accent;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(stampText, 0, 2);
  ctx.restore();

  // Footer
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = STORY.fg;
  fitText(ctx, "Your turn. One shot.", 940, 72, 40, (s) => storyFont("800", s, "display"));
  ctx.fillText("Your turn. One shot.", W / 2, 1680);
  ctx.fillStyle = STORY.accent;
  ctx.font = storyFont("600", 40, "body");
  ctx.fillText(MOMENT_URL_LABEL, W / 2, 1756);
}

/** Browser: draws the card and returns it as a PNG blob. */
export function drawMomentCard(canvas: HTMLCanvasElement, input: MomentCardInput): Promise<Blob> {
  canvas.width = STORY.width;
  canvas.height = STORY.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return Promise.reject(new Error("no canvas"));
  paintMomentCard(ctx, input);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), "image/png")
  );
}
