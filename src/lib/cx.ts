import { clsx } from "clsx";

/**
 * Class joining for browser components: no conflict resolution, so the 9 KB of
 * tailwind-merge stays on the server. Use `cn` in server components.
 */
export const cx = clsx;
