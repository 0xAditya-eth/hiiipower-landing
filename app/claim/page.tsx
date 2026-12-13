import { getClaimConfig } from "@/lib/handle-claims";
import { ClaimHandle } from "./claim-handle";

export default function ClaimPage() {
  const config = getClaimConfig();
  // On Vercel previews without keys, show the whole flow with a fake payment
  // so the page can be reviewed. Never on production.
  const demo = config.mode === "off" && process.env.VERCEL_ENV !== "production";
  return (
    <ClaimHandle
      mode={demo ? "demo" : config.mode}
      priceLabel={config.priceLabel}
    />
  );
}
