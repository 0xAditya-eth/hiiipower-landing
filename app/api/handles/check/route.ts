import { NextResponse } from "next/server";
import { parseHandle } from "@/lib/handles";
import { appHandleTaken } from "@/lib/app-accounts";
import {
  getClaimConfig,
  releaseExpiredHolds,
  reservations,
} from "@/lib/handle-claims";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/handles/check?handle=name */
export async function GET(request: Request) {
  const raw = new URL(request.url).searchParams.get("handle");
  const parsed = parseHandle(raw);
  if (!parsed.ok) {
    return NextResponse.json({ available: false, reason: parsed.reason });
  }

  const config = getClaimConfig();
  if (config.mode === "off") {
    return NextResponse.json(
      { available: false, reason: "Claims aren't open yet." },
      { status: 503 }
    );
  }

  try {
    const col = await reservations(config.mode);
    await releaseExpiredHolds(col, { handleKey: parsed.key });
    const held = await col.findOne({ handleKey: parsed.key, active: true });
    if (held) {
      return NextResponse.json({
        available: false,
        handle: parsed.handle,
        reason:
          held.status === "paid"
            ? "Someone already claimed that handle."
            : "Someone is claiming that handle right now. Try again in a few minutes.",
      });
    }

    const taken = await appHandleTaken(parsed.handle);
    if (taken === true) {
      return NextResponse.json({
        available: false,
        handle: parsed.handle,
        reason: "That handle is already taken in the app.",
      });
    }
    if (taken === null && config.mode === "live") {
      return NextResponse.json(
        { available: false, reason: "We couldn't check that handle. Try again." },
        { status: 503 }
      );
    }

    return NextResponse.json({ available: true, handle: parsed.handle });
  } catch (err) {
    console.error("Handle check failed:", err);
    return NextResponse.json(
      { available: false, reason: "We couldn't check that handle. Try again." },
      { status: 503 }
    );
  }
}
