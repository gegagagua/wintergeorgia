"use client";

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { ResortSlug } from "@/content/types";
import { QuickBookWidget, type QuickRoute } from "@/components/quick-book";
import { Relief } from "@/components/relief";
import { cx } from "@/lib/cx";

export type HeroSlide = { slug: ResortSlug; name: string; facts: string; route: string };

const STAY = 9000;

/** First screen: headline over the live relief, a resort switch, and the booking bar. */
export function HomeHero({
  slides,
  routes,
  locale,
  labels,
  children,
}: {
  slides: HeroSlide[];
  routes: QuickRoute[];
  locale: "en" | "ru" | "ka";
  labels: { group: string; prev: string; next: string; pause: string; play: string };
  children: ReactNode;
}) {
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [picked, setPicked] = useState<string | undefined>();
  const root = useRef<HTMLElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const strip = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(true);
  }, []);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let spent = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const r = root.current?.getBoundingClientRect();
      // The clock stands still while the visitor is elsewhere or filling in the form.
      const watching = r && r.bottom > 200 && !root.current?.querySelector("form :focus, [data-book] :focus");
      if (watching) spent += Math.min(now - last, 100);
      last = now;
      if (bar.current) bar.current.style.transform = `scaleX(${Math.min(spent / STAY, 1)})`;
      if (spent >= STAY) setAt((i) => (i + 1) % slides.length);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, at, slides.length]);

  useEffect(() => {
    const row = strip.current;
    const tab = row?.children[at] as HTMLElement | undefined;
    if (row && tab && row.scrollWidth > row.clientWidth) row.scrollTo({ left: tab.offsetLeft - row.offsetLeft, behavior: "smooth" });
  }, [at]);

  const choose = useCallback(
    (i: number) => {
      const next = (i + slides.length) % slides.length;
      setPlaying(false);
      setAt(next);
      setPicked(slides[next]?.route);
    },
    [slides],
  );

  const current = slides[at] ?? slides[0];
  if (!current) return null;
  const round =
    "inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-pill border border-white/35 text-snow transition-colors duration-150 hover:border-white hover:bg-white/10";

  return (
    <section ref={root} data-hero className="relative -mt-[102px] flex flex-col bg-glacier pt-[102px] text-snow md:min-h-[max(720px,100svh)]">
      <div className="absolute inset-x-0 top-0 h-[720px] md:h-full">
        <Relief view={current.slug} locale={locale} />
      </div>

      <div className="site-container relative w-full pt-6 md:pt-10 lg:pt-14">{children}</div>

      <div className="site-container relative mt-[250px] w-full pb-6 md:mt-auto md:pb-7 md:pt-7">
        <div className="flex w-full items-center gap-4 rounded-t-lg bg-night/95 p-4 md:px-5">
          <div
            ref={strip}
            role="group"
            aria-label={labels.group}
            className="scrollbar-none flex min-w-0 flex-1 snap-x gap-3 overflow-x-auto md:grid md:grid-cols-5 md:gap-4 md:overflow-visible"
          >
            {slides.map((s, i) => (
              <button
                key={s.slug}
                type="button"
                aria-pressed={i === at}
                onClick={() => choose(i)}
                className={cx(
                  "relative w-[150px] shrink-0 snap-start pb-3 text-left transition-opacity duration-150 md:w-auto",
                  i === at ? "opacity-100" : "opacity-80 hover:opacity-100",
                )}
              >
                <span className="block font-serif text-[19px] font-semibold leading-[28px]">{s.name}</span>
                <span className="tabular block whitespace-nowrap text-small text-white/85">{s.facts}</span>
                <span className="absolute inset-x-0 bottom-0 h-[2px] bg-white/30">
                  {i === at ? (
                    <span ref={bar} className="block h-full origin-left bg-dawn-soft" style={{ transform: playing ? "scaleX(0)" : "none" }} />
                  ) : null}
                </span>
              </button>
            ))}
          </div>
          <div className="hidden gap-2 md:flex">
            <button type="button" className={round} aria-label={playing ? labels.pause : labels.play} onClick={() => setPlaying((p) => !p)}>
              {playing ? <Pause className="h-[18px] w-[18px]" strokeWidth={1.75} /> : <Play className="h-[18px] w-[18px]" strokeWidth={1.75} />}
            </button>
            <button type="button" className={round} aria-label={labels.prev} onClick={() => choose(at - 1)}>
              <ChevronLeft className="h-[20px] w-[20px]" strokeWidth={1.75} />
            </button>
            <button type="button" className={round} aria-label={labels.next} onClick={() => choose(at + 1)}>
              <ChevronRight className="h-[20px] w-[20px]" strokeWidth={1.75} />
            </button>
          </div>
          <button type="button" className={cx(round, "md:hidden")} aria-label={playing ? labels.pause : labels.play} onClick={() => setPlaying((p) => !p)}>
            {playing ? <Pause className="h-[18px] w-[18px]" strokeWidth={1.75} /> : <Play className="h-[18px] w-[18px]" strokeWidth={1.75} />}
          </button>
        </div>
        <div data-book>
          <QuickBookWidget routes={routes} suggested={picked} />
        </div>
      </div>
    </section>
  );
}
