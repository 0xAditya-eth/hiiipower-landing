import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WRAPPED_YEAR, fmtMoney, fmtNum, sharePath } from "@/lib/data-wrapped";
import { readSharedWrapped } from "./result";
import { SharedWrappedView } from "@/components/data-wrapped/shared-wrapped-view";

/**
 * Shared results: /wrapped/<handle>/<code>. The code carries the answers
 * (region, apps, hours a day), so nothing is stored. These pages are not
 * indexed; /your-worth is the page for search.
 */
type Params = { params: Promise<{ handle: string; code: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const shared = await readSharedWrapped(params);
  if (!shared) return {};
  const { handle, result } = shared;
  const title = `Big tech made ${fmtMoney(result.total)} off @${handle} in ${WRAPPED_YEAR}`;
  const description = `About ${fmtNum(result.adsYear)} ads seen this year. ${result.topApp.name} made the most. See yours in about 20 seconds.`;
  const url = sharePath(handle, shared.input);
  return {
    title: { absolute: title },
    description,
    robots: { index: false, follow: true },
    alternates: { canonical: "/your-worth" },
    openGraph: { title, description, url, siteName: "HiiiPower", type: "website", locale: "en_US" },
    twitter: { card: "summary_large_image", title, description, creator: "@hiiipower_zk" },
  };
}

export default async function SharedWrappedPage({ params }: Params) {
  const shared = await readSharedWrapped(params);
  if (!shared) notFound();
  return <SharedWrappedView handle={shared.handle} result={shared.result} />;
}
