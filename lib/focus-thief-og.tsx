import React from "react";
import { ACCENT, MUTED } from "@/lib/og-card";

const COLS = 36;
const ROWS = 3;

/** Three rows of minutes for OG cards: a pink tick every `every` cells, glow after it. */
export function PingStrip({ every = 9, glow = 5 }: { every?: number; glow?: number }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {Array.from({ length: ROWS }).map((_, r) => (
        <div key={r} style={{ display: "flex", gap: 6 }}>
          {Array.from({ length: COLS }).map((_, c) => {
            const i = r * COLS + c;
            const k = i % every;
            const color = k === 0 ? ACCENT : k <= glow ? `${ACCENT}55` : `${MUTED}44`;
            return <div key={c} style={{ width: 16, height: 34, backgroundColor: color }} />;
          })}
        </div>
      ))}
    </div>
  );
}
