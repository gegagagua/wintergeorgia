import type { MetadataRoute } from "next";
import { routing, type Locale } from "@/i18n/routing";
import { localeUrl } from "@/lib/site";
import { resorts } from "@/content/resorts";
import { getRoutes } from "@/lib/catalog";
import { events } from "@/content/events";
import { getArticles } from "@/lib/news";
import { places } from "@/content/places";
import { comparisons } from "@/content/comparisons";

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
  ) => {
    for (const locale of routing.locales) {
      entries.push({
        url: localeUrl(locale as Locale, path),
        // Only a real date: a fake "now" teaches Google to ignore the field.
        ...(lastModified ? { lastModified } : {}),
        priority,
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

  resorts.forEach((r) => pushForAllLocales(`/resorts/${r.slug}`, 0.9));
  (await getRoutes()).forEach((r) => pushForAllLocales(`/transfers/${r.slug}`, 0.95));
  events.forEach((e) => pushForAllLocales(`/events/${e.slug}`, 0.7));
  (await getArticles()).forEach((a) => {
    const base = a.template === "qa" ? "/answers" : "/journal";
    pushForAllLocales(`${base}/${a.slug}`, 0.6, a.updatedAt ?? a.publishedAt);
  });
  comparisons.forEach((c) => pushForAllLocales(`/compare/${c.slug}`, 0.7));
  places.forEach((p) =>
    pushForAllLocales(`/things-to-do/${p.resort}/${p.slug}`, 0.5),
  );

  // Things-to-do per resort index pages
  resorts.forEach((r) => pushForAllLocales(`/things-to-do/${r.slug}`, 0.7));

  return entries;
}
