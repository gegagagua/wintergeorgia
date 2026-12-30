"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { cx } from "@/lib/cx";

/**
 * Sideways row of cards: swipe, trackpad, keyboard or arrows. Cards marked
 * `data-tilt` lean towards the mouse in 3D.
 */
export function Slider({
  title,
  action,
  labels,
  children,
}: {
  title: ReactNode;
  action?: ReactNode;
  labels: { prev: string; next: string };
  children: ReactNode;
}) {
  const row = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const check = () =>
      setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    check();
    el.addEventListener("scroll", check, { passive: true });
    const size = new ResizeObserver(check);
    size.observe(el);
    return () => {
      el.removeEventListener("scroll", check);
      size.disconnect();
    };
  }, []);

  const go = (dir: number) => {
    const el = row.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * (card.offsetWidth + 16) * Math.max(1, Math.floor(el.clientWidth / card.offsetWidth) - 1), behavior: still ? "auto" : "smooth" });
  };

  const lean = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const card = (e.target as Element).closest<HTMLElement>("[data-tilt]");
    row.current?.querySelectorAll<HTMLElement>("[data-tilt][data-lean]").forEach((c) => {
      if (c === card) return;
      delete c.dataset.lean;
      c.style.removeProperty("--rx");
      c.style.removeProperty("--ry");
    });
    if (!card) return;
    const r = (card.parentElement ?? card).getBoundingClientRect();
    card.dataset.lean = "";
    card.style.setProperty("--ry", `${(((e.clientX - r.left) / r.width - 0.5) * 12).toFixed(2)}deg`);
    card.style.setProperty("--rx", `${((0.5 - (e.clientY - r.top) / r.height) * 9).toFixed(2)}deg`);
  };

  const arrow =
    "hidden h-[44px] w-[44px] items-center justify-center rounded-pill border border-line bg-surface text-ink transition-colors duration-150 hover:border-primary disabled:opacity-40 disabled:hover:border-line";

  return (
    <div>
      <div className="site-container mb-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <h2 className="min-w-0 font-serif text-[28px] leading-[36px] md:text-[40px] md:leading-[48px] md:[&:lang(ka)]:text-[34px]">{title}</h2>
        <div className="flex items-center gap-2">
          {action}
          <button type="button" className={cx(arrow, "md:inline-flex")} aria-label={labels.prev} disabled={edge.start} onClick={() => go(-1)}>
            <ChevronLeft className="h-[20px] w-[20px]" strokeWidth={1.75} />
          </button>
          <button type="button" className={cx(arrow, "md:inline-flex")} aria-label={labels.next} disabled={edge.end} onClick={() => go(1)}>
            <ChevronRight className="h-[20px] w-[20px]" strokeWidth={1.75} />
          </button>
        </div>
      </div>
      <ul ref={row} onPointerMove={lean} onPointerLeave={lean} className="gw-slider scrollbar-none">
        {children}
      </ul>
    </div>
  );
}
