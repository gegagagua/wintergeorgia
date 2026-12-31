"use client";

import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { lean } from "@/lib/lean";

/** Grid list whose `[data-tilt]` cards lean towards the mouse in 3D. */
export function TiltGrid({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <ul onPointerMove={lean} onPointerLeave={lean} className={cx("grid [&>li]:[perspective:1100px]", className)}>
      {children}
    </ul>
  );
}
