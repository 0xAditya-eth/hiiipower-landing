import React from "react";
import { ACCENT, MUTED } from "@/lib/og-card";

const COLS = 24;
const ROWS = 4;

/** Four rows of month dots for OG cards; the last `pinkPercent` are pink. */
export function DotRows({ pinkPercent }: { pinkPercent: number }) {
  const total = COLS * ROWS;
  const pink = Math.round((pinkPercent / 100) * total);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {Array.from({ length: ROWS }).map((_, r) => (
        <div key={r} style={{ display: "flex", gap: 10 }}>
          {Array.from({ length: COLS }).map((_, c) => {
            const i = r * COLS + c;
            return (
              <div
                key={c}
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 11,
                  backgroundColor: i >= total - pink ? ACCENT : `${MUTED}44`,
                }}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}
