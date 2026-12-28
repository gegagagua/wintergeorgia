import type { ResortSlug } from "./types";

export type Webcam = {
  slug: string;
  resort: ResortSlug;
  name: string;
  /** Public URL. We prefer link-out + attribution over hotlinking a frame. */
  url: string;
  attribution: string;
  elevationM?: number;
};

/**
 * Empty on purpose: the addresses listed here before never led to a camera.
 * Working cameras are added in /admin/webcams.
 */
export const webcams: Webcam[] = [];
