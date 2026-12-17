/**
 * "Your 2026 Data Wrapped": the estimate behind /your-worth and the shared
 * result pages at /wrapped/<handle>/<code>.
 *
 * Nothing is stored. A result is fully described by its inputs (region plus
 * apps and hours a day), which are packed into the short <code> segment of
 * the share link, so any page or OG image can rebuild it.
 *
 * How a dollar figure is made, per app:
 *   yearly ad revenue per user (company filings where they exist)
 *   x region factor (Snap's Q3 2026 regional ARPU / its global ARPU)
 *   x how heavy a user you are (your hours / a typical user's hours),
 *     kept between 0.25x and 3x so a guess can't run away.
 * Meta reports one figure per person across Facebook, Instagram, WhatsApp
 * and Threads, so those apps share one Meta pot, split by your hours.
 * WhatsApp hours count a quarter as much, since it shows few ads.
 * Sources are listed in WRAPPED_SOURCES and shown on the page.
 */

export const WRAPPED_YEAR = 2026;
const DAYS_IN_YEAR = 365;

export type RegionCode = "n" | "e" | "w";

/** Snap Q3 2026 ARPU: global $3.48, North America $11.07, Europe $3.69, Rest of World $1.13. */
export const REGIONS: Array<{ code: RegionCode; label: string; factor: number }> = [
  { code: "n", label: "US & Canada", factor: 11.07 / 3.48 },
  { code: "e", label: "Europe", factor: 3.69 / 3.48 },
  { code: "w", label: "Rest of the world", factor: 1.13 / 3.48 },
];

export type AppId =
  | "instagram"
  | "facebook"
  | "whatsapp"
  | "threads"
  | "youtube"
  | "tiktok"
  | "x"
  | "snapchat"
  | "reddit"
  | "pinterest";

type AppDef = {
  id: AppId;
  /** One letter used in share links. Never change an existing letter. */
  code: string;
  name: string;
  /** Apps in the Meta pot share META_YEARLY_PER_PERSON, weighted by this. */
  metaWeight?: number;
  /** Global yearly revenue per user in USD (non-Meta apps). */
  yearlyPerUser?: number;
  /** A typical user's hours a day in the app. */
  typicalHours?: number;
  /** Rough ads seen per hour of use. */
  adsPerHour: number;
};

/** Meta Q3 2026: $63,061M ad revenue / 3.64B daily active people, x 4 quarters. */
const META_YEARLY_PER_PERSON = (63061 / 3640) * 4;
/** Facebook ~0.66h + Instagram ~0.53h + a quarter of WhatsApp's ~0.57h a day (data.ai via DataReportal). */
const META_TYPICAL_HOURS = 1.35;

export const APPS: AppDef[] = [
  { id: "instagram", code: "i", name: "Instagram", metaWeight: 1, adsPerHour: 60 },
  { id: "youtube", code: "y", name: "YouTube", yearlyPerUser: (11.2 * 4) / 2.5, typicalHours: 0.94, adsPerHour: 20 },
  { id: "whatsapp", code: "a", name: "WhatsApp", metaWeight: 0.25, adsPerHour: 2 },
  { id: "facebook", code: "f", name: "Facebook", metaWeight: 1, adsPerHour: 60 },
  { id: "x", code: "x", name: "X", yearlyPerUser: 2.9 / 0.6, typicalHours: 0.5, adsPerHour: 40 },
  { id: "threads", code: "t", name: "Threads", metaWeight: 1, adsPerHour: 40 },
  { id: "tiktok", code: "k", name: "TikTok", yearlyPerUser: 32.4 / 1.59, typicalHours: 1.13, adsPerHour: 60 },
  { id: "snapchat", code: "s", name: "Snapchat", yearlyPerUser: 3.48 * 4, typicalHours: 0.5, adsPerHour: 30 },
  { id: "reddit", code: "r", name: "Reddit", yearlyPerUser: 6.87 * 4, typicalHours: 0.5, adsPerHour: 30 },
  { id: "pinterest", code: "p", name: "Pinterest", yearlyPerUser: (1174 / 661) * 4, typicalHours: 0.5, adsPerHour: 40 },
];

