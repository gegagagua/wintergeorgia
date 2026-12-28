import { routing, type Locale } from "./routing";

export type Href = string | { pathname: string; query?: Record<string, string> };

/** Site path with its language prefix: `/prices` is `/ka/prices` in Georgian and stays as is in English. */
export function localePath(href: Href, locale: string): string {
  const path = typeof href === "string" ? href : `${href.pathname}?${new URLSearchParams(href.query)}`;
  if (!path.startsWith("/") || path.startsWith("//") || locale === routing.defaultLocale) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path.replace(/^\/(?=[?#])/, "")}`;
}

/** The opposite: the path without its language prefix. */
export function stripLocale(pathname: string): string {
  const [, first] = pathname.split("/");
  if (!(routing.locales as readonly string[]).includes(first ?? "")) return pathname;
  return pathname.slice(first!.length + 1) || "/";
}

export function getPathname({ href, locale }: { href: Href; locale: Locale }): string {
  return localePath(href, locale);
}
