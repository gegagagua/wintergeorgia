import type { Price } from "@/content/types";

const FIELD = {
  day: "liftPassDayGel",
  visitor: "liftPassDayVisitorGel",
  week: "liftPassWeekGel",
  rental: "rentalSetDayGel",
} as const;

/**
 * Fills `{pass.day}`, `{pass.visitor}`, `{pass.week}`, `{pass.rental}` and
 * `{pass.season}` from the price table. Null when a figure is unknown: the
 * caller then leaves the sentence out instead of printing a stale number.
 */
export function fillPriceFacts(text: string, price: Price | undefined): string | null {
  let missing = false;
  const filled = text.replace(/\{pass\.(\w+)\}/g, (_, key: string) => {
    const value = key === "season" ? price?.season : price?.[FIELD[key as keyof typeof FIELD]];
    if (!value) missing = true;
    return String(value ?? "");
  });
  return missing ? null : filled;
}