/** Hour choices a day, with the single character each uses in share links. */
export const HOUR_OPTIONS: Array<{ hours: number; char: string; label: string }> = [
  { hours: 0.5, char: "h", label: "30m" },
  { hours: 1, char: "1", label: "1h" },
  { hours: 2, char: "2", label: "2h" },
  { hours: 3, char: "3", label: "3h" },
  { hours: 4, char: "4", label: "4h" },
  { hours: 6, char: "6", label: "5h+" },
];

export type WrappedInput = {
  region: RegionCode;
  /** Hours a day per app; only ticked apps appear. */
  apps: Partial<Record<AppId, number>>;
};

export type Persona = { name: string; line: string };

export type WrappedResult = {
  total: number;
  perApp: Array<{ id: AppId; name: string; value: number; hours: number }>;
  topApp: { id: AppId; name: string; value: number; share: number };
  hoursPerDay: number;
  hoursYear: number;
  daysYear: number;
  adsYear: number;
  adsPerDay: number;
  persona: Persona;
};

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export function regionFactor(code: RegionCode): number {
  return REGIONS.find((r) => r.code === code)?.factor ?? REGIONS[2].factor;
}

function personaFor(totalHours: number, top: AppId): Persona {
  if (totalHours >= 7) {
    return {
      name: "The 2 AM Scroller",
      line: "You said one more at midnight. It was 2 AM.",
    };
  }
  if (totalHours < 1.5) {
    return {
      name: "The Ghost",
      line: "You open it, see nothing new, close it. The algorithm still can't work you out.",
    };
  }
  switch (top) {
    case "instagram":
    case "tiktok":
      return {
        name: "The Reel Loop",
        line: "You laughed at a video, swiped, and forgot it by the next one.",
      };
    case "youtube":
      return {
        name: "The Rabbit Hole Diver",
        line: "Started on a recipe. Ended on how submarines get their mail.",
      };
    case "x":
    case "threads":
    case "reddit":
      return {
        name: "The Comment Section Regular",
        line: "You skip the post and go straight to the replies.",
      };
    case "facebook":
      return {
        name: "The Family Group Lurker",
        line: "You've seen every good morning flower. You've replied to none.",
      };
    case "whatsapp":
      return {
        name: "The Group Chat Admin",
        line: "Twelve groups, three muted, one you still can't explain.",
      };
    case "snapchat":
      return {
        name: "The Streak Keeper",
        line: "A 400 day streak with someone you haven't spoken to since school.",
      };
    case "pinterest":
      return {
        name: "The Moodboard Hoarder",
        line: "Three thousand saved pins. None of them cooked, built or worn.",
      };
  }
}

export function computeWrapped(input: WrappedInput): WrappedResult | null {
  const rf = regionFactor(input.region);
  const ticked = APPS.filter((a) => (input.apps[a.id] ?? 0) > 0);
  if (ticked.length === 0) return null;

  const metaWeighted = (a: AppDef) => (input.apps[a.id] ?? 0) * (a.metaWeight ?? 0);
  const metaHours = ticked.reduce((s, a) => s + metaWeighted(a), 0);
  const metaPot =
    metaHours > 0
      ? META_YEARLY_PER_PERSON * rf * clamp(metaHours / META_TYPICAL_HOURS, 0.25, 3)
      : 0;

  const perApp = ticked.map((a) => {
    const hours = input.apps[a.id] ?? 0;
    const raw = a.metaWeight
      ? metaPot * (metaWeighted(a) / metaHours)
      : (a.yearlyPerUser ?? 0) * rf * clamp(hours / (a.typicalHours ?? 0.5), 0.25, 3);
    return { id: a.id, name: a.name, value: Math.max(1, Math.round(raw)), hours };
  });

  perApp.sort((a, b) => b.value - a.value || b.hours - a.hours);
  const total = perApp.reduce((s, a) => s + a.value, 0);
  const hoursPerDay = perApp.reduce((s, a) => s + a.hours, 0);
  const adsPerDay = Math.round(
    ticked.reduce((s, a) => s + (input.apps[a.id] ?? 0) * a.adsPerHour, 0)
  );
  const byHours = [...perApp].sort((a, b) => b.hours - a.hours || b.value - a.value);

  const top = perApp[0];
  return {
    total,
    perApp,
    topApp: {
      id: top.id,
      name: top.name,
      value: top.value,
      share: Math.round((top.value / total) * 100),
    },
    hoursPerDay,
    hoursYear: Math.round(hoursPerDay * DAYS_IN_YEAR),
    daysYear: Math.round((hoursPerDay * DAYS_IN_YEAR) / 24),
    adsYear: Math.round(adsPerDay * DAYS_IN_YEAR / 100) * 100,
    adsPerDay,
    persona: personaFor(hoursPerDay, byHours[0].id),
  };
}

