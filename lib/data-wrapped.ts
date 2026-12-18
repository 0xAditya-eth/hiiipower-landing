/**
 * "Your 2026 Data Wrapped": the estimate behind /your-worth and the shared
 * result pages at /wrapped/<handle>/<code>.
 *
 * Nothing is stored. A result is fully described by its inputs (region, years
 * on social media, apps and hours a day), which are packed into the short
 * <code> segment of the share link, so any page or OG image can rebuild it.
 *
 * Every figure comes from a published source (WRAPPED_SOURCES):
 *   This year: Web3 Foundation's Personal Data Annual Value (PDAV), central
 *   figure for your region. It is the report's average per person; the
 *   report's low and high figures are its uncertainty range, not a usage
 *   scale, so we don't move along it.
 *   Since you joined: this year's figure x your years on social media, at
 *   today's value (so it runs high for early years; the page says so).
 *   Who made the most: this year's figure split across the companies behind
 *   your apps by each company's own ad revenue per user (quarterly results x 4
 *   over its user or ad-reach count). Meta reports one figure per person
 *   across Facebook, Instagram, WhatsApp and Threads, so they count as Meta.
 *   Ads: WhistleOut's count of how many posts in each app's feed are ads.
 *   Hours: your own answers. "Type" is a playful label, not a measurement;
 *   its cut-offs are twice and under half the 2.5-hour daily average.
 */

export const WRAPPED_YEAR = 2026;
const DAYS_IN_YEAR = 365;
/** DataReportal Digital 2026: the typical internet user spends 2.5+ hours a day on social and video. */
export const AVERAGE_DAILY_HOURS = 2.5;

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

export type CompanyId = "meta" | "youtube" | "tiktok" | "x" | "snap" | "reddit" | "pinterest";

/**
 * Yearly ad revenue per user, USD, from each company's latest quarter x 4.
 * Meta: $63,061M / 3.64B daily active people (Q3 2026).
 * YouTube: $11.2B ad revenue (Alphabet Q3 2026) / 2.77B ad reach (DataReportal, Oct 2026).
 * TikTok: $32.4B / 1.59B ad reach (WARC forecast; TikTok is private).
 * X: about $2.9B 2025 revenue (estimate; X is private) / 433M ad reach (DataReportal, Oct 2026).
 * Snap: $3.48 ARPU, Reddit: $6.87 ARPU, Pinterest: $1,174M / 661M monthly users (Q3 2026).
 */
export const COMPANIES: Record<CompanyId, { name: string; yearlyPerUser: number }> = {
  meta: { name: "Meta", yearlyPerUser: (63061 / 3640) * 4 },
  youtube: { name: "YouTube", yearlyPerUser: (11.2 * 4) / 2.77 },
  tiktok: { name: "TikTok", yearlyPerUser: 32.4 / 1.59 },
  x: { name: "X", yearlyPerUser: 2.9 / 0.433 },
  snap: { name: "Snapchat", yearlyPerUser: 3.48 * 4 },
  reddit: { name: "Reddit", yearlyPerUser: 6.87 * 4 },
  pinterest: { name: "Pinterest", yearlyPerUser: (1174 / 661) * 4 },
};

type AppDef = {
  id: AppId;
  /** One letter used in share links. Never change an existing letter. */
  code: string;
  name: string;
  company: CompanyId;
  /** WhistleOut (Nov 2025): 1 in this many feed posts is an ad. Not measured for every app. */
  adOneIn?: number;
};

export const APPS: AppDef[] = [
  { id: "instagram", code: "i", name: "Instagram", company: "meta", adOneIn: 4 },
  { id: "youtube", code: "y", name: "YouTube", company: "youtube" },
  { id: "whatsapp", code: "a", name: "WhatsApp", company: "meta" },
  { id: "facebook", code: "f", name: "Facebook", company: "meta", adOneIn: 4 },
  { id: "x", code: "x", name: "X", company: "x", adOneIn: 6 },
  { id: "threads", code: "t", name: "Threads", company: "meta" },
  { id: "tiktok", code: "k", name: "TikTok", company: "tiktok", adOneIn: 3 },
  { id: "snapchat", code: "s", name: "Snapchat", company: "snap", adOneIn: 6 },
  { id: "reddit", code: "r", name: "Reddit", company: "reddit", adOneIn: 8 },
  { id: "pinterest", code: "p", name: "Pinterest", company: "pinterest", adOneIn: 2 },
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
  /** One row per company behind the ticked apps, biggest first. */
  perCompany: Array<{ id: CompanyId; name: string; value: number; apps: string[] }>;
  /** The company that made the most, with its share of the total. */
  top: { id: CompanyId; name: string; value: number; share: number; apps: string[] };
  hoursPerDay: number;
  hoursYear: number;
  daysYear: number;
  /** Ad share for the most-used app that has a published figure. */
  ads: { app: string; oneIn: number; hoursYear: number } | null;
  persona: Persona;
};

function regionOf(code: RegionCode) {
  return REGIONS.find((r) => r.code === code) ?? REGIONS[3];
}

