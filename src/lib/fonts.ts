import localFont from "next/font/local";

/**
 * Noto Georgian, cut down to Latin, modern Georgian and the signs the site uses
 * (two files instead of seven). To add characters, rebuild with fonttools:
 * `pyftsubset <font>.ttf --unicodes=... --flavor=woff2 --no-hinting`.
 * Licence: src/fonts/OFL.txt.
 */
export const sans = localFont({
  src: "../fonts/noto-sans-georgian.woff2",
  weight: "300 700",
  display: "swap",
  variable: "--font-noto-sans-georgian",
});

export const serif = localFont({
  src: "../fonts/noto-serif-georgian.woff2",
  weight: "600",
  display: "swap",
  variable: "--font-noto-serif-georgian",
});
