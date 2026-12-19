import type { Restriction } from "@/content/types";

/** Keys in the `conditions` message namespace. */
export const RESTRICTION_KEY = {
  none: "none",
  chains: "chains",
  "4x4_only": "only4x4",
  lorries_banned: "lorries",
} as const satisfies Record<Restriction, string>;
