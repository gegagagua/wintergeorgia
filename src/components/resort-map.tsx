"use client";

import { useEffect, useRef } from "react";

/**
 * MapLibre wrapper with a custom winter style. Loads maplibre-gl dynamically
 * once the map scrolls near the screen. Uses MapTiler's winter style when
 * NEXT_PUBLIC_MAPTILER_KEY is set, otherwise OpenFreeMap, which needs no key.
 */
export function ResortMap({
  lat,
  lng,
  label,
  zoom = 11,
}: {
  lat: number;
  lng: number;
  label: string;
  zoom?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const key = process.env.NEXT_PUBLIC_MAPTILER_KEY;

  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    let map: { remove: () => void } | undefined;
    let cancelled = false;

    // The map library is heavy, so fetch it only when the map is about to be seen.
    const seen = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        seen.disconnect();
        void load();
      },
      { rootMargin: "200px" },
    );
    seen.observe(box);

    const load = async () => {
      try {
        const [M] = await Promise.all([import("maplibre-gl"), import("maplibre-gl/dist/maplibre-gl.css")]);
        if (cancelled || !ref.current) return;
        M.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
        const style = key
          ? `https://api.maptiler.com/maps/winter/style.json?key=${key}`
          : "https://tiles.openfreemap.org/styles/positron";
        const m = new M.Map({
          container: ref.current,
          style,
          cooperativeGestures: true,
          center: [lng, lat],
          zoom,
          attributionControl: { compact: true },
        });
        m.addControl(new M.NavigationControl({ visualizePitch: true }), "top-right");
        // Dawn-accent pin: minimal DOM marker.
        const el = document.createElement("div");
        el.style.width = "14px";
        el.style.height = "14px";
        el.style.borderRadius = "999px";
        el.style.background = "var(--gw-dawn)";
        el.style.border = "2px solid white";
        el.style.boxShadow = "0 1px 4px rgba(14,22,32,0.25)";
        new M.Marker({ element: el }).setLngLat([lng, lat]).addTo(m);
        map = m;
      } catch (err) {
        // The panel keeps its label, so the page stays usable.
        console.error("[map] load failed", err);
      }
    };

    return () => {
      cancelled = true;
      seen.disconnect();
      map?.remove();
    };
  }, [lat, lng, zoom, key]);

  return (
    <div
      ref={ref}
      role="region"
      aria-label={label}
      className="h-64 w-full rounded-lg border border-line bg-glacier"
    />
  );
}
