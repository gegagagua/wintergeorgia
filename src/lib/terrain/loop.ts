/**
 * Frame clock shared by the relief scenes. Waits for the page to finish loading,
 * runs only while the canvas is on screen, and gives up on machines too slow to
 * keep it smooth (the still picture stays in place).
 */
export function runWhileVisible(
  el: HTMLElement,
  { start, frame, stop }: { start: () => Promise<void>; frame: (ms: number, slow: boolean) => boolean; stop: () => void },
): () => void {
  let raf = 0;
  let visible = false;
  let ready = false;
  let dead = false;
  let last = 0;
  let slowRun = 0;
  let level = 0;
  let skip = false;

  const tick = (now: number) => {
    raf = 0;
    if (dead || !visible || document.hidden) return;
    const gap = now - last;
    last = now;
    slowRun = gap > 60 && gap < 1000 ? slowRun + 1 : Math.max(0, slowRun - 1);
    if (slowRun > 12) {
      slowRun = 0;
      level++;
      if (level > 2) {
        dead = true;
        return;
      }
    }
    // Calm moments draw every other frame.
    skip = !skip;
    if (!skip || busy) busy = frame(now, level > 0);
    raf = requestAnimationFrame(tick);
  };
  let busy = true;
  const wake = () => {
    if (!raf && ready && visible && !dead && !document.hidden) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };

  let begun = false;
  const begin = () => {
    if (begun || dead) return;
    begun = true;
    start().then(
      () => {
        ready = true;
        wake();
      },
      () => {
        dead = true;
      },
    );
  };
  const touches = ["pointerdown", "touchstart", "scroll", "keydown"] as const;
  let later = 0;
  const now = () => {
    clearTimeout(later);
    for (const t of touches) window.removeEventListener(t, now);
    begin();
  };
  const whenIdle = () => {
    // Phones: let the page settle first, unless the visitor is already moving.
    if (matchMedia("(pointer: coarse)").matches && window.scrollY < 8) {
      for (const t of touches) window.addEventListener(t, now, { passive: true });
      later = window.setTimeout(now, 3500);
    } else if ("requestIdleCallback" in window) requestIdleCallback(begin, { timeout: 2000 });
    else setTimeout(begin, 200);
  };
  const seen = new IntersectionObserver(
    ([entry]) => {
      visible = !!entry?.isIntersecting;
      if (visible && !begun) {
        if (document.readyState === "complete") whenIdle();
        else window.addEventListener("load", whenIdle, { once: true });
      }
      wake();
    },
    { rootMargin: "120px" },
  );
  seen.observe(el);
  document.addEventListener("visibilitychange", wake);
  return () => {
    dead = true;
    cancelAnimationFrame(raf);
    clearTimeout(later);
    for (const t of touches) window.removeEventListener(t, now);
    seen.disconnect();
    window.removeEventListener("load", whenIdle);
    document.removeEventListener("visibilitychange", wake);
    if (begun) stop();
  };
}

export const prefersStill = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches ||
  (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
