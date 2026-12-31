"use client";

import { useEffect, useRef, useState } from "react";
import type { ResortSlug } from "@/content/types";
import type { TerrainScene, Camera } from "@/lib/terrain/scene";
import { runWhileVisible, prefersStill } from "@/lib/terrain/loop";
import { resortViews, viewLabels } from "@/lib/terrain/views";
import { cx } from "@/lib/cx";

const FLIGHT = 2600;
const DRAW_ROAD = 2200;

/**
 * Live relief of the mountains around a resort. Changing `view` flies there;
 * between regions the ground itself turns into the next range. A still picture
 * of the first view is in the page from the start and stays when 3D cannot run.
 */
export function Relief({
  view,
  locale,
  className,
}: {
  view: ResortSlug;
  locale: "en" | "ru" | "ka";
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const tags = useRef<HTMLDivElement>(null);
  const wanted = useRef(view);
  const [live, setLive] = useState(false);
  const [first] = useState(view);
  const [calm, setCalm] = useState(false);
  wanted.current = view;

  useEffect(() => {
    const el = box.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    if (prefersStill()) {
      setCalm(true);
      return;
    }
    let scene: TerrainScene | null = null;
    let lib: typeof import("@/lib/terrain/scene") | null = null;
    let shown = wanted.current;
    let cam: Camera = resortViews[shown].camera;
    let a = cam;
    let began = -1e9;
    let roadFrom = 0;
    let loading: string | null = null;
    const aim = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      aim.x = Math.min(Math.max(((e.clientX - r.left) / r.width) * 2 - 1, -1), 1);
      aim.y = Math.min(Math.max(((e.clientY - r.top) / r.height) * 2 - 1, -1), 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const place = () => {
      const list = viewLabels[shown];
      Array.from(tags.current?.children ?? []).forEach((node, i) => {
        const tag = node as HTMLElement;
        const at = list[i];
        const p = at && scene ? scene.project(resortViews[shown].patch, at.lat, at.lng, 0.006) : null;
        // The left side belongs to the headline on wide screens.
        const clear = p && p.visible && (cv.clientWidth < 1024 || p.x > cv.clientWidth * 0.42) && (cv.clientWidth >= 768 || p.y > cv.clientHeight * 0.52) && p.y > 125;
        tag.style.opacity = clear && scene && scene.mix >= 1 ? "1" : "0";
        if (p) tag.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
      });
    };

    const end = runWhileVisible(el, {
      start: async () => {
        lib = await import("@/lib/terrain/scene");
        scene = new lib.TerrainScene(cv, { flakes: 260 });
        shown = wanted.current;
        const v = resortViews[shown];
        await scene.load(v.patch);
        scene.show(v.patch);
        cam = a = v.camera;
        began = performance.now();
        roadFrom = 0;
        setLive(true);
      },
      frame: (ms, slow) => {
        if (!scene || !lib) return false;
        const next = wanted.current;
        if (next !== shown && loading !== next) {
          loading = next;
          const target = resortViews[next];
          void scene.load(target.patch).then(() => {
            if (!scene || !lib || wanted.current !== next) return;
            const old = resortViews[shown].patch;
            a = old === target.patch ? cam : lib.rebase(cam, old, target.patch);
            roadFrom = old === target.patch ? scene.road : 0;
            scene.show(target.patch, true);
            shown = next;
            loading = null;
            began = performance.now();
          }, () => { loading = null; });
        }
        const v = resortViews[shown];
        const t = Math.min((ms - began) / FLIGHT, 1);
        const e = lib.ease(Math.max(t, 0));
        cam = lib.blend(a, v.camera, e);
        scene.mix = scene.mix < 1 ? e : 1;
        const r = Math.min(Math.max((ms - began - (a === v.camera ? 300 : FLIGHT * 0.55)) / DRAW_ROAD, 0), 1);
        scene.road = roadFrom + (v.road - roadFrom) * lib.ease(r);

        now.x += (aim.x - now.x) * 0.05;
        now.y += (aim.y - now.y) * 0.05;
        const rect = el.getBoundingClientRect();
        const gone = Math.min(Math.max(window.scrollY / Math.max(rect.height, 1), 0), 1);
        const sway = Math.sin(ms / 9000) * 3;
        scene.resize(slow ? 0.8 : 1.5);
        scene.draw(
          { ...cam, heading: cam.heading + now.x * 5 + sway, pitch: cam.pitch + now.y * 2 + gone * 16, distance: cam.distance * (1 + gone * 0.25) },
          ms / 1000,
          [now.x, -now.y],
        );
        place();
        return t < 1 || r < 1 || Math.abs(aim.x - now.x) > 0.01 || gone > 0;
      },
      stop: () => scene?.dispose(),
    });
    return () => {
      end();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  const picture = calm ? view : first;

  return (
    <div ref={box} aria-hidden="true" className={cx("absolute inset-0 overflow-hidden bg-glacier", className)}>
      <picture>
        <source media="(max-width: 767px)" srcSet={`/terrain/${picture}-m.webp`} />
        <img src={`/terrain/${picture}-d.webp`} alt="" fetchPriority="high" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
      </picture>
      <canvas ref={canvas} className={cx("absolute inset-0 h-full w-full transition-opacity duration-700", live ? "opacity-100" : "opacity-0")} />
      <div ref={tags}>
        {viewLabels[view].map((p) => (
          <span key={p.name.en} className="absolute left-0 top-0 opacity-0 transition-opacity duration-500">
            <span className="absolute bottom-[14px] left-0 -translate-x-1/2 whitespace-nowrap rounded-sm bg-night/80 px-2 py-0.5 text-small text-snow">
              {p.name[locale]}
            </span>
            <span className="absolute -left-[3px] -top-[14px] h-[14px] w-[6px] border-l border-snow/80" style={{ left: 0 }} />
          </span>
        ))}
      </div>
    </div>
  );
}
