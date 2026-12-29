/**
 * "Your 2026 Data Wrapped": the estimate behind /wrapped and the shared
 * result pages at /wrapped/<handle>/<code>.
 *
 * Nothing is stored. A result is fully described by its inputs (region, years
 * on social media, apps and hours a day), which are packed into the short
 * <code> segment of the share link, so any page or OG image can rebuild it.
 *
 * How the dollar figures are made:
 *   This year: Web3 Foundation's Personal Data Annual Value (PDAV) for your
 *   region, the yearly value big tech and others get from one person's data
 *   (ads, AI, data brokers and more, not just ad revenue). The report gives a
 *   low, central and high figure; your hours a day pick a point in that range
 *   (1h or less = low, 2.5h = central, 5h or more = high).
 *   Since you joined: this year's figure x your years on social media, at
 *   today's value (same as the old calculator).
 *   Per app: this year's figure split across your apps by what each one
 *   earns from an hour of you (ad revenue per user from filings x your hours
 *   compared with a typical user's). Meta reports one figure per person
 *   across Facebook, Instagram, WhatsApp and Threads, so those apps share one
 *   Meta pot, split by your hours, with WhatsApp hours counted at a quarter.
 * Sources are listed in WRAPPED_SOURCES and shown on the page.
 */

export const WRAPPED_YEAR = 2026;
const DAYS_IN_YEAR = 365;

export type RegionCode = "u" | "c" | "e" | "w";

/**
 * Web3 Foundation, "The Hidden Price of Free" (May 2026), PDAV per person per
 * year in USD: low / central / high.
 */
