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
    liftPassWeekGel: 470,
    rentalSetDayGel: 45,
    instructorHourGel: 90,
    season: "2026/27",
    asOf: "2026-10-05",
    source: "Gudauri resort office",
  },
  {
    resort: "bakuriani",
    liftPassDayGel: 75,
    liftPassDayVisitorGel: 100,
    liftPassWeekGel: 380,
    rentalSetDayGel: 40,
    instructorHourGel: 80,
    season: "2026/27",
    asOf: "2026-10-05",
    source: "Bakuriani Development Agency",
  },
  {
    resort: "tetnuldi",
    liftPassDayGel: 60,
    liftPassWeekGel: 300,
    rentalSetDayGel: 45,
    instructorHourGel: 100,
    season: "2026/27",
    asOf: "2026-10-05",
    source: "Tetnuldi resort office",
  },
  {
    resort: "hatsvali",
    liftPassDayGel: 40,
    liftPassWeekGel: 190,
    rentalSetDayGel: 40,
    instructorHourGel: 80,
    season: "2026/27",
    asOf: "2026-10-05",
    source: "Hatsvali resort office",
  },
  {
    resort: "goderdzi",
    liftPassDayGel: 50,
    liftPassWeekGel: 240,
    rentalSetDayGel: 40,
    instructorHourGel: 90,
    season: "2026/27",
    asOf: "2026-10-05",
    source: "Goderdzi resort office",
  },
  {
    resort: "kazbegi",
    rentalSetDayGel: 60,
    instructorHourGel: 180,
    season: "2026/27",
    asOf: "2026-10-05",
    source: "Guide associations (indicative)",
  },
];
