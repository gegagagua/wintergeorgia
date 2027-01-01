"use client";

import { useEffect } from "react";
import { track, type AnalyticsEvent, type Props } from "@/lib/analytics";

/** Reports what the page shows, once per browser for the same `id`, so a reload does not count again. */
export function TrackOnce({ event, id, props }: { event: AnalyticsEvent; id: string; props: Props }) {
  const json = JSON.stringify(props);
  useEffect(() => {
    const key = `gw_sent_${event}_${id}`;
    try {
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, "1");
    } catch {
      // Storage is blocked: count it anyway.
    }
    track(event, JSON.parse(json) as Props);
  }, [event, id, json]);
  return null;
}
