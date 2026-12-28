import type { MetadataRoute } from "next";
import { routing, type Locale } from "@/i18n/routing";
import { localeUrl, siteUrl } from "@/lib/site";
import { resorts } from "@/content/resorts";
import { getRoutes } from "@/lib/catalog";
import { getPlaces, getUpcomingEvents } from "@/lib/content";
import { getArticles } from "@/lib/news";
import { comparisons } from "@/content/comparisons";
import { articleImage, resortImages, routeImages } from "@/lib/images";

const paths: string[] = [
  "/",
  "/transfers",
  "/resorts",
  "/snow-report",
  "/road-status",
  "/prices",
  "/things-to-do",
  "/events",
  "/journal",
  "/answers",
  "/compare",
  "/partners",
  "/about",
  "/webcams",
  "/terms",
  "/privacy",
  "/cancellation",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];

  const pushForAllLocales = (
    path: string,
    priority: number,
    lastModified?: string,
    image?: string,
  ) => {
    for (const locale of routing.locales) {
      entries.push({
        url: localeUrl(locale as Locale, path),
        // Only a real date: a fake "now" teaches Google to ignore the field.
        ...(lastModified ? { lastModified } : {}),
        priority,
        ...(image ? { images: [`${siteUrl()}${image}`] } : {}),
        alternates: {
          languages: Object.fromEntries([
            ...routing.locales.map((l) => [l, localeUrl(l as Locale, path)]),
            ["x-default", localeUrl(routing.defaultLocale, path)],
          ]),
        },
      });
    }
  };

  paths.forEach((p) =>
    pushForAllLocales(p, p === "/" ? 1 : 0.7),
  );

  resorts.forEach((r) => pushForAllLocales(`/resorts/${r.slug}`, 0.9, undefined, resortImages[r.slug].src));
  (await getRoutes()).forEach((r) => pushForAllLocales(`/transfers/${r.slug}`, 0.95, undefined, routeImages[r.slug]?.src));
  (await getUpcomingEvents()).forEach((e) => pushForAllLocales(`/events/${e.slug}`, 0.7));
  (await getArticles()).filter((a) => !a.draft).forEach((a) => {
    const base = a.template === "qa" ? "/answers" : "/journal";
    pushForAllLocales(`${base}/${a.slug}`, 0.6, a.updatedAt ?? a.publishedAt, articleImage(a));
  });
  comparisons.forEach((c) => pushForAllLocales(`/compare/${c.slug}`, 0.7));
  const places = await getPlaces();
  places.forEach((p) =>
    pushForAllLocales(`/things-to-do/${p.resort}/${p.slug}`, 0.5),
  );

  // Things-to-do per resort index pages
  // Empty lists are noindex.
  resorts
    .filter((r) => places.some((p) => p.resort === r.slug))
    .forEach((r) => pushForAllLocales(`/things-to-do/${r.slug}`, 0.7));

  return entries;
}
