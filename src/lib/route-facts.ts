import { usd } from "./money";
import type { Route } from "@/content/types";
import type { Locale } from "@/i18n/routing";

const UNITS: Record<Locale, [string, string]> = { en: ["h", "min"], ru: ["ч", "мин"], ka: ["სთ", "წთ"] };

function fact(route: Route, name: string, locale: Locale): string | null {
  if (name === "km") return String(route.distanceKm);
  if (name === "time") {
    const [h, m] = [Math.floor(route.durationMin / 60), route.durationMin % 60];
    return [h ? `${h} ${UNITS[locale][0]}` : "", m ? `${m} ${UNITS[locale][1]}` : ""].filter(Boolean).join(" ");
  }
  if (name === "seat") return route.prices.shared ? usd(route.prices.shared.priceUsd) : null;
  if (name === "car") {
    const cars = [route.prices.sedan, route.prices.minivan, route.prices.suv4x4].flatMap((p) => (p ? [p.priceUsd] : []));
    return cars.length > 0 ? usd(Math.min(...cars)) : null;
  }
  return null;
}

/**
 * Fills `{route-slug.km|time|seat|car}` with today's figures, so a price in a
 * text is never older than the price at booking. Returns null when a route or
 * price no longer exists: the caller leaves that text out.
 */
export function fillRouteFacts(text: string, routes: Route[], locale: Locale): string | null {
  let missing = false;
  const filled = text.replace(/\{([a-z-]+)\.([a-z]+)\}/g, (_, slug: string, name: string) => {
    const route = routes.find((r) => r.slug === slug);
    const value = route ? fact(route, name, locale) : null;
    if (value === null) missing = true;
    return value ?? "";
  });
  return missing ? null : filled;
}
