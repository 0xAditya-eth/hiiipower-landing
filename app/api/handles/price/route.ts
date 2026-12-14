import { NextResponse } from "next/server";
import { priceFor, priceLabel, requestCountry } from "@/lib/handle-pricing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/handles/price: the claim price for the visitor's country. */
export async function GET(request: Request) {
  const price = priceFor(requestCountry(request));
  return NextResponse.json(
    { currency: price.currency, amount: price.amount, label: priceLabel(price) },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
