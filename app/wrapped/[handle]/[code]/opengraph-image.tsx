import { ACCENT, ogContentType, ogSize, renderOgCard } from "@/lib/og-card";
import { WRAPPED_YEAR, fmtMoney } from "@/lib/data-wrapped";
import { readSharedWrapped } from "./result";

export const alt = `A ${WRAPPED_YEAR} Data Wrapped from HiiiPower`;
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image({
  params,
}: {
  params: Promise<{ handle: string; code: string }>;
}) {
  const shared = await readSharedWrapped(params);
  const title = shared
    ? `What big tech made off @${shared.handle} in ${WRAPPED_YEAR}`
    : `Your ${WRAPPED_YEAR} Data Wrapped`;
  const hook = shared
    ? `${fmtMoney(shared.result.lifetime)} since ${shared.result.sinceYear}. See yours at hiiipower.app/your-worth`
    : "What big tech made off you this year.";
  return renderOgCard({
    title,
    hook,
    children: (
      <div
        style={{
          display: "flex",
          fontFamily: "Syne",
          fontSize: 150,
          fontWeight: 800,
          color: ACCENT,
          lineHeight: 0.9,
        }}
      >
        {shared ? fmtMoney(shared.result.total) : "$"}
      </div>
    ),
  });
}
