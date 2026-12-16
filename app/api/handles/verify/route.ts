import { NextResponse } from "next/server";
import {
  addToWaitlist,
  checkoutSignatureValid,
  getClaimConfig,
  markPaid,
  reservations,
} from "@/lib/handle-claims";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/handles/verify { orderId, paymentId, signature }
 * Called by the page after Razorpay Checkout succeeds. The webhook does the
 * same job, so a closed tab still ends with the handle locked.
 */
export async function POST(request: Request) {
  const config = getClaimConfig();
  if (config.mode === "off") {
    return NextResponse.json({ error: "Claims aren't open yet." }, { status: 503 });
  }
  let body: { orderId?: unknown; paymentId?: unknown; signature?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const { orderId, paymentId, signature } = body;
  if (
    typeof orderId !== "string" ||
    typeof paymentId !== "string" ||
    typeof signature !== "string"
  ) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  try {
    const col = await reservations(config.mode);
    // Use the order id we stored, not only the one the browser sent.
    const doc = await col.findOne({ orderId });
    if (!doc?.orderId) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    if (!checkoutSignatureValid(doc.orderId, paymentId, signature)) {
      return NextResponse.json({ error: "Payment could not be verified." }, { status: 400 });
    }
    const result = await markPaid(col, doc.orderId, paymentId);
    if (!result.ok) {
      const message =
        result.reason === "needs_refund"
          ? "Your payment went through, but the handle was taken before it finished. We'll refund you."
          : "Payment could not be verified.";
      return NextResponse.json({ error: message, reason: result.reason }, { status: 409 });
    }
    await addToWaitlist(config.mode, result.email);
    return NextResponse.json({ ok: true, handle: result.handle, email: result.email });
  } catch (err) {
    console.error("Handle verify failed:", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
