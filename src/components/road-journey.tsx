"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Camera, TerrainScene } from "@/lib/terrain/scene";
import { runWhileVisible, prefersStill } from "@/lib/terrain/loop";
import { cx } from "@/lib/cx";

/** Share of the road and angle at each stop: Mleta, Gudauri, Jvari Pass, Stepantsminda. */
const VIEWS: { t: number; cam: Omit<Camera, "lat" | "lng"> }[] = [
  { t: 0.2, cam: { heading: 340, pitch: 26, distance: 17, shiftY: -0.35 } },
  { t: 0.406, cam: { heading: 18, pitch: 20, distance: 16, shiftY: -0.05 } },
  { t: 0.497, cam: { heading: 350, pitch: 17, distance: 14, shiftY: -0.05 } },
  { t: 1, cam: { heading: 288, pitch: 20, distance: 18, shiftY: -0.1 } },
];

/** Follows the Georgian Military Road as the page scrolls. The text is ordinary page content. */
export function RoadJourney({ title, heightLabel, unit, stops }: { title: string; heightLabel: string; unit: string; stops: ReactNode[] }) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const metres = useRef<HTMLSpanElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    const still = prefersStill();
    let scene: TerrainScene | null = null;
    let lib: typeof import("@/lib/terrain/scene") | null = null;
    let at = -1;
    return runWhileVisible(el, {
      start: async () => {
        lib = await import("@/lib/terrain/scene");
        scene = new lib.TerrainScene(cv, { flakes: still ? 0 : 200 });
        await scene.load("gudauri");
        scene.show("gudauri");
        setLive(true);
      },
      frame: (ms, slow) => {
        if (!scene || !lib) return false;
        const r = el.getBoundingClientRect();
        const goal = Math.min(Math.max(-r.top / Math.max(r.height - innerHeight, 1), 0), 1) * (VIEWS.length - 1);
        at = at < 0 || still ? (still ? Math.round(goal) : goal) : at + (goal - at) * 0.12;
        const i = Math.min(Math.floor(at), VIEWS.length - 2);
        const a = VIEWS[i];
        const b = VIEWS[i + 1];
        if (!a || !b) return false;
        const k = at - i;
        const s = k * k * (3 - 2 * k);
        const t = a.t + (b.t - a.t) * s;
        const here = scene.roadAt("gudauri", t);
        const cam = lib.blend({ ...a.cam, lat: here.lat, lng: here.lng }, { ...b.cam, lat: here.lat, lng: here.lng }, s);
        scene.road = t;
        scene.veil = 1;
        scene.resize(slow ? 0.8 : 1.5);
        scene.draw({ ...cam, shiftX: 0.32, heading: cam.heading + (still ? 0 : Math.sin(ms / 8000) * 1.5) }, ms / 1000);
        if (metres.current) metres.current.textContent = (Math.round(here.metres / 10) * 10).toLocaleString("en-US");
        return Math.abs(goal - at) > 0.002;
      },
      stop: () => scene?.dispose(),
    });
  }, []);

  return (
    <section ref={root} className="relative bg-glacier text-snow" aria-labelledby="road-journey">
      <div aria-hidden="true" className="sticky top-0 h-[100svh] overflow-hidden">
        <canvas ref={canvas} className={cx("absolute inset-0 h-full w-full transition-opacity duration-700", live ? "opacity-100" : "opacity-0")} />
        <div className={cx("site-container absolute inset-x-0 bottom-6 text-right transition-opacity duration-700 md:bottom-7", live ? "opacity-100" : "opacity-0")}>
          <p className="ml-auto w-fit rounded-md bg-night/80 px-4 py-2">
            <span className="block text-small text-white/80">{heightLabel}</span>
            <span className="tabular font-serif text-[32px] font-semibold leading-[40px]">
              <span ref={metres} /> {unit}
            </span>
          </p>
        </div>
      </div>
      <div className="site-container relative -mt-[100svh]">
        <h2 id="road-journey" className="sr-only">{title}</h2>
        <ol>
          {stops.map((s, i) => (
            <li key={i} className="flex min-h-[100svh] items-start pt-[132px] md:items-center md:pt-0">
              <div className="w-full max-w-[400px] rounded-lg bg-night/85 p-5 md:max-w-[440px] md:bg-transparent md:p-0">{s}</div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
