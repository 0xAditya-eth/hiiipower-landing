/**
 * Handle rules for advance claims.
 *
 * These copy the app's username rules (3 to 30 characters, letters, numbers
 * and dots, no dot at the start or end, no two dots in a row). Claims are
 * matched case-insensitively, so "Adi" and "adi" count as the same handle.
 */

export const HANDLE_MIN = 3;
export const HANDLE_MAX = 30;

/** How long a handle is held while someone pays for it. */
export const HOLD_MINUTES = 15;

/**
 * Handles nobody can claim on the site. Brand, staff and system words, plus
 * handles we already know are taken in the app.
 */
const RESERVED = new Set([
  // brand
  "hiiipower",
  "hiiipower.app",
  "hiiipowerapp",
  "hiiipower.official",
  "hiiipower.intern",
  "hiiipower.support",
  "hiiipower.team",
  "hipower",
  "hiipower",
  // staff and trust
  "admin",
  "administrator",
  "official",
  "support",
  "help",
  "helpdesk",
  "team",
  "staff",
  "mod",
  "mods",
  "moderator",
  "security",
  "safety",
  "trust",
  "verified",
  "verify",
  "founder",
  "ceo",
  "press",
  "legal",
  "billing",
  "payments",
  "abuse",
  "report",
  // system and routes
  "root",
  "system",
  "api",
  "app",
  "www",
  "web",
  "mail",
  "email",
  "about",
  "settings",
  "account",
  "privacy",
  "terms",
  "tos",
  "invite",
  "download",
  "claim",
  "login",
  "signup",
  "register",
  "explore",
  "search",
  "feed",
  "home",
  "null",
  "undefined",
  "everyone",
  "here",
  "me",
  "you",
  "test",
  // already taken in the app
  "aditya",
]);

export type HandleCheck =
  | { ok: true; handle: string; key: string }
  | { ok: false; reason: string };

/** Normalise and validate a handle typed by a visitor. */
export function parseHandle(raw: unknown): HandleCheck {
  if (typeof raw !== "string") return { ok: false, reason: "Enter a handle." };
  const handle = raw.trim().replace(/^@+/, "");
  if (!handle) return { ok: false, reason: "Enter a handle." };
  if (handle.length < HANDLE_MIN || handle.length > HANDLE_MAX) {
    return {
      ok: false,
      reason: `Handles are ${HANDLE_MIN} to ${HANDLE_MAX} characters.`,
    };
  }
  if (!/^[A-Za-z0-9.]+$/.test(handle)) {
    return { ok: false, reason: "Use only letters, numbers and dots." };
  }
  if (handle.startsWith(".") || handle.endsWith(".")) {
    return { ok: false, reason: "A handle can't start or end with a dot." };
  }
  if (handle.includes("..")) {
    return { ok: false, reason: "A handle can't have two dots in a row." };
  }
  const key = handle.toLowerCase();
  if (RESERVED.has(key)) {
    return { ok: false, reason: "That handle isn't available." };
  }
  return { ok: true, handle, key };
}

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseEmail(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const email = raw.trim().toLowerCase();
  if (email.length > 254 || !EMAIL_REGEX.test(email)) return null;
  return email;
}
