import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin({
  requestConfig: "./src/i18n/request.ts",
  // Messages are compiled at build time, so browsers skip the message parser.
  experimental: { messages: { path: "./messages", locales: "infer", format: "json", precompile: true } },
});

// Permanent 301 for every QA slug that used to live under /journal. Keeps the
// indexing we already earned. Any new QA slug should be added here as soon as
// it is created in content-pages.ts.
const QA_SLUGS = [
  "is-jvari-pass-open",
  "do-i-need-snow-chains-georgia",
  "tbilisi-to-gudauri-how-to-get-there",
  "how-much-is-taxi-tbilisi-gudauri",
  "is-gudauri-open-today",
  "gudauri-lift-pass-price",
  "how-long-tbilisi-to-gudauri",
  "tbilisi-airport-night-arrival",
  "can-you-drive-to-gudauri-yourself",
  "how-to-get-to-mestia-in-winter",
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [60, 75],
    // Photos in /public only change with a deploy.
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
      { protocol: "https", hostname: "plus.unsplash.com", pathname: "/**" },
    ],
  },
  typedRoutes: true,
  async headers() {
    return [
      {
        // The version is in the file name.
        source: "/fonts/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
  async redirects() {
    const redirects: Array<{
      source: string;
      destination: string;
      permanent: boolean;
    }> = [];
    // A one-day road alert that kept telling visitors the pass was closed.
    for (const prefix of ["", "/ru", "/ka"]) {
      redirects.push({
        source: `${prefix}/journal/jvari-pass-closed-avalanche`,
        destination: `${prefix}/road-status`,
        permanent: true,
      });
    }
    // News that turned out to be wrong, and a price list that /prices replaces.
    for (const [from, to] of [
      ["gudauri-opens-december-14", "/journal/ski-season-opens-december-20-2026"],
      ["gudauri-season-opening-party", "/journal/ski-season-opens-december-20-2026"],
      ["lift-pass-price-2026-27", "/prices"],
    ]) {
      for (const prefix of ["", "/ru", "/ka"]) {
        redirects.push({ source: `${prefix}/journal/${from}`, destination: `${prefix}${to}`, permanent: true });
      }
    }
    for (const slug of QA_SLUGS) {
      redirects.push({
        source: `/journal/${slug}`,
        destination: `/answers/${slug}`,
        permanent: true,
      });
      for (const locale of ["ru", "ka"]) {
        redirects.push({
          source: `/${locale}/journal/${slug}`,
          destination: `/${locale}/answers/${slug}`,
          permanent: true,
        });
      }
    }
    return redirects;
  },
};

export default withNextIntl(nextConfig);
