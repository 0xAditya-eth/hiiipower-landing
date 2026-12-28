import { ACCENT } from "@/lib/og-card";

/** 100 dots, one per percent of a feed: white = known, pink = strangers. */
export function OgDots({ strangerPct }: { strangerPct: number }) {
  const known = 100 - strangerPct;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", width: 25 * 20, gap: 0 }}>
      {Array.from({ length: 100 }).map((_, i) => (
        <div
          key={i}
          style={{
            width: 20,
            height: 20,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: 6,
              backgroundColor: i < known ? "#f2f1ec" : ACCENT,
              opacity: i < known ? 1 : 0.55,
            }}
          />
        </div>
      ))}
    </div>
  );
}