function personaFor(totalHours: number, top: AppId): Persona {
  if (totalHours >= AVERAGE_DAILY_HOURS * 2) {
    return {
      name: "The 2 AM Scroller",
      line: "You said one more at midnight. It was 2 AM.",
    };
  }
  if (totalHours < AVERAGE_DAILY_HOURS / 2) {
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
  const hoursOf = (a: AppDef) => input.apps[a.id] ?? 0;

  const total = regionOf(input.region).pdav.central;

  // Split this year's figure across companies by their ad revenue per user.
  const ids = [...new Set(ticked.map((a) => a.company))];
  const weightSum = ids.reduce((s, id) => s + COMPANIES[id].yearlyPerUser, 0);
  const perCompany = ids
    .map((id) => ({
      id,
      name: COMPANIES[id].name,
      value: Math.round((total * COMPANIES[id].yearlyPerUser) / weightSum),
      apps: ticked.filter((a) => a.company === id).map((a) => a.name),
    }))
    .sort((a, b) => b.value - a.value);
  // Keep the rows adding up to the total after rounding.
  perCompany[0].value += total - perCompany.reduce((s, c) => s + c.value, 0);

  const hoursPerDay = ticked.reduce((s, a) => s + hoursOf(a), 0);
  const byHours = [...ticked].sort((a, b) => hoursOf(b) - hoursOf(a));
  const adApp = byHours.find((a) => a.adOneIn);
  const top = perCompany[0];

  return {
    total,
    lifetime: total * years,
    years,
    sinceYear: WRAPPED_YEAR - years + 1,
    perCompany,
    top: { ...top, share: Math.round((top.value / total) * 100) },
    hoursPerDay,
    hoursYear: Math.round(hoursPerDay * DAYS_IN_YEAR),
    daysYear: Math.round((hoursPerDay * DAYS_IN_YEAR) / 24),
    ads: adApp
      ? { app: adApp.name, oneIn: adApp.adOneIn!, hoursYear: Math.round(hoursOf(adApp) * DAYS_IN_YEAR) }
      : null,
    persona: personaFor(hoursPerDay, byHours[0].id),
  };
}

/** The five rows on the card, result panel and shared page. */
export function wrappedFacts(r: WrappedResult, mine = false): Array<[string, string]> {
  return [
    [`Since ${r.sinceYear}`, fmtMoney(r.lifetime)],
    ["Made the most", `${r.top.name} · ${fmtMoney(r.top.value)}`],
    ["Hours scrolled", fmtNum(r.hoursYear)],
    r.ads
      ? [`Ads on ${r.ads.app}`, `1 in ${r.ads.oneIn} posts`]
      : ["Days scrolled", fmtNum(r.daysYear)],
    [mine ? "My type" : "Type", r.persona.name],
  ];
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
export const WRAPPED_SOURCES: Array<{ label: string; href: string }> = [
  {
    label: "Web3 Foundation, The Hidden Price of Free (May 2026): yearly value of one person's data by region",
    href: "https://web3.foundation/hidden-price-of-free/web3-foundation-hidden-price-of-free-press-release.pdf",
  },
  {
    label: "Meta Q3 2026 results: $63.1B ad revenue, 3.64B daily active people",
    href: "https://investor.atmeta.com/investor-news/press-release-details/2026/Meta-Reports-Third-Quarter-2026-Results/default.aspx",
  },
  {
    label: "Alphabet Q3 2026 results: $11.2B YouTube ad revenue",
    href: "https://9to5google.com/2026/10/28/alphabet-q3-2026-earnings/",
  },
  {
    label: "DataReportal: YouTube ads reached 2.77B users (Oct 2026)",
    href: "https://datareportal.com/essential-youtube-stats",
  },
  {
    label: "WARC forecast: TikTok 2025 ad revenue $32.4B, 1.59B ad reach",
    href: "https://www.marketingdive.com/news/tiktok-ad-revenue-could-top-30-billion-ban-us/742056/",
  },
  {
    label: "X revenue estimate for 2025, about $2.9B (X is private)",
    href: "https://www.fool.com/investing/how-to-invest/stocks/how-does-x-make-money",
  },
  {
    label: "DataReportal: X ads reached 433M users (Oct 2026)",
    href: "https://datareportal.com/essential-x-stats",
  },
  {
    label: "Snap Q3 2026 results: $3.48 revenue per user",
    href: "https://www.sec.gov/Archives/edgar/data/0001564408/000156440826000063/snap-20261104xexx991pressr.htm",
  },
  {
    label: "Reddit Q3 2026 results: $6.87 revenue per user",
    href: "https://ppc.land/reddit-ad-revenue-gains-54-to-847m-as-daily-users-stall-at-130-3m/",
  },
  {
    label: "Pinterest Q3 2026 results: $1.17B revenue, 661M monthly users",
    href: "https://dealroom.co/news/168198-pinterest-q3-revenue-climbs-12-to-1-17b-as-ad-growth-cools/",
  },
  {
    label: "WhistleOut (Nov 2025): how many posts in each feed are ads",
    href: "https://www.whistleout.com/CellPhones/Guides/social-media-ad-percentages",
  },
  {
    label: "DataReportal Digital 2026: 2.5+ hours a day on social and video",
    href: "https://www.meltwater.com/en/about/press-releases/digital-2026-internet-users-pass-6-billion-social-media-users-become-supermajority-and-ai-use-tops-1-billion",
  },
];
