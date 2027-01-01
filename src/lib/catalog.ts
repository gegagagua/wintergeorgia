import "server-only";
import { unstable_cache } from "next/cache";
import { routes as staticRoutes } from "@/content/routes";
import type { Route, RouteRegion, RouteSlug, ResortSlug, VehicleClass } from "@/content/types";
import { tbilisiDate } from "./dates";
import { dbEnabled } from "./db-enabled";

/** Cache tag for everything the admin can edit about routes and prices. */
export const CATALOG_TAG = "catalog";

/**
 * Routes as the admin sees them: database rows for price, distance, duration
 * and visibility, merged over the long-form copy in `content/routes.ts`.
 * Throws when the database is configured but unreachable.
 */
export async function loadRoutes(): Promise<Route[]> {
  if (!dbEnabled()) return staticRoutes;
  const [{ db }, s, { alias }, { and, eq, gte, isNull, lte, or, desc }] = await Promise.all([
    import("@/db/client"),
    import("@/db/schema"),
    import("drizzle-orm/pg-core"),
    import("drizzle-orm"),
  ]);
  const fromPoint = alias(s.points, "from_point");
  const toPoint = alias(s.points, "to_point");
  const today = tbilisiDate();

  const [rows, prices] = await Promise.all([
    db
      .select({ route: s.routes, from: fromPoint, to: toPoint })
      .from(s.routes)
      .innerJoin(fromPoint, eq(fromPoint.id, s.routes.fromPointId))
      .innerJoin(toPoint, eq(toPoint.id, s.routes.toPointId)),
    db
      .select()
      .from(s.routePrices)
      .where(
        and(
          lte(s.routePrices.validFrom, today),
          or(isNull(s.routePrices.validTo), gte(s.routePrices.validTo, today)),
        ),
      )
      .orderBy(desc(s.routePrices.validFrom)),
  ]);
  // A database that was never seeded must not blank the whole site.
  if (rows.length === 0) return staticRoutes;

  const order = new Map(staticRoutes.map((r, i) => [r.slug as string, i]));
  return rows
    .filter(({ route }) => route.active)
    .map(({ route, from, to }): Route => {
      const base = staticRoutes.find((r) => r.slug === route.slug);
      const i18n = (v: { en?: string; ru?: string; ka?: string } | null | undefined, fallback = "") => ({
        en: v?.en || fallback,
        ru: v?.ru || v?.en || fallback,
        ka: v?.ka || v?.en || fallback,
      });
      const routePrices: Route["prices"] = {};
      for (const p of prices) {
        const vc = p.vehicleClass as VehicleClass;
        // Newest validity window first, so the first hit wins.
        if (p.routeId === route.id && !routePrices[vc]) {
          routePrices[vc] = { priceUsd: p.priceCents / 100, maxPax: p.maxPax };
        }
      }
      return {
        ...base,
        slug: route.slug as RouteSlug,
        from: base?.from ?? i18n(from.nameI18n, from.slug),
        fromSlug: from.slug,
        to: base?.to ?? i18n(to.nameI18n, to.slug),
        toSlug: to.slug,
        toResort: base?.toResort ?? (to.kind === "resort" ? (to.slug as ResortSlug) : undefined),
        region: (route.region as RouteRegion | null) ?? base?.region ?? "cross-country",
        distanceKm: Number(route.distanceKm ?? base?.distanceKm ?? 0),
        durationMin: route.durationMin ?? base?.durationMin ?? 0,
        requires4x4: route.requires4x4,
        isScheduled: route.isScheduled,
        description: route.descriptionI18n ? i18n(route.descriptionI18n) : (base?.description ?? i18n(null)),
        prices: routePrices,
      };
    })
    .filter((r) => Object.keys(r.prices).length > 0)
    .sort((a, b) => (order.get(a.slug) ?? 999) - (order.get(b.slug) ?? 999));
}

const cachedRoutes = unstable_cache(loadRoutes, ["catalog-routes-usd"], {
  tags: [CATALOG_TAG],
  revalidate: 3600,
});

/** For rendering. Falls back to the copy in the repo if the database is down. */
export async function getRoutes(): Promise<Route[]> {
  try {
    return await cachedRoutes();
  } catch (err) {
    console.error("[catalog] database read failed, rendering bundled routes", err);
    return staticRoutes;
  }
}

export async function getRoute(slug: string): Promise<Route | undefined> {
  return (await getRoutes()).find((r) => r.slug === slug);
}
