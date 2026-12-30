import { getClaimConfig } from "@/lib/handle-claims";
import { ClaimHandle } from "./claim-handle";

// Read the payment settings on every request, so the page always matches the
// API routes (which are dynamic too) and never a stale build.
export const dynamic = "force-dynamic";

export default function ClaimPage() {
  const config = getClaimConfig();
  // Only on Vercel preview deployments with payments not set up, show the
  // whole flow with a fake payment so the page can be reviewed. Never on
  // production, and never anywhere VERCEL_ENV isn't explicitly "preview".
  const demo = config.mode === "off" && process.env.VERCEL_ENV === "preview";
  return (
    <ClaimHandle
      mode={demo ? "demo" : config.mode}
      // Only names a missing setting (never a value), and only on previews.
      demoReason={demo ? config.offReason : undefined}
    />
  );
}
