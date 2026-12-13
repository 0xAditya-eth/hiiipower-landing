import crypto from "crypto";
import type { Collection, Document } from "mongodb";
import { getMongoDb } from "@/lib/mongodb";
import { HOLD_MINUTES } from "@/lib/handles";

/**
 * Server-only helpers for paid handle claims.
 *
 * Payments go through Razorpay (Orders API + Standard Checkout). Test keys
 * (rzp_test_...) write to a separate collection, so test claims never block
 * a real handle. Live keys only take payments when HANDLE_CHECK_URL is set,
 * so the site can ask the app whether a handle is already taken.
 */

export type ClaimMode = "off" | "test" | "live";

export type ClaimConfig = {
  mode: ClaimMode;
  /** Why claims are off, for logs and the page. */
  offReason?: string;
  keyId: string;
  amount: number; // paise
  currency: "INR";
  priceLabel: string;
};

export function priceInr(): number {
  const raw = Number(process.env.HANDLE_PRICE_INR || "99");
  return Number.isFinite(raw) && raw >= 1 ? Math.round(raw) : 99;
}

export function getClaimConfig(): ClaimConfig {
  const keyId = process.env.RAZORPAY_KEY_ID || "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET || "";
  const inr = priceInr();
  const base = {
    keyId,
    amount: inr * 100,
    currency: "INR" as const,
    priceLabel: `₹${inr}`,
  };

  if (!process.env.MONGODB_URI) {
    return { ...base, mode: "off", offReason: "MONGODB_URI is not set" };
  }
  if (!keyId || !keySecret) {
    return { ...base, mode: "off", offReason: "Razorpay keys are not set" };
  }
  if (keyId.startsWith("rzp_test_")) return { ...base, mode: "test" };
  if (keyId.startsWith("rzp_live_")) {
    if (!process.env.HANDLE_CHECK_URL) {
      return {
        ...base,
        mode: "off",
        offReason:
          "Live keys need HANDLE_CHECK_URL so taken app handles aren't sold",
      };
    }
    return { ...base, mode: "live" };
  }
  return { ...base, mode: "off", offReason: "RAZORPAY_KEY_ID is not recognised" };
}

export type ReservationStatus = "pending" | "paid" | "released" | "needs_refund";

export type Reservation = {
  handle: string;
  handleKey: string;
  email: string;
  status: ReservationStatus;
  /** Set only while the reservation holds the handle (pending or paid). */
  active?: true;
  orderId?: string;
  paymentId?: string;
  amount: number;
  currency: string;
  createdAt: Date;
  holdExpiresAt: Date;
  paidAt?: Date;
};

let indexesReady: Record<string, boolean> = {};

export async function reservations(
  mode: Exclude<ClaimMode, "off">
): Promise<Collection<Reservation>> {
  const db = await getMongoDb(
    process.env.MONGODB_URI || "",
    process.env.MONGODB_DB || undefined
  );
  const name = mode === "live" ? "handle_reservations" : "handle_reservations_test";
  const col = db.collection<Reservation>(name);
  if (!indexesReady[name]) {
    // One active reservation per handle and per email.
    await col.createIndex(
      { handleKey: 1 },
      { unique: true, partialFilterExpression: { active: true }, name: "active_handle" }
    );
    await col.createIndex(
      { email: 1 },
      { unique: true, partialFilterExpression: { active: true }, name: "active_email" }
    );
    await col.createIndex({ orderId: 1 }, { sparse: true, name: "order" });
    indexesReady = { ...indexesReady, [name]: true };
  }
  return col;
}

/** Free holds that ran out without a payment. */
export async function releaseExpiredHolds(
  col: Collection<Reservation>,
  filter: Document
) {
  await col.updateMany(
    { ...filter, status: "pending", active: true, holdExpiresAt: { $lt: new Date() } },
    { $set: { status: "released" }, $unset: { active: "" } }
  );
}

export function holdExpiry(): Date {
  return new Date(Date.now() + HOLD_MINUTES * 60_000);
}

/**
 * Ask the app backend whether a handle is already taken by an account.
 * Returns null when no check is configured or the check failed.
 */
