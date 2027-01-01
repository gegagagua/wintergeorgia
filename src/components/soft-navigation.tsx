"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** In-site page the link opens, or null when the browser should handle it. */
function target(event: Event): string | null {
  const link = event.target instanceof Element ? event.target.closest("a") : null;
  // Leave a booking page with a full load: its address must not become the next page's referrer.
  if (location.pathname.includes("/transfers/confirmation/")) return null;
  if (!link?.href || link.target || link.hasAttribute("download") || link.hreflang) return null;
  const url = new URL(link.href);
  if (url.origin !== location.origin || /^\/(admin|api)(\/|$)|\./.test(url.pathname)) return null;
  // Same page with an anchor: let the browser scroll.
  if (url.hash && url.pathname === location.pathname && url.search === location.search) return null;
  return url.pathname + url.search + url.hash;
}

/**
 * Opens in-site links without a full reload, and loads the next page when a
 * visitor shows intent (hover, focus, touch). One listener for the whole page
 * instead of a component per link. Without JavaScript the links still work.
 */
export function SoftNavigation() {
  const router = useRouter();
  useEffect(() => {
    const seen = new Set<string>();
    const intent = (event: Event) => {
      const href = target(event);
      if (!href || seen.has(href)) return;
      seen.add(href);
      router.prefetch(href as never);
    };
    const click = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const href = target(event);
      if (!href) return;
      event.preventDefault();
      router.push(href as never);
    };
    const passive = { passive: true };
    document.addEventListener("click", click);
    document.addEventListener("mouseover", intent, passive);
    document.addEventListener("focusin", intent, passive);
    document.addEventListener("touchstart", intent, passive);
    return () => {
      document.removeEventListener("click", click);
      document.removeEventListener("mouseover", intent);
      document.removeEventListener("focusin", intent);
      document.removeEventListener("touchstart", intent);
    };
  }, [router]);
  return null;
}
