import type { I18n, LiftInfo } from "@/content/types";

/** Text formats used by /admin/resorts, one item per line. */

const KINDS = ["chair", "gondola", "surface", "conveyor", "cable_car"] as const;

export function liftsToText(lifts: LiftInfo[] | undefined): string {
  return (lifts ?? []).map((l) => [l.name, l.kind, l.capacity ?? "", l.hours ?? ""].join(" | ").replace(/( \| )+$/, "")).join("\n");
}

/** `name | kind | people per hour | hours`; the last two may be left out. Null when a line is wrong. */
export function parseLifts(text: string): LiftInfo[] | null {
  const lifts: LiftInfo[] = [];
  for (const line of text.split("\n").map((l) => l.trim()).filter(Boolean)) {
    const [name, kindText, capacity, hours] = line.split("|").map((part) => part.trim());
    const kind = KINDS.find((k) => k === kindText);
    if (!name || !kind || (capacity && !/^\d{1,5}$/.test(capacity))) return null;
    lifts.push({ name, kind, ...(capacity ? { capacity: Number(capacity) } : {}), ...(hours ? { hours } : {}) });
  }
  return lifts;
}

const lines = (text: string) => text.split("\n").map((l) => l.trim()).filter(Boolean);

/** The nth line in each language belongs together. Null when the counts differ. */
export function parseHighlights(text: I18n): I18n[] | null {
  const [en, ru, ka] = [lines(text.en), lines(text.ru), lines(text.ka)];
  if (en.length !== ru.length || en.length !== ka.length) return null;
  return en.map((line, i) => ({ en: line, ru: ru[i]!, ka: ka[i]! }));
}

export function highlightsToText(highlights: I18n[]): I18n {
  const join = (l: keyof I18n) => highlights.map((h) => h[l]).join("\n");
  return { en: join("en"), ru: join("ru"), ka: join("ka") };
}