export async function appHandleTaken(handle: string): Promise<boolean | null> {
  const url = process.env.HANDLE_CHECK_URL;
  if (!url) return null;
  try {
    const res = await fetch(`${url}?handle=${encodeURIComponent(handle)}`, {
      headers: process.env.HANDLE_CHECK_TOKEN
        ? { Authorization: `Bearer ${process.env.HANDLE_CHECK_TOKEN}` }
        : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { available?: unknown };
    if (typeof json.available !== "boolean") return null;
    return !json.available;
  } catch {
    return null;
  }
}

/** Create a Razorpay order. Amount is in paise. */
export async function createRazorpayOrder(input: {
  amount: number;
  currency: string;
  receipt: string;
  handle: string;
}): Promise<{ id: string; amount: number; currency: string }> {
  const keyId = process.env.RAZORPAY_KEY_ID || "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET || "";
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
    },
    body: JSON.stringify({
      amount: input.amount,
      currency: input.currency,
      receipt: input.receipt.slice(0, 40),
      notes: { handle: input.handle, product: "HiiiPower handle claim" },
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    throw new Error(`Razorpay order failed with ${res.status}`);
  }
  const json = (await res.json()) as { id: string; amount: number; currency: string };
  return json;
}

function safeEqualHex(a: string, b: string): boolean {
  const ab = Buffer.from(a, "utf8");
  const bb = Buffer.from(b, "utf8");
  return ab.length === bb.length && crypto.timingSafeEqual(ab, bb);
}

/** Checkout signature: HMAC-SHA256 of "order_id|payment_id" with the key secret. */
export function checkoutSignatureValid(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET || "";
  if (!secret) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  return safeEqualHex(expected, signature);
}

/** Webhook signature: HMAC-SHA256 of the raw body with the webhook secret. */
export function webhookSignatureValid(rawBody: string, signature: string): boolean {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET || "";
  if (!secret) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  return safeEqualHex(expected, signature);
}

export type MarkPaidResult =
  | { ok: true; handle: string; email: string }
  | { ok: false; reason: "not_found" | "needs_refund" | "amount_mismatch" };

/**
 * Lock the handle to the email once Razorpay confirms the payment.
 * Safe to call more than once (Checkout handler and webhook both call it).
 */
export async function markPaid(
  col: Collection<Reservation>,
  orderId: string,
  paymentId: string,
  paidAmount?: number
): Promise<MarkPaidResult> {
  const doc = await col.findOne({ orderId });
  if (!doc) return { ok: false, reason: "not_found" };
  if (doc.status === "paid") return { ok: true, handle: doc.handle, email: doc.email };
  if (doc.status === "needs_refund") return { ok: false, reason: "needs_refund" };
  if (typeof paidAmount === "number" && paidAmount < doc.amount) {
    return { ok: false, reason: "amount_mismatch" };
  }

  const paidFields = { status: "paid" as const, active: true as const, paymentId, paidAt: new Date() };

  if (doc.status === "pending") {
    await col.updateOne({ _id: doc._id, status: "pending" }, { $set: paidFields });
    const after = await col.findOne({ _id: doc._id });
    if (after?.status === "paid") return { ok: true, handle: doc.handle, email: doc.email };
  }

  // The hold ran out before the payment landed. Take the handle back if
  // nobody else holds it, otherwise flag the payment for a refund.
  try {
    const res = await col.updateOne(
      { _id: doc._id, status: { $in: ["released", "pending"] } },
      { $set: paidFields }
    );
    if (res.modifiedCount === 1) return { ok: true, handle: doc.handle, email: doc.email };
  } catch (err) {
    const code = (err as { code?: number }).code;
    if (code !== 11000) throw err;
  }
  await col.updateOne(
    { _id: doc._id, status: { $ne: "paid" } },
    { $set: { status: "needs_refund", paymentId }, $unset: { active: "" } }
  );
  console.error("Handle claim paid after hold was lost; needs refund", { orderId });
  return { ok: false, reason: "needs_refund" };
}
