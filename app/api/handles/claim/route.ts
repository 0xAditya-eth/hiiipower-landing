import { NextResponse } from "next/server";
import { parseEmail, parseHandle } from "@/lib/handles";
import { appEmailHasAccount, appHandleTaken } from "@/lib/app-accounts";
import { minorUnits, priceFor, requestCountry } from "@/lib/handle-pricing";
import {
  createRazorpayOrder,
  getClaimConfig,
  holdExpiry,
  releaseExpiredHolds,
  reservations,
} from "@/lib/handle-claims";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/handles/claim { handle, email }
 * Holds the handle for a few minutes and opens a Razorpay order for it.
 */
export async function POST(request: Request) {
  const config = getClaimConfig();
  if (config.mode === "off") {
    return NextResponse.json({ error: "Claims aren't open yet." }, { status: 503 });
  }

  let body: { handle?: unknown; email?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = parseHandle(body.handle);
  if (!parsed.ok) return NextResponse.json({ error: parsed.reason }, { status: 400 });
  const email = parseEmail(body.email);
  if (!email) return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });

  try {
    const col = await reservations(config.mode);
    await releaseExpiredHolds(col, { $or: [{ handleKey: parsed.key }, { email }] });

    const mine = await col.findOne({ email, active: true });
    if (mine?.status === "paid") {
      return NextResponse.json(
        { error: `This email already holds @${mine.handle}.` },
        { status: 409 }
      );
    }
    if (mine && mine.handleKey === parsed.key && mine.orderId) {
      // Same person trying again: reuse the open order.
      return NextResponse.json({
        orderId: mine.orderId,
        keyId: config.keyId,
        amount: mine.amount,
        currency: mine.currency,
        handle: mine.handle,
        mode: config.mode,
        // Set RAZORPAY_HIDE_CONTACT=1 only after Razorpay support has made the
        // phone number optional on the account.
        hideContact: process.env.RAZORPAY_HIDE_CONTACT === "1",
      });
    }
    if (mine) {
      // They switched to another handle before paying: free the old hold.
      await col.updateOne(
        { _id: mine._id, status: "pending" },
        { $set: { status: "released" }, $unset: { active: "" } }
      );
    }

    const [taken, hasAccount] = await Promise.all([
      appHandleTaken(parsed.handle),
      appEmailHasAccount(email),
    ]);
    if (taken === true) {
      return NextResponse.json(
        { error: "That handle is already taken in the app." },
        { status: 409 }
      );
    }
    if (hasAccount === true) {
      return NextResponse.json(
        { error: "This email already has a HiiiPower account." },
        { status: 409 }
      );
    }
    if ((taken === null || hasAccount === null) && config.mode === "live") {
      return NextResponse.json(
        { error: "We couldn't check that handle. Try again." },
        { status: 503 }
      );
    }

    // Price by the visitor's country, worked out here so the browser can't pick it.
    const price = priceFor(requestCountry(request));
    const amount = minorUnits(price);

    let insertedId;
    try {
      const res = await col.insertOne({
        handle: parsed.handle,
        handleKey: parsed.key,
        email,
        status: "pending",
        active: true,
        amount,
        currency: price.currency,
        createdAt: new Date(),
        holdExpiresAt: holdExpiry(),
      });
      insertedId = res.insertedId;
    } catch (err) {
      if ((err as { code?: number }).code === 11000) {
        return NextResponse.json(
          { error: "Someone just claimed that handle. Try another one." },
          { status: 409 }
        );
      }
      throw err;
    }

    try {
      const order = await createRazorpayOrder({
        amount,
        currency: price.currency,
        receipt: `handle_${insertedId.toString()}`,
        handle: parsed.handle,
      });
      await col.updateOne({ _id: insertedId }, { $set: { orderId: order.id } });
      return NextResponse.json({
        orderId: order.id,
        keyId: config.keyId,
        amount: order.amount,
        currency: order.currency,
        handle: parsed.handle,
        mode: config.mode,
        // Set RAZORPAY_HIDE_CONTACT=1 only after Razorpay support has made the
        // phone number optional on the account.
        hideContact: process.env.RAZORPAY_HIDE_CONTACT === "1",
      });
    } catch (err) {
      await col.updateOne(
        { _id: insertedId },
        { $set: { status: "released" }, $unset: { active: "" } }
      );
      throw err;
    }
  } catch (err) {
    console.error("Handle claim failed:", err);
    return NextResponse.json(
      { error: "Something went wrong. Try again." },
      { status: 500 }
    );
  }
}
