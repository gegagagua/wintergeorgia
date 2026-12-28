/**
 * Season state per resort: from its season dates, unless the owner forced a
 * state in /admin/resorts (for example after an avalanche closed the mountain).
 */

import type { I18n, Resort } from "@/content/types";

export type SeasonState = "preseason" | "open" | "closed";

export type SeasonSnapshot = {
  state: SeasonState;
  /** Opening date (ISO) if known. */
  opensOn?: string;
  /** Closing date (ISO) if known. */
  closesOn?: string;
  /** Days to open; only meaningful when state === 'preseason'. */
  daysToOpen?: number;
  /** Reason to override, when present (admin message). */
  reason?: I18n;
};

function parseIsoDate(d: string): Date | undefined {
  const t = new Date(d);
  return Number.isNaN(t.getTime()) ? undefined : t;
}

function daysBetween(a: Date, b: Date): number {
  const ms = b.getTime() - a.getTime();
  return Math.floor(ms / 86_400_000);
}

export function seasonStateFor(resort: Resort, now: Date = new Date()): SeasonSnapshot {
  const override = resort.seasonOverride;
  const from = resort.seasonFrom ? parseIsoDate(resort.seasonFrom) : undefined;
  const to = resort.seasonTo ? parseIsoDate(resort.seasonTo) : undefined;

  if (override) {
    return {
      state: override.state,
      opensOn: resort.seasonFrom,
      closesOn: resort.seasonTo,
      daysToOpen: from && override.state === "preseason" ? Math.max(0, daysBetween(now, from)) : undefined,
      reason: override.note,
    };
  }

  if (from && now < from) {
    return {
      state: "preseason",
      opensOn: resort.seasonFrom,
      closesOn: resort.seasonTo,
      daysToOpen: Math.max(0, daysBetween(now, from)),
    };
  }

  if (to && now > to) {
    return { state: "closed", opensOn: resort.seasonFrom, closesOn: resort.seasonTo };
  }

  return { state: "open", opensOn: resort.seasonFrom, closesOn: resort.seasonTo };
}
