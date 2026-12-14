import { NextResponse } from "next/server";
import {
  addToWaitlist,
  getClaimConfig,
  markPaid,
  reservations,
  webhookSignatureValid,
} from "@/lib/handle-claims";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RazorpayEvent = {
  event?: string;
  payload?: {
    order?: { entity?: { id?: string } };
    payment?: { entity?: { id?: string; order_id?: string; amount?: number } };
  };
};

/**
 * POST /api/handles/webhook (Razorpay webhook, events order.paid and
 * payment.captured). Checked with X-Razorpay-Signature over the raw body.
 */
export async function POST(request: Request) {
  const raw = await request.text();
  const signature = request.headers.get("x-razorpay-signature") || "";
  if (!webhookSignatureValid(raw, signature)) {
    return NextResponse.json({ error: "Bad signature" }, { status: 400 });
  }

  const config = getClaimConfig();
  if (config.mode === "off") return NextResponse.json({ ok: true, skipped: true });

  let event: RazorpayEvent;
  try {
    event = JSON.parse(raw) as RazorpayEvent;
  } catch {
    return NextResponse.json({ error: "Bad body" }, { status: 400 });
  }
  if (event.event !== "order.paid" && event.event !== "payment.captured") {
    return NextResponse.json({ ok: true, ignored: event.event });
  }

  const payment = event.payload?.payment?.entity;
  const orderId = event.payload?.order?.entity?.id || payment?.order_id;
  if (!orderId || !payment?.id) return NextResponse.json({ ok: true, ignored: "no order" });

  try {
    const col = await reservations(config.mode);
    const result = await markPaid(col, orderId, payment.id, payment.amount);
    if (result.ok) await addToWaitlist(config.mode, result.email);
    // Always answer 200 for a valid event so Razorpay doesn't retry forever.
    return NextResponse.json({ ok: true, result: result.ok ? "paid" : result.reason });
  } catch (err) {
    console.error("Handle webhook failed:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
