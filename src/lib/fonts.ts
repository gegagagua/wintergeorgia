import localFont from "next/font/local";

/**
 * Noto Georgian in two halves. The Latin half (with digits and signs) loads on
 * every page through next/font. The Georgian half is declared in globals.css
 * for Georgian letters only, so English and Russian readers barely need it;
 * Georgian pages ask for it up front with `georgianFonts`.
 * Rebuild with fonttools: `pyftsubset <font>.ttf --unicodes=... --flavor=woff2`,
 * and give the files in public/fonts a new version number, browsers keep them
 * for a year. Licence: src/fonts/OFL.txt.
 */
export const sans = localFont({
  src: "../fonts/noto-sans-latin.woff2",
  weight: "300 700",
  display: "swap",
  variable: "--font-noto-sans-latin",
});

export const serif = localFont({
  src: "../fonts/noto-serif-latin.woff2",
  weight: "600",
  display: "swap",
  variable: "--font-noto-serif-latin",
});

/** Russian pages need these for every word. From the Noto Sans and Noto Serif families, same licence. */
export const cyrillicFonts = ["/fonts/noto-sans-cyrillic-v1.woff2", "/fonts/noto-serif-cyrillic-v1.woff2"];

export const georgianFonts = ["/fonts/noto-sans-georgian-v1.woff2", "/fonts/noto-serif-georgian-v1.woff2"];