/* ---------- share links ---------- */

const HANDLE_RE = /^[A-Za-z0-9._]{1,30}$/;

/** Strip a leading @ and spaces; null when it isn't a plausible handle. */
export function cleanHandle(raw: string): string | null {
  const h = raw.trim().replace(/^@+/, "");
  return HANDLE_RE.test(h) ? h : null;
}

/** e.g. { region: "w", apps: { instagram: 3, youtube: 0.5 } } -> "w-i3yh" */
export function encodeInput(input: WrappedInput): string {
  const pairs = APPS.filter((a) => (input.apps[a.id] ?? 0) > 0)
    .map((a) => {
      const opt = HOUR_OPTIONS.find((o) => o.hours === input.apps[a.id]);
      return opt ? a.code + opt.char : "";
    })
    .join("");
  return `${input.region}-${pairs}`;
}

export function decodeInput(code: string): WrappedInput | null {
  const m = /^([new])-((?:[a-z][h12346]){1,10})$/.exec(code);
  if (!m) return null;
  const apps: WrappedInput["apps"] = {};
  for (let i = 0; i < m[2].length; i += 2) {
    const app = APPS.find((a) => a.code === m[2][i]);
    const opt = HOUR_OPTIONS.find((o) => o.char === m[2][i + 1]);
    if (!app || !opt || apps[app.id] !== undefined) return null;
    apps[app.id] = opt.hours;
  }
  return { region: m[1] as RegionCode, apps };
}

export function sharePath(handle: string, input: WrappedInput): string {
  return `/wrapped/${handle}/${encodeInput(input)}`;
}

/* ---------- formatting ---------- */

export const fmtMoney = (n: number) => `$${n.toLocaleString("en-US")}`;
export const fmtNum = (n: number) => n.toLocaleString("en-US");

/** Shown under "How we got these numbers". */
export const WRAPPED_SOURCES: Array<{ label: string; href: string }> = [
  {
    label: "Meta Q3 2026 results: $63.1B ad revenue, 3.64B daily active people",
    href: "https://investor.atmeta.com/investor-news/press-release-details/2026/Meta-Reports-Third-Quarter-2026-Results/default.aspx",
  },
  {
    label: "Snap Q3 2026 results: ARPU by region",
    href: "https://www.sec.gov/Archives/edgar/data/0001564408/000156440826000063/snap-20261104xexx991pressr.htm",
  },
  {
    label: "Reddit Q3 2026 results: $6.87 ARPU",
    href: "https://ppc.land/reddit-ad-revenue-gains-54-to-847m-as-daily-users-stall-at-130-3m/",
  },
  {
    label: "Pinterest Q3 2026 results: $1.17B revenue, 661M monthly users",
    href: "https://dealroom.co/news/168198-pinterest-q3-revenue-climbs-12-to-1-17b-as-ad-growth-cools/",
  },
  {
    label: "Alphabet Q3 2026 results: $11.2B YouTube ad revenue",
    href: "https://9to5google.com/2026/10/28/alphabet-q3-2026-earnings/",
  },
  {
    label: "WARC forecast: TikTok 2025 ad revenue $32.4B, 1.59B ad reach",
    href: "https://www.marketingdive.com/news/tiktok-ad-revenue-could-top-30-billion-ban-us/742056/",
  },
  {
    label: "X revenue estimate for 2025 (X is private)",
    href: "https://www.fool.com/investing/how-to-invest/stocks/how-does-x-make-money",
  },
  {
    label: "Typical time per app (data.ai via DataReportal)",
    href: "https://datareportal.com/reports/digital-2024-deep-dive-the-time-we-spend-on-social-media",
  },
];
