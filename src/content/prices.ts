import type { Price } from "./types";

/**
 * Lift-pass prices by resort and season. Every row needs an `asOf` date so
 * the page can show how old each figure is. These rows are the starting copy
 * for the database; after that prices are edited in /admin/prices.
 */

export const prices: Price[] = [
  {
    resort: "gudauri",
    liftPassDayGel: 90,
    liftPassDayVisitorGel: 120,
    liftPassWeekGel: 630,
    rentalSetDayGel: 50,
    season: "2026/27",
    asOf: "2026-12-02",
    source: "gudauriski.ge, maspindzeli.ge (7 days), gudauri.com (rental)",
  },
  {
    resort: "bakuriani",
    liftPassDayGel: 75,
    liftPassDayVisitorGel: 100,
    liftPassWeekGel: 490,
    season: "2026/27",
    asOf: "2026-11-24",
    source: "friendly.ge, from the MTA price list",
  },
  {
    resort: "tetnuldi",
    liftPassDayGel: 70,
    liftPassDayVisitorGel: 100,
    season: "2026/27",
    asOf: "2026-11-29",
    source: "maspindzeli.ge, from the MTA price list",
  },
  {
    resort: "hatsvali",
    liftPassDayGel: 70,
    liftPassDayVisitorGel: 100,
    season: "2026/27",
    asOf: "2026-11-29",
    source: "maspindzeli.ge, from the MTA price list",
  },
  {
    resort: "goderdzi",
    liftPassDayGel: 50,
    liftPassDayVisitorGel: 70,
    liftPassWeekGel: 340,
    season: "2026/27",
    asOf: "2026-12-29",
    source: "goderdzi.ski",
  },
];
