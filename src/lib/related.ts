import { getTranslations } from "next-intl/server";
import { getRoutes } from "./catalog";
import { resorts } from "@/content/resorts";
import { roads } from "@/content/roads";
import { getArticles } from "./news";
import type { Locale } from "@/i18n/routing";
import type { ResortSlug, RouteSlug, RoadSlug } from "@/content/types";

export type Related = {
  href: string;
  title: string;
  kicker?: string;
};

/**
 * All related-links logic lives here so a change to the rules updates every
 * page uniformly. Each helper returns the 2–5 strongest contextual links.
 */

export async function relatedForResort(slug: ResortSlug, locale: Locale, limit = 6): Promise<Related[]> {
  const t = await getTranslations({ locale, namespace: "route" });
  const routes = await getRoutes();
  const r = resorts.find((x) => x.slug === slug);
  if (!r) return [];
  const articles = await getArticles();
  const list: Related[] = [];

  // All routes serving this resort.
  for (const rt of routes.filter((rt) => rt.toResort === slug)) {
    list.push({
      href: `/transfers/${rt.slug}`,
      title: `${rt.from[locale]} → ${rt.to[locale]}`,
      kicker: t("kindTransfer"),
    });
  }

  // Road status for every road that serves this resort.
  for (const road of roads.filter((rd) => rd.serves.includes(slug))) {
    list.push({
      href: `/road-status`,
      title: road.name[locale],
      kicker: t("kindRoad"),
    });
  }

  // Journal entries tagged with this resort.
  for (const a of articles.filter((x) => x.resort === slug && !x.draft).slice(0, 3)) {
    list.push({
      href: a.template === "qa" ? `/answers/${a.slug}` : `/journal/${a.slug}`,
      title: a.title[locale],
      kicker: a.template === "qa" ? t("kindAnswer") : t("kindArticle"),
    });
  }

  return dedupe(list).slice(0, limit);
}

export async function relatedForRoute(slug: RouteSlug, locale: Locale, limit = 6): Promise<Related[]> {
  const t = await getTranslations({ locale, namespace: "route" });
  const routes = await getRoutes();
  const r = routes.find((x) => x.slug === slug);
  if (!r) return [];
  const articles = await getArticles();
  const list: Related[] = [];

  // Destination resort.
  if (r.toResort) {
    const resort = resorts.find((x) => x.slug === r.toResort);
    if (resort) {
      list.push({
        href: `/resorts/${resort.slug}`,
        title: resort.name[locale],
        kicker: t("kindResort"),
      });
    }
  }

  // Reverse route (if one exists).
  const reverse = routes.find(
    (x) => x.fromSlug === r.toSlug && x.toSlug === r.fromSlug,
  );
  if (reverse) {
    list.push({
      href: `/transfers/${reverse.slug}`,
      title: `${reverse.from[locale]} → ${reverse.to[locale]}`,
      kicker: t("kindReturn"),
    });
  }

  // Nearby routes (sharing an endpoint).
  for (const near of routes
    .filter(
      (x) =>
        x.slug !== r.slug &&
        (x.fromSlug === r.fromSlug ||
          x.toSlug === r.toSlug ||
          x.fromSlug === r.toSlug ||
          x.toSlug === r.fromSlug),
    )
    .slice(0, 2)) {
    list.push({
      href: `/transfers/${near.slug}`,
      title: `${near.from[locale]} → ${near.to[locale]}`,
      kicker: t("kindNearby"),
    });
  }

  // Roads this route uses — the Jvari/Goderdzi pass pages matter.
  if (r.toResort) {
    for (const road of roads.filter((rd) => rd.serves.includes(r.toResort!))) {
      list.push({
        href: `/road-status`,
        title: road.name[locale],
        kicker: t("kindRoad"),
      });
    }
  }

  // Answers tagged with this route or its resort.
  for (const a of articles
    .filter(
      (x) =>
        x.template === "qa" &&
        (x.ctaRoute === r.slug || x.route === r.slug || (r.toResort && x.resort === r.toResort)),
    )
    .slice(0, 3)) {
    list.push({
      href: `/answers/${a.slug}`,
      title: a.title[locale],
      kicker: t("kindAnswer"),
    });
  }

  return dedupe(list).slice(0, limit);
}

export async function relatedForRoad(slug: RoadSlug, locale: Locale, limit = 6): Promise<Related[]> {
  const t = await getTranslations({ locale, namespace: "route" });
  const routes = await getRoutes();
  const road = roads.find((x) => x.slug === slug);
  if (!road) return [];
  const list: Related[] = [];

  // Every route touching a resort this road serves.
  for (const resortSlug of road.serves) {
    for (const rt of routes.filter((r) => r.toResort === resortSlug)) {
      list.push({
        href: `/transfers/${rt.slug}`,
        title: `${rt.from[locale]} → ${rt.to[locale]}`,
        kicker: t("kindTransfer"),
      });
    }
    const resort = resorts.find((x) => x.slug === resortSlug);
    if (resort) {
      list.push({
        href: `/resorts/${resort.slug}`,
        title: resort.name[locale],
        kicker: t("kindResort"),
      });
    }
  }

  return dedupe(list).slice(0, limit);
}

export async function relatedForArticle(slug: string, locale: Locale, limit = 6): Promise<Related[]> {
  const t = await getTranslations({ locale, namespace: "route" });
  const routes = await getRoutes();
  const articles = await getArticles();
  const a = articles.find((x) => x.slug === slug);
  if (!a) return [];
  const list: Related[] = [];

  if (a.resort) {
    const resort = resorts.find((x) => x.slug === a.resort);
    if (resort)
      list.push({
        href: `/resorts/${resort.slug}`,
        title: resort.name[locale],
        kicker: t("kindResort"),
      });
  }
  if (a.route || a.ctaRoute) {
    const route = routes.find((x) => x.slug === (a.ctaRoute ?? a.route));
    if (route)
      list.push({
        href: `/transfers/${route.slug}`,
        title: `${route.from[locale]} → ${route.to[locale]}`,
        kicker: t("kindTransfer"),
      });
  }

  for (const other of articles
    .filter(
      (x) =>
        x.slug !== a.slug &&
        (x.resort === a.resort || x.route === a.route || x.template === a.template),
    )
    .slice(0, 3)) {
    list.push({
      href: other.template === "qa" ? `/answers/${other.slug}` : `/journal/${other.slug}`,
      title: other.title[locale],
      kicker: other.template === "qa" ? t("kindAnswer") : t("kindArticle"),
    });
  }

  return dedupe(list).slice(0, limit);
}

function dedupe(items: Related[]) {
  const seen = new Set<string>();
  return items.filter((i) => {
    if (seen.has(i.href)) return false;
    seen.add(i.href);
    return true;
  });
}
