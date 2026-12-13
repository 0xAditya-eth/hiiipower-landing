import { readFile } from "node:fs/promises";
import { join } from "node:path";

// The OG images use static TTF files kept in the repo (Satori can't read
// woff2). They are the same files Google Fonts serves for Syne 800 and
// DM Sans 500; reading them locally means builds never fetch Google Fonts.

export type OgFonts = {
  display: ArrayBuffer;
  body: ArrayBuffer;
};

async function loadFont(file: string): Promise<ArrayBuffer> {
  const bytes = await readFile(join(process.cwd(), "assets/og-fonts", file));
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}

let fontsPromise: Promise<OgFonts> | null = null;

/** Cached Syne + DM Sans for all OG routes. */
export function getOgFonts(): Promise<OgFonts> {
  if (!fontsPromise) {
    fontsPromise = Promise.all([
      loadFont("Syne-800.ttf"),
      loadFont("DMSans-500.ttf"),
    ]).then(([display, body]) => ({ display, body }));
  }
  return fontsPromise;
}
