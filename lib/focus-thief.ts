/**
 * "How much focus did your phone steal this year?": every figure here comes
 * from a published source, listed in FOCUS_SOURCES and shown on the page.
 */

/**
 * The slider counts the notifications that actually pull you off what you're
 * doing, which only the user can know. It starts at 8, a stated starting
 * point and not a statistic, so the page asks people to move it.
 */
export const DEFAULT_PINGS = 8;
export const MIN_PINGS = 0;
export const MAX_PINGS = 60;

/**
 * Context only, never used in the maths: participants received 63.5
 * notifications a day on average. Pielot, Church & de Oliveira, "An in-situ
 * study of mobile phone notifications", MobileHCI 2014 (15 Android users, one
 * week of logging).
 */
export const STUDY_NOTIFICATIONS_PER_DAY = 63.5;

/**
 * Times the average American checks their phone a day in 2024: 205.
 * Reviews.org survey of 1,000 US adults, January 2025.
 */
export const DEFAULT_PICKUPS = 205;
export const MIN_PICKUPS = 0;
export const MAX_PICKUPS = 400;

/**
 * Average time to get back to the original task after an interruption:
 * 23 minutes 15 seconds. Gloria Mark (UC Irvine), Fast Company, 2008.
 */
export const RECOVERY_MINUTES = 23.25;

/** Waking minutes a day, assuming 8 hours of sleep a night. */
export const WAKING_MINUTES = 16 * 60;

/**
 * Lord of the Rings extended editions, all three films: 11 hours 26 minutes
 * (686 minutes). Wikipedia, The Lord of the Rings (film series).
 */
export const LOTR_EXTENDED_MINUTES = 686;

export const DAYS_PER_YEAR = 365;
export const MAX_SHARE_DAYS = Math.floor((WAKING_MINUTES * DAYS_PER_YEAR) / 1440); // 243

export type FocusType = { name: string; line: string };

export function focusType(pings: number): FocusType {
  if (pings <= 2)
    return { name: "Monk Mode", line: "Your phone is a very expensive paperweight. Respect." };
  if (pings <= 6)
    return { name: "Do Not Disturb Diplomat", line: "A few apps still get through. You let them in on purpose." };
  if (pings <= 15)
    return { name: "Group Chat Hostage", line: "Someone sent a meme. Then eleven people reacted to it." };
  if (pings <= 30)
    return { name: "Notification Piñata", line: "Every app gets a swing at you, and they all hit." };
  return { name: "Human Lock Screen", line: "At this point the phone is using you." };
}

export type FocusResult = {
  pings: number;
  pickups: number;
  pingsYear: number;
  pickupsYear: number;
  /** Minutes awake between pings, Infinity when there are none */
  pingGap: number;
  /** Minutes awake between pickups, Infinity when there are none */
  pickupGap: number;
  /** Minutes a day spent getting back on track, capped at waking minutes */
  recoveryPerDay: number;
  capped: boolean;
  /** Days (24h) of focus lost over a year */
  focusDays: number;
  /** Whole days, for the share link */
  shareDays: number;
  lotrTimes: number;
  type: FocusType;
};

export function computeFocus(pings: number, pickups: number): FocusResult {
  const raw = pings * RECOVERY_MINUTES;
  const recoveryPerDay = Math.min(raw, WAKING_MINUTES);
  const focusDays = (recoveryPerDay * DAYS_PER_YEAR) / 1440;
  return {
    pings,
    pickups,
    pingsYear: pings * DAYS_PER_YEAR,
    pickupsYear: pickups * DAYS_PER_YEAR,
    pingGap: pings > 0 ? WAKING_MINUTES / pings : Infinity,
    pickupGap: pickups > 0 ? WAKING_MINUTES / pickups : Infinity,
    recoveryPerDay,
    capped: raw >= WAKING_MINUTES,
    focusDays,
    shareDays: Math.min(Math.max(Math.round(focusDays), 0), MAX_SHARE_DAYS),
    lotrTimes: Math.floor((recoveryPerDay * DAYS_PER_YEAR) / LOTR_EXTENDED_MINUTES),
    type: focusType(pings),
  };
}

/**
 * One waking day as 16 rows of 60 minutes. Pings are spread evenly; each
 * minute is 2 (ping), 1 (getting back on track) or 0 (clear focus).
 */
export function dayMinutes(pings: number): Uint8Array {
  const m = new Uint8Array(WAKING_MINUTES);
  if (pings <= 0) return m;
  const gap = WAKING_MINUTES / pings;
  for (let k = 0; k < pings; k++) {
    const start = Math.floor(k * gap + gap / 2);
    for (let t = start; t < Math.min(start + Math.round(RECOVERY_MINUTES), WAKING_MINUTES); t++) {
      if (m[t] === 0) m[t] = 1;
    }
    if (start < WAKING_MINUTES) m[start] = 2;
  }
  return m;
}

export function fmtInt(n: number): string {
  return Math.round(n).toLocaleString("en-US");
}

export function fmtGap(min: number): string {
  if (!Number.isFinite(min)) return "never";
  if (min < 1) return `${Math.round(min * 60)} seconds`;
  if (min < 60) {
    const r = Math.round(min);
    return `${r} ${r === 1 ? "minute" : "minutes"}`;
  }
  const h = min / 60;
  return `${h.toFixed(1).replace(/\.0$/, "")} hours`;
}

export function dayWord(n: number): string {
  return n === 1 ? "day" : "days";
}

export function sharePath(r: FocusResult): string {
  return `/focus-thief/s/${r.shareDays}`;
}

export function shareTitle(days: number | string): string {
  return `My phone stole ${days} ${String(days) === "1" ? "day" : "days"} of focus this year. How about yours?`;
}

export const FOCUS_SOURCES: Array<{ label: string; href: string }> = [
  {
    label:
      "23 minutes 15 seconds, on average, to get back to a task after an interruption: Gloria Mark (UC Irvine), interviewed in Fast Company, 2008",
    href: "https://www.fastcompany.com/944128/worker-interrupted-cost-task-switching",
  },
  {
    label:
      "The research behind it: Mark, Gudith & Klocke, \"The cost of interrupted work: more speed and stress\", CHI 2008",
    href: "https://dl.acm.org/doi/10.1145/1357054.1357072",
  },
  {
    label:
      "63.5 notifications a day on average across 15 Android users logged for a week: Pielot, Church & de Oliveira, \"An in-situ study of mobile phone notifications\", MobileHCI 2014",
    href: "https://dl.acm.org/doi/10.1145/2628363.2628364",
  },
  {
    label:
      "205 phone checks a day for the average American in 2024: Reviews.org survey of 1,000 US adults",
    href: "https://www.reviews.org/mobile/2025-cell-phone-addiction/",
  },
  {
    label:
      "11 hours 26 minutes for all three Lord of the Rings extended editions: Wikipedia, The Lord of the Rings (film series)",
    href: "https://en.wikipedia.org/wiki/The_Lord_of_the_Rings_(film_series)",
  },
];
