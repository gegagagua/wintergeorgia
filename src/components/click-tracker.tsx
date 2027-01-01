"use client";

import { useEffect } from "react";
import { clickEvent, track } from "@/lib/analytics";

function placement(el: Element): string {
  if (el.closest("header")?.closest("main")) return "hero";
  if (el.closest("header")) return "header";
  if (el.closest("footer")) return "footer";
  if (el.closest("[data-hero]")) return "hero";
  return el.closest("section[id]")?.id || (el.closest("main") ? "content" : "floating");
}

/** Reports every link and button press. One listener for the page; forms report their own submits. */
export function ClickTracker() {
  useEffect(() => {
    const click = (event: MouseEvent) => {
      const el = event.target instanceof Element ? event.target.closest<HTMLElement>("a[href], button") : null;
      if (!el || (el instanceof HTMLButtonElement && el.type === "submit")) return;
      let href: string | undefined;
      if (el instanceof HTMLAnchorElement) {
        const url = new URL(el.href);
        href = url.origin === location.origin ? url.pathname + url.hash : el.href;
      }
      const text = el.getAttribute("aria-label") ?? el.innerText;
      track(...clickEvent({ href, text, placement: placement(el), path: location.pathname }));
    };
    // Capture: runs before a handler can stop the event or change the page.
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, []);
  return null;
}
