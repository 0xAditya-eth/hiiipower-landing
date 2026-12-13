import crypto from "crypto";
import { NextResponse } from "next/server";
import { parseEmail, parseHandle } from "@/lib/handles";
import { getClaimConfig, reservations } from "@/lib/handle-claims";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function authorised(request: Request): boolean {
  const token = process.env.HANDLE_LOOKUP_TOKEN || "";
  const header = request.headers.get("authorization") || "";
  const given = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token || !given) return false;
  const a = Buffer.from(token);
  const b = Buffer.from(given);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/**
 * GET /api/handles/lookup?handle=name  or  ?email=someone@example.com
 * For the app backend only (Bearer HANDLE_LOOKUP_TOKEN). At sign-up the app
 * can give a paid handle to the account with that email, and refuse it to
 * everyone else.
 */
export async function GET(request: Request) {
  if (!authorised(request)) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }
  const config = getClaimConfig();
  if (config.mode === "off") return NextResponse.json({ reserved: false });

  const params = new URL(request.url).searchParams;
  const col = await reservations(config.mode);

  if (params.has("handle")) {
    const parsed = parseHandle(params.get("handle"));
    if (!parsed.ok) return NextResponse.json({ reserved: false });
    const doc = await col.findOne({ handleKey: parsed.key, status: "paid", active: true });
    return NextResponse.json(
      doc ? { reserved: true, handle: doc.handle, email: doc.email } : { reserved: false }
    );
  }
  const email = parseEmail(params.get("email"));
  if (!email) return NextResponse.json({ error: "Give handle or email" }, { status: 400 });
  const doc = await col.findOne({ email, status: "paid", active: true });
  return NextResponse.json(
    doc ? { reserved: true, handle: doc.handle, email: doc.email } : { reserved: false }
  );
}
