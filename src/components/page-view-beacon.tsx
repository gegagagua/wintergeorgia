"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/** Reports each viewed path to /api/track for the admin statistics page. */
export function PageViewBeacon() {
  const pathname = usePathname();
  const last = useRef<string | null>(null);

  useEffect(() => {
    if (last.current === pathname) return;
    const first = last.current === null;
    last.current = pathname;
    const body = JSON.stringify({
      path: pathname,
      referrer: first ? document.referrer.slice(0, 500) || undefined : undefined,
      utmSource: first
        ? (new URLSearchParams(window.location.search).get("utm_source")?.slice(0, 60) ?? undefined)
        : undefined,
    });
    navigator.sendBeacon?.("/api/track", new Blob([body], { type: "application/json" }));
  }, [pathname]);

  return null;
}
