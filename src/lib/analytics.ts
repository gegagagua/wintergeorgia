import type { VehicleClass } from "@/content/types";

/**
 * One typed `track(event, props)` for Google Analytics, Plausible and the
 * `window.__gw_event` hook that browser tests listen to.
 *
 * Names GA4 already has reports for (select_item, view_item, begin_checkout,
 * purchase) are kept as Google spells them. Never pass a name, phone, email,
 * address or booking reference: Google forbids it and the privacy page says so.
 */
export type AnalyticsEvent =
  // Clicks (src/components/click-tracker.tsx)
  | "select_item" // a transfer was picked
  | "book_click" // a button leading to the transfers list or the booking form
  | "contact_click"
  | "site_click" // any other link or button
  // Booking, in the order it happens
  | "quick_book"
  | "view_item"
  | "begin_checkout" // first change in the booking form
  | "vehicle_selected"
  | "booking_submitted"
  | "booking_error"
  | "booking_abandoned"
  | "booking_confirmed"
  | "payment_failed"
  | "purchase" // paid online
  // Other forms
  | "alert_subscribed"
  | "partner_applied"
  | "event_submitted";

type Scalar = string | number | boolean | undefined;
type Item = { item_id: string; item_name: string; item_category: string; item_variant?: string; price?: number };
export type Props = Record<string, Scalar | Item[]>;

declare global {
  interface Window {
    gtag?: (command: "event", event: AnalyticsEvent, props: Props) => void;
    plausible?: (event: string, options?: { props: Record<string, Scalar> }) => void;
    __gw_event?: (event: AnalyticsEvent, props: Props) => void;
  }
}

export function track(event: AnalyticsEvent, props: Props = {}): void {
  if (typeof window === "undefined") return;
  try {
    const all = { ...props, site_language: document.documentElement.lang };
    window.gtag?.("event", event, all);
    const { items: _items, ...scalars } = all as Record<string, Scalar> & { items?: unknown };
    window.plausible?.(event, { props: scalars });
    window.__gw_event?.(event, all);
  } catch {
    // Analytics must never break the UI.
  }
}

/** A transfer the way GA4 expects it. The slug is the name, so all languages add up to one row. Price in whole dollars, as quoted. */
export function transferProps(route: string, vehicle?: VehicleClass, price?: number): Props {
  return {
    route,
    vehicle,
    ...(price === undefined ? {} : { value: price, currency: "USD" }),
    items: [{ item_id: route, item_name: route, item_category: "transfer", item_variant: vehicle, price }],
  };
}

/** `href` is relative for pages of this site, absolute for everything else. */
export type Click = { href?: string; text: string; placement: string; path: string };

/** Which event a click on a link or button stands for. Language prefixes are dropped. */
export function clickEvent({ href, text, placement, path }: Click): [AnalyticsEvent, Props] {
  // The confirmation page shows personal details, so its labels stay out.
  const label = path.includes("/transfers/confirmation/") ? undefined : text.replace(/\s+/g, " ").trim().slice(0, 100);
  if (!href) return ["site_click", { link_text: label, placement }];
  const url = new URL(href, "https://georgiawinter.net");
  const method =
    url.protocol === "tel:" ? "phone"
    : url.protocol === "mailto:" ? "email"
    : url.hostname === "wa.me" ? "whatsapp"
    : url.hostname === "m.me" ? "messenger"
    : null;
  if (method) return ["contact_click", { method, placement }];
  const page = url.pathname.replace(/^\/(ru|ka)(?=\/|$)/, "") || "/";
  if (/^[/#]/.test(href)) {
    const route = /^\/transfers\/([a-z0-9-]+)$/.exec(page)?.[1];
    if (url.hash === "#book" || page === "/transfers") return ["book_click", { link_text: label, placement }];
    if (route) return ["select_item", { ...transferProps(route), placement }];
    return ["site_click", { link_text: label, link_url: page.startsWith("/transfers/confirmation/") ? "/transfers/confirmation" : page, placement }];
  }
  return ["site_click", { link_text: label, link_url: url.hostname + url.pathname, placement }];
}

/** Grab UTM + ref parameters once per session and keep them for attribution. */
export function captureAttribution(): Record<string, string | undefined> {
  if (typeof window === "undefined") return {};
  const url = new URL(window.location.href);
  const utm = {
    utmSource: url.searchParams.get("utm_source") ?? undefined,
    utmMedium: url.searchParams.get("utm_medium") ?? undefined,
    utmCampaign: url.searchParams.get("utm_campaign") ?? undefined,
    utmTerm: url.searchParams.get("utm_term") ?? undefined,
    utmContent: url.searchParams.get("utm_content") ?? undefined,
    referralCode:
      url.searchParams.get("ref") ??
      document.cookie
        .split("; ")
        .find((c) => c.startsWith("gw_ref="))
        ?.split("=")[1],
  };
  // Persist for the booking flow — session only, no cross-site tracking.
  try {
    const existing = JSON.parse(sessionStorage.getItem("gw_attr") ?? "{}");
    const merged = { ...existing, ...stripUndef(utm) };
    sessionStorage.setItem("gw_attr", JSON.stringify(merged));
    return merged;
  } catch {
    return stripUndef(utm);
  }
}

export function readAttribution(): Record<string, string | undefined> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(sessionStorage.getItem("gw_attr") ?? "{}");
  } catch {
    return {};
  }
}

function stripUndef<T extends Record<string, unknown>>(obj: T): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (typeof v === "string" && v) out[k] = v;
  }
  return out;
}
