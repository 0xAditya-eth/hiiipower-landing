"use client";

import { SITE_URL } from "@/lib/seo";
import { fmtMoney, fmtNum, WRAPPED_YEAR, type WrappedResult } from "@/lib/data-wrapped";
import { bigMacWord, drawStoryCard, drawWrappedCard, slideSpec } from "@/lib/wrapped-card";

export function shareText(r: WrappedResult): string {
  return `Big tech made ${fmtMoney(r.total)} off my data in ${WRAPPED_YEAR}. That's ${fmtNum(r.bigMacs)} ${bigMacWord(r.bigMacs)}. I got about ${fmtNum(r.adsYear)} ads.\n\nSee yours:`;
}

export function shareUrl(path: string): string {
  return `${SITE_URL}${path}`;
}

export function postToX(r: WrappedResult, path: string) {
  window.open(
    `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText(r))}&url=${encodeURIComponent(shareUrl(path))}`,
    "_blank",
    "noopener"
  );
}

export function postToThreads(r: WrappedResult, path: string) {
  window.open(
    `https://www.threads.net/intent/post?text=${encodeURIComponent(`${shareText(r)} ${shareUrl(path)}`)}`,
    "_blank",
    "noopener"
  );
}

export async function copyLink(path: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(shareUrl(path));
    return true;
  } catch {
    return false;
  }
}

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Instagram has no web link for posting, so the card goes through the phone's
 * share sheet as an image only (Instagram picks it up for Stories or a post).
 * The link is copied first so it can go on a link sticker. On a computer, or
 * a browser that can't share files, the card is downloaded instead.
 */
export async function shareToInstagram(
  handle: string,
  r: WrappedResult,
  path: string
): Promise<"shared" | "downloaded" | "cancelled"> {
  const blob = await drawWrappedCard(handle, r);
  const name = `data-wrapped-${WRAPPED_YEAR}.png`;
  const file = new File([blob], name, { type: "image/png" });
  await copyLink(path);
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return "shared";
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return "cancelled";
    }
  }
  download(blob, name);
  return "downloaded";
}

/**
 * Phones: opens the share sheet with the 9:16 card (Instagram Stories is in it).
 * Desktop or no file sharing: downloads the card.
 * Returns "shared", "downloaded" or "cancelled".
 */
export async function shareStoryCard(
  handle: string,
  r: WrappedResult,
  path: string
): Promise<"shared" | "downloaded" | "cancelled"> {
  const blob = await drawWrappedCard(handle, r);
  const name = `data-wrapped-${WRAPPED_YEAR}.png`;
  const file = new File([blob], name, { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text: `${shareText(r)} ${shareUrl(path)}` });
      return "shared";
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return "cancelled";
    }
  }
  download(blob, name);
  return "downloaded";
}

/**
 * Shares the card for one story slide (phones: share sheet; desktop: download).
 * Falls back to the main card for a slide that has no card of its own.
 */
export async function shareSlideCard(
  handle: string,
  r: WrappedResult,
  path: string,
  key: string
): Promise<"shared" | "downloaded" | "cancelled"> {
  const spec = slideSpec(key, r);
  const blob = spec ? await drawStoryCard(handle, spec) : await drawWrappedCard(handle, r);
  const name = `data-wrapped-${WRAPPED_YEAR}-${key}.png`;
  const file = new File([blob], name, { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text: `${shareText(r)} ${shareUrl(path)}` });
      return "shared";
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return "cancelled";
    }
  }
  download(blob, name);
  return "downloaded";
}
