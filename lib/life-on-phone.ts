/**
 * "Your life on your phone": every figure here comes from a published source,
 * listed in LIFE_SOURCES and shown on the page.
 */

export type CountryKey = "india" | "us" | "uk" | "world";

/**
 * Life expectancy at birth, both sexes, 2023.
 * UN World Population Prospects 2024.
 */
export const COUNTRIES: Record<CountryKey, { label: string; lifeExpectancy: number }> = {
  india: { label: "India", lifeExpectancy: 72.0 },
  us: { label: "United States", lifeExpectancy: 79.3 },
  uk: { label: "United Kingdom", lifeExpectancy: 81.3 },
  world: { label: "Other / World", lifeExpectancy: 73.2 },
};

export const COUNTRY_ORDER: CountryKey[] = ["india", "us", "uk", "world"];

/**
 * Worldwide average daily time internet users spend online on mobile phones:
 * 3 hours 46 minutes. DataReportal, Digital 2025 Global Overview Report.
 */
export const DEFAULT_PHONE_MINUTES = 3 * 60 + 46;
export const MIN_PHONE_MINUTES = 30;
export const MAX_PHONE_MINUTES = 12 * 60;

/** Waking hours a day, assuming 8 hours of sleep a night. */
export const WAKING_HOURS = 16;

/**
 * Class hours the US Foreign Service Institute gives for an English speaker to
 * reach professional working proficiency in Spanish: 600 to 750 (24 to 30
 * weeks). We use the top of the range.
 */
export const SPANISH_CLASS_HOURS = 750;

/** Remaining years never drop below this, so older visitors still get a grid. */
export const MIN_REMAINING_YEARS = 5;

export const MIN_AGE = 13;
export const MAX_AGE = 100;
export const MAX_SHARE_YEARS = 80;

export const HOURS_PER_YEAR = 365.25 * 24;

export type LifeResult = {
  age: number;
  country: CountryKey;
  minutesPerDay: number;
  remainingYears: number;
  phoneYears: number;
  /** Share of waking hours spent on the phone, 0..1 */
  wakingShare: number;
  /** Share of all remaining time, 0..1 (drives the dot grid) */
  totalShare: number;
  remainingMonths: number;
  phoneMonths: number;
  phoneHours: number;
  spanishTimes: number;
};

export function computeLife(age: number, country: CountryKey, minutesPerDay: number): LifeResult {
  const le = COUNTRIES[country].lifeExpectancy;
  const remainingYears = Math.max(le - age, MIN_REMAINING_YEARS);
  const hours = minutesPerDay / 60;
  const totalShare = Math.min(hours / 24, 1);
  const phoneYears = remainingYears * totalShare;
  const remainingMonths = Math.round(remainingYears * 12);
  const phoneMonths = Math.round(remainingMonths * totalShare);
  const phoneHours = phoneYears * HOURS_PER_YEAR;
  return {
    age,
    country,
    minutesPerDay,
    remainingYears,
    phoneYears,
    wakingShare: Math.min(hours / WAKING_HOURS, 1),
    totalShare,
    remainingMonths,
    phoneMonths,
    phoneHours,
    spanishTimes: Math.floor(phoneHours / SPANISH_CLASS_HOURS),
  };
}

export function fmtYears(y: number): string {
  return y >= 10 ? String(Math.round(y)) : y.toFixed(1).replace(/\.0$/, "");
}

export function yearWord(y: number): string {
  return fmtYears(y) === "1" ? "year" : "years";
}

export function fmtMinutes(m: number): string {
  const h = Math.floor(m / 60);
  const min = Math.round(m % 60);
  if (h === 0) return `${min}m`;
  return min === 0 ? `${h}h` : `${h}h ${min}m`;
}

export function fmtInt(n: number): string {
  return Math.round(n).toLocaleString("en-US");
}

export function sharePath(r: LifeResult): string {
  const y = Math.min(Math.max(Math.round(r.phoneYears), 0), MAX_SHARE_YEARS);
  return `/life-on-phone/s/${y}`;
}

export function shareTitle(years: number | string): string {
  return `I'll spend ${years} years of my life on my phone. How about you?`;
}

export const LIFE_SOURCES: Array<{ label: string; href: string }> = [
  {
    label:
      "Life expectancy at birth, 2023 (India 72.0, United States 79.3, United Kingdom 81.3, World 73.2): UN World Population Prospects 2024",
    href: "https://population.un.org/wpp/",
  },
  {
    label:
      "3 hours 46 minutes a day online on mobile phones, worldwide average: DataReportal, Digital 2025 Global Overview Report",
    href: "https://datareportal.com/reports/digital-2025-global-overview-report",
  },
  {
    label:
      "600 to 750 class hours to learn Spanish to professional level: US Department of State, Foreign Service Institute",
    href: "https://2017-2021.state.gov/foreign-language-training/",
  },
];
