import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { CONTENT_PAGES } from "@/lib/content-pages";

// No lastModified: a build-time date changes on every deploy, and Google
// learns to ignore dates that always change. Add real per-page edit dates
// here only if they are kept accurate.
const pages: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "", changeFrequency: "weekly", priority: 1 },
  { path: "/learn-more", changeFrequency: "weekly", priority: 0.9 },
  { path: "/ai-or-not", changeFrequency: "weekly", priority: 0.8 },
  { path: "/your-worth", changeFrequency: "weekly", priority: 0.8 },
  { path: "/wrapped", changeFrequency: "weekly", priority: 0.8 },
  { path: "/life-on-phone", changeFrequency: "weekly", priority: 0.8 },
  ...CONTENT_PAGES.map((p) => ({
    path: `/${p.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  })),
  { path: "/invite", changeFrequency: "monthly", priority: 0.6 },
  { path: "/download", changeFrequency: "monthly", priority: 0.6 },
  { path: "/support", changeFrequency: "monthly", priority: 0.5 },
  { path: "/privacy", changeFrequency: "monthly", priority: 0.3 },
  { path: "/tos", changeFrequency: "monthly", priority: 0.3 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map(({ path, changeFrequency, priority }) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency,
    priority,
  }));
}
