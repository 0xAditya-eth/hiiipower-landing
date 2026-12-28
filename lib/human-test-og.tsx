import React from "react";

/** CAPTCHA box for link previews (Satori: flex only). */
export function CaptchaOg({ pct }: { pct?: number }) {
  const checked = pct === undefined || pct >= 70;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 22,
          backgroundColor: "#f2f1ec",
          borderRadius: 10,
          padding: "18px 30px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 48,
            height: 48,
            borderRadius: 6,
            backgroundColor: "#ffffff",
            border: `3px solid ${checked ? "#1aa260" : "#ff3366"}`,
            color: checked ? "#1aa260" : "#ff3366",
            fontSize: 34,
            fontWeight: 700,
          }}
        >
          <svg width="34" height="34" viewBox="0 0 24 24">
            {checked ? (
              <path d="M4 12.5l5 5L20 6" fill="none" stroke="#1aa260" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            ) : (
              <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="#ff3366" strokeWidth="3.5" strokeLinecap="round" />
            )}
          </svg>
        </div>
        <div style={{ display: "flex", fontSize: 32, color: "#1b1b1b", fontWeight: 600 }}>I&apos;m not a robot</div>
      </div>
    </div>
  );
}
