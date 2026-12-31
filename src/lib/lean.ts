import type { PointerEvent } from "react";

/** Leans the `[data-tilt]` card under the mouse; the others inside the row fall back. */
export function lean(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse") return;
  const card = (e.target as Element).closest<HTMLElement>("[data-tilt]");
  e.currentTarget.querySelectorAll<HTMLElement>("[data-tilt][data-lean]").forEach((c) => {
    if (c === card && e.type !== "pointerleave") return;
    delete c.dataset.lean;
    c.style.removeProperty("--rx");
    c.style.removeProperty("--ry");
  });
  if (!card || e.type === "pointerleave") return;
  const r = (card.parentElement ?? card).getBoundingClientRect();
  card.dataset.lean = "";
  card.style.setProperty("--ry", `${(((e.clientX - r.left) / r.width - 0.5) * 12).toFixed(2)}deg`);
  card.style.setProperty("--rx", `${((0.5 - (e.clientY - r.top) / r.height) * 9).toFixed(2)}deg`);
}
