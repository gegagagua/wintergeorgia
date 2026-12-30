"use client";

import { useEffect } from "react";

/** Over a dark first screen the header is see-through; it turns solid once the page moves. */
export function HeaderScroll() {
  useEffect(() => {
    const head = document.querySelector<HTMLElement>(".gw-head");
    if (!head) return;
    const check = () => head.toggleAttribute("data-stuck", window.scrollY > 24);
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);
  return null;
}