export const REGIONS: Array<{
  code: RegionCode;
  label: string;
  pdav: { low: number; central: number; high: number };
}> = [
  { code: "u", label: "United States", pdav: { low: 4816, central: 6563, high: 8531 } },
  { code: "c", label: "Canada & rest of North America", pdav: { low: 3390, central: 4654, high: 6090 } },
  { code: "e", label: "UK & Europe", pdav: { low: 938, central: 1605, high: 2206 } },
  { code: "w", label: "Rest of the world", pdav: { low: 155, central: 265, high: 407 } },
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
  /** Global yearly ad revenue per user in USD (non-Meta apps), used to split the total. */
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

/** Years on social media. 15 stands for "15+". */
export const YEAR_OPTIONS: Array<{ years: number; label: string }> = [
  { years: 2, label: "2" },
  { years: 4, label: "4" },
  { years: 6, label: "6" },
  { years: 8, label: "8" },
  { years: 10, label: "10" },
  { years: 12, label: "12" },
  { years: 15, label: "15+" },
];

export type WrappedInput = {
  region: RegionCode;
  /** Years on social media, one of YEAR_OPTIONS. */
  years: number;
  /** Hours a day per app; only ticked apps appear. */
  apps: Partial<Record<AppId, number>>;
};

export type Persona = { name: string; line: string };

export type WrappedResult = {
  /** This year. */
  total: number;
  /** Since they joined: total x years. */
  lifetime: number;
  years: number;
  /** First year counted, e.g. 2017 for 10 years ending 2026. */
  sinceYear: number;
  perApp: Array<{ id: AppId; name: string; value: number; hours: number }>;
  topApp: { id: AppId; name: string; value: number; share: number };
  hoursPerDay: number;
  hoursYear: number;
  daysYear: number;
  adsYear: number;
  adsPerDay: number;
  persona: Persona;
  /** This year's total in Big Macs at the US price in the Big Mac index. */
  bigMacs: number;
};

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

function regionOf(code: RegionCode) {
  return REGIONS.find((r) => r.code === code) ?? REGIONS[3];
}

/** Your hours a day pick a point in the report's low-central-high range. */
export function yearlyValue(code: RegionCode, hoursPerDay: number): number {
  const { low, central, high } = regionOf(code).pdav;
  if (hoursPerDay <= 1) return low;
  if (hoursPerDay <= 2.5) return low + (central - low) * ((hoursPerDay - 1) / 1.5);
  if (hoursPerDay <= 5) return central + (high - central) * ((hoursPerDay - 2.5) / 2.5);
  return high;
}

/**
 * The ad-load rates above are typical figures for an hour of active scrolling.
 * Real sessions include time in DMs, stories and search with fewer ads, so the
 * count is taken about 25% lower than those rates.
 */
export const ADS_EASE = 0.75;

/** US Big Mac price in The Economist's Big Mac index, July 2026. */
export const BIG_MAC_USD = 6.22;

/**
 * Each earlier year counts a little less than the one after it, because the
 * value of personal data has grown year on year. 5% a year is kept on the low
 * side of how fast ad revenue per user has grown.
 */
export const PAST_YEAR_DROP = 0.05;

/** This year's value plus each earlier year, each 5% lower than the next. */
export function lifetimeValue(total: number, years: number): number {
  let sum = 0;
  for (let k = 0; k < years; k++) sum += total * Math.pow(1 - PAST_YEAR_DROP, k);
  return Math.round(sum / 10) * 10;
}

function personaFor(totalHours: number, top: AppId): Persona {
  if (totalHours >= 7) {
    return {
      name: "The 2 AM Scroller",
      line: "You put the phone down at 1. Picked it back up at 1:02.",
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
  const ticked = APPS.filter((a) => (input.apps[a.id] ?? 0) > 0);
  if (ticked.length === 0) return null;
  const years = YEAR_OPTIONS.some((o) => o.years === input.years) ? input.years : 10;

  // Weights for splitting the total: what each app earns from an hour of you.
  const metaWeighted = (a: AppDef) => (input.apps[a.id] ?? 0) * (a.metaWeight ?? 0);
  const metaHours = ticked.reduce((s, a) => s + metaWeighted(a), 0);
  const metaPot =
    metaHours > 0 ? META_YEARLY_PER_PERSON * clamp(metaHours / META_TYPICAL_HOURS, 0.25, 3) : 0;
  const weights = ticked.map((a) => {
    const hours = input.apps[a.id] ?? 0;
    return a.metaWeight
      ? metaPot * (metaWeighted(a) / metaHours)
      : (a.yearlyPerUser ?? 0) * clamp(hours / (a.typicalHours ?? 0.5), 0.25, 3);
  });
  const weightSum = weights.reduce((s, w) => s + w, 0);

  const hoursPerDay = ticked.reduce((s, a) => s + (input.apps[a.id] ?? 0), 0);
  const yearly = yearlyValue(input.region, hoursPerDay);

  const perApp = ticked.map((a, idx) => ({
    id: a.id,
    name: a.name,
    value: Math.max(1, Math.round((yearly * weights[idx]) / weightSum)),
    hours: input.apps[a.id] ?? 0,
  }));

  perApp.sort((a, b) => b.value - a.value || b.hours - a.hours);
  const total = perApp.reduce((s, a) => s + a.value, 0);
  const adsPerDay = Math.round(
    ticked.reduce((s, a) => s + (input.apps[a.id] ?? 0) * a.adsPerHour, 0) * ADS_EASE
  );
  const byHours = [...perApp].sort((a, b) => b.hours - a.hours || b.value - a.value);

  const top = perApp[0];
  return {
    total,
    lifetime: lifetimeValue(total, years),
    years,
    sinceYear: WRAPPED_YEAR - years + 1,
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
    bigMacs: Math.max(1, Math.round(total / BIG_MAC_USD)),
  };
}

/* ---------- share links ---------- */

const HANDLE_RE = /^[A-Za-z0-9._]{1,30}$/;

/** Strip a leading @ and spaces; null when it isn't a plausible handle. */
export function cleanHandle(raw: string): string | null {
  const h = raw.trim().replace(/^@+/, "");
  return HANDLE_RE.test(h) ? h : null;
}

/** e.g. { region: "w", years: 10, apps: { instagram: 3, youtube: 0.5 } } -> "w10-i3yh" */
export function encodeInput(input: WrappedInput): string {
  const pairs = APPS.filter((a) => (input.apps[a.id] ?? 0) > 0)
    .map((a) => {
      const opt = HOUR_OPTIONS.find((o) => o.hours === input.apps[a.id]);
      return opt ? a.code + opt.char : "";
    })
    .join("");
  return `${input.region}${input.years}-${pairs}`;
}

export function decodeInput(code: string): WrappedInput | null {
  const m = /^([ucew])(\d{1,2})-((?:[a-z][h12346]){1,10})$/.exec(code);
  if (!m) return null;
  const years = Number(m[2]);
  if (!YEAR_OPTIONS.some((o) => o.years === years)) return null;
  const apps: WrappedInput["apps"] = {};
  for (let i = 0; i < m[3].length; i += 2) {
    const app = APPS.find((a) => a.code === m[3][i]);
    const opt = HOUR_OPTIONS.find((o) => o.char === m[3][i + 1]);
    if (!app || !opt || apps[app.id] !== undefined) return null;
    apps[app.id] = opt.hours;
  }
  return { region: m[1] as RegionCode, years, apps };
}

export function sharePath(handle: string, input: WrappedInput): string {
  return `/wrapped/${handle}/${encodeInput(input)}`;
}

/* ---------- formatting ---------- */

export const fmtMoney = (n: number) => `$${n.toLocaleString("en-US")}`;
export const fmtNum = (n: number) => n.toLocaleString("en-US");

/** Shown under "How we got these numbers". */
/* ---------- what those hours could have been ---------- */

/**
 * Things a year of scrolling could have paid for in time. Each `hours` figure
 * comes from a source in WRAPPED_SOURCES. The final card shows one of these,
 * picked so the count reads well for this person's hours.
 */
export type HoursSwap = {
  id: string;
  hours: number;
  one: string;
  many: string;
  note: string;
};

export const HOURS_SWAPS: HoursSwap[] = [
  {
    id: "language",
    hours: 600,
    one: "new language I could have learned instead",
    many: "new languages I could have learned instead",
    note: "Spanish or French take about 600 hours each (US Foreign Service Institute).",
  },
  {
    id: "commercial-pilot",
    hours: 250,
    one: "commercial pilot licence worth of flying",
    many: "commercial pilot licences worth of flying",
    note: "Each one needs 250 flight hours under FAA rules.",
  },
  {
    id: "yoga-teacher",
    hours: 200,
    one: "yoga teacher training I could have done",
    many: "yoga teacher trainings I could have done",
    note: "Yoga Alliance's RYT 200 asks for a 200-hour training.",
  },
  {
    id: "moon",
    hours: 76,
    one: "trip to the Moon",
    many: "trips to the Moon",
    note: "Apollo 11 took about 76 hours to reach lunar orbit (NASA).",
  },
  {
    id: "private-pilot",
    hours: 40,
    one: "private pilot licence worth of flying",
    many: "private pilot licences worth of flying",
    note: "Each one needs at least 40 flight hours under FAA rules.",
  },
  {
    id: "sleep",
    hours: 7,
    one: "night of sleep, gone to scrolling",
    many: "nights of sleep, gone to scrolling",
    note: "At the 7 hours a night the CDC says adults need.",
  },
];

/** Counts that read well on a card. */
const SWAP_MIN = 2;
const SWAP_MAX = 40;

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * One swap for this person: among those whose count lands between 2 and 40,
 * pick one by their handle and hours, so friends tend to see different ones
 * but the same person always sees the same one.
 */
export function pickHoursSwap(
  hoursYear: number,
  handle: string
): { swap: HoursSwap; count: number; text: string } {
  const withCount = HOURS_SWAPS.map((swap) => ({
    swap,
    count: Math.floor(hoursYear / swap.hours),
  }));
  let pool = withCount.filter((s) => s.count >= SWAP_MIN && s.count <= SWAP_MAX);
  if (pool.length === 0) {
    // Very low or very high hours: take the one whose count is nearest the range.
    const usable = withCount.filter((s) => s.count >= 1);
    const sorted = (usable.length ? usable : withCount).sort((a, b) => {
      const da = a.count > SWAP_MAX ? a.count - SWAP_MAX : SWAP_MIN - a.count;
      const db = b.count > SWAP_MAX ? b.count - SWAP_MAX : SWAP_MIN - b.count;
      return da - db;
    });
    pool = [sorted[0]];
  }
  const pick = pool[hashString(`${handle.toLowerCase()}:${hoursYear}`) % pool.length];
  const count = Math.max(1, pick.count);
  return { swap: pick.swap, count, text: count === 1 ? pick.swap.one : pick.swap.many };
}

export const WRAPPED_SOURCES: Array<{ label: string; href: string }> = [
  {
    label: "US Foreign Service Institute: Spanish and French take about 575-600 class hours (via Atlas & Boots)",
    href: "https://www.atlasandboots.com/foreign-service-institute-language-difficulty/",
  },
  {
    label: "FAA rules: 250 flight hours for a commercial pilot certificate (14 CFR 61.129)",
    href: "https://www.law.cornell.edu/cfr/text/14/61.129",
  },
  {
    label: "FAA: at least 40 flight hours for a private pilot certificate",
    href: "https://www.faa.gov/faq/what-are-hourly-requirements-becoming-pilot",
  },
  {
    label: "Yoga Alliance: RYT 200 needs a 200-hour training",
    href: "https://yogaalliance.org/Standards-for-RYT-Credentials",
  },
  {
    label: "NASA: Apollo 11 reached lunar orbit 75 hours 49 minutes after launch",
    href: "https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_11i_Timeline.htm",
  },
  {
    label: "CDC: most adults need at least 7 hours of sleep a night",
    href: "https://cdc.gov/heart-disease/about/sleep-and-heart-health.html",
  },
  {
    label: "The Economist's Big Mac index, July 2026: $6.22 for a Big Mac in the US (via econlife)",
    href: "https://econlife.com/2026/07/big-mac-index-3/",
  },
  {
    label: "Web3 Foundation, The Hidden Price of Free (May 2026): yearly value of one person's data by region",
    href: "https://web3.foundation/hidden-price-of-free/web3-foundation-hidden-price-of-free-press-release.pdf",
  },
  {
    label: "Meta Q3 2026 results: $63.1B ad revenue, 3.64B daily active people",
    href: "https://investor.atmeta.com/investor-news/press-release-details/2026/Meta-Reports-Third-Quarter-2026-Results/default.aspx",
  },
  {
    label: "Snap Q3 2026 results: ad revenue per user",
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
