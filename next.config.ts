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
  // Title and description always in <head>: Next otherwise streams them into <body> on filtered lists.
  htmlLimitedBots: /.*/,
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
    // Items that turned out to be wrong or could not be confirmed.
    for (const [from, to] of [
      ["/journal/gudauri-opens-december-14", "/journal/ski-season-opens-december-20-2026"],
      ["/journal/gudauri-season-opening-party", "/journal/ski-season-opens-december-20-2026"],
      ["/journal/lift-pass-price-2026-27", "/prices"],
      ["/journal/gudauri-new-kobi-gondola-section", "/resorts/gudauri"],
      ["/journal/gudauri-cat-skiing-chaukhi", "/resorts/gudauri"],
      ["/journal/bakuriani-didveli-children-ski-school", "/resorts/bakuriani"],
      ["/journal/bakuriani-apres-ski-new-wine-bar", "/resorts/bakuriani"],
      ["/journal/bakuriani-biathlon-world-cup-training", "/resorts/bakuriani"],
      ["/journal/tetnuldi-upper-chair-reopens-after-overhaul", "/resorts/tetnuldi"],
      ["/journal/tetnuldi-backcountry-route-guida-dalla-mestia", "/resorts/tetnuldi"],
      ["/journal/tetnuldi-avalanche-safety-course-december", "/resorts/tetnuldi"],
      ["/journal/hatsvali-cafe-renovation", "/resorts/hatsvali"],
      ["/journal/hatsvali-family-ski-weekend-january", "/resorts/hatsvali"],
      ["/journal/hatsvali-skinning-track-mestia", "/resorts/hatsvali"],
      ["/journal/goderdzi-new-upper-lift-online", "/resorts/goderdzi"],
      ["/journal/goderdzi-batumi-driver-meetup", "/resorts/goderdzi"],
      ["/journal/goderdzi-storm-skier-primer", "/resorts/goderdzi"],
      ["/journal/kazbegi-stepantsminda-winter-service", "/resorts/kazbegi"],
      ["/journal/kazbegi-winter-day-trip-guide", "/resorts/kazbegi"],
      ["/journal/kazbegi-ice-climbing-festival", "/resorts/kazbegi"],
      ["/things-to-do/gudauri/gudauri-paragliding", "/things-to-do/gudauri"],
      ["/things-to-do/gudauri/gudauri-cozy-corner", "/things-to-do/gudauri"],
      ["/things-to-do/gudauri/gudauri-black-bar", "/things-to-do/gudauri"],
      ["/things-to-do/gudauri/gudauri-rent-and-ride", "/things-to-do/gudauri"],
      ["/things-to-do/bakuriani/bakuriani-tubing-park", "/things-to-do/bakuriani"],
      ["/things-to-do/bakuriani/bakuriani-ski-school-alpina", "/things-to-do/bakuriani"],
      ["/things-to-do/kazbegi/kazbegi-freeride-guides", "/things-to-do/kazbegi"],
      ["/things-to-do/tetnuldi/mestia-cafe-laila", "/things-to-do/hatsvali/mestia-cafe-laila"],
      ["/events/gudauri-season-opening-2026", "/events"],
      ["/events/new-year-in-gudauri", "/events"],
      ["/events/bakuriani-freestyle-cup", "/events"],
      ["/events/mestia-heliski-week", "/events"],
    ]) {
      for (const prefix of ["", "/ru", "/ka"]) {
        redirects.push({ source: `${prefix}${from}`, destination: `${prefix}${to}`, permanent: true });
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
