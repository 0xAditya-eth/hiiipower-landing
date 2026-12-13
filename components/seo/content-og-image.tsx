import { ACCENT, renderOgCard } from "@/lib/og-card";
import { getContentPage } from "@/lib/content-pages";

/** Link-preview card for a content page: its heading on the site's OG frame. */
export function renderContentOgImage(slug: string) {
  const page = getContentPage(slug);
  return renderOgCard({
    title: page.heading,
    hook: "Real people. Real moments. Real power.",
    children: (
      <div
        style={{
          display: "flex",
          width: 120,
          height: 6,
          borderRadius: 999,
          backgroundColor: ACCENT,
        }}
      />
    ),
  });
}
