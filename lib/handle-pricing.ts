/**
 * Handle claim prices by country.
 *
 * The visitor's country comes from Vercel's x-vercel-ip-country header and
 * is read on the server, so the browser can't pick its own price. Amounts
 * are in whole currency units (2.99 means $2.99). The table below is a
 * placeholder. Set HANDLE_PRICES (JSON, same shape as DEFAULT_PRICES) in
 * Vercel to change prices without a code change.
 */

/** Currencies Razorpay names for international multi-currency payments, plus INR. */
export const SUPPORTED_CURRENCIES = ["INR", "USD", "EUR", "GBP", "AED", "SGD"] as const;
export type Currency = (typeof SUPPORTED_CURRENCIES)[number];

export type Price = { currency: Currency; amount: number };
export type PriceTable = Record<string, Price> & { default: Price };

const EUROZONE = [
  "AT", "BE", "HR", "CY", "EE", "FI", "FR", "DE", "GR", "IE", "IT",
  "LV", "LT", "LU", "MT", "NL", "PT", "SK", "SI", "ES", "BG",
];

export const DEFAULT_PRICES: PriceTable = {
  IN: { currency: "INR", amount: 99 },
  US: { currency: "USD", amount: 2.99 },
  GB: { currency: "GBP", amount: 2.49 },
  AE: { currency: "AED", amount: 9.99 },
  SG: { currency: "SGD", amount: 3.99 },
  ...Object.fromEntries(EUROZONE.map((c) => [c, { currency: "EUR", amount: 2.99 }])),
  default: { currency: "USD", amount: 1.99 },
};

function validPrice(p: unknown): p is Price {
  if (!p || typeof p !== "object") return false;
  const { currency, amount } = p as { currency?: unknown; amount?: unknown };
  return (
    typeof currency === "string" &&
    (SUPPORTED_CURRENCIES as readonly string[]).includes(currency) &&
    typeof amount === "number" &&
    Number.isFinite(amount) &&
    amount >= 1 &&
    amount <= 100000
  );
}

let cachedTable: PriceTable | null = null;

export function priceTable(): PriceTable {
  if (cachedTable) return cachedTable;
  let table: PriceTable = DEFAULT_PRICES;
  const raw = process.env.HANDLE_PRICES;
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const entries = Object.entries(parsed)
        .filter(([, p]) => validPrice(p))
        .map(([k, p]) => [k.toUpperCase() === "DEFAULT" ? "default" : k.toUpperCase(), p]);
      const custom = Object.fromEntries(entries) as Record<string, Price>;
      if (custom.default) table = custom as PriceTable;
      else console.error("HANDLE_PRICES has no valid default; using built-in prices");
    } catch {
      console.error("HANDLE_PRICES is not valid JSON; using built-in prices");
    }
  }
  cachedTable = table;
  return table;
}

/** Country code from the request, as set by Vercel. */
export function requestCountry(request: Request): string | null {
  const code = request.headers.get("x-vercel-ip-country");
  return code && /^[A-Za-z]{2}$/.test(code) ? code.toUpperCase() : null;
}

export function priceFor(country: string | null): Price {
  const table = priceTable();
  return (country && table[country]) || table.default;
}

/** Amount in the currency's smallest unit (paise, cents), as Razorpay wants it. */
export function minorUnits(price: Price): number {
  return Math.round(price.amount * 100);
}

export function priceLabel(price: Price): string {
  try {
    return new Intl.NumberFormat("en", {
      style: "currency",
      currency: price.currency,
      minimumFractionDigits: Number.isInteger(price.amount) ? 0 : 2,
    }).format(price.amount);
  } catch {
    return `${price.currency} ${price.amount}`;
  }
}
