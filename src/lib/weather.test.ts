import { describe, expect, it } from "vitest";
import { parseForecast } from "./weather";

const step = (time: string, temp: number, one?: number, six?: number) => ({
  time,
  data: {
    instant: { details: { air_temperature: temp, wind_speed: 2.4 } },
    ...(one === undefined ? {} : { next_1_hours: { details: { precipitation_amount: one } } }),
    ...(six === undefined ? {} : { next_6_hours: { details: { precipitation_amount: six } } }),
  },
});

describe("parseForecast", () => {
  it("uses the current step, Tbilisi days, and counts precipitation once", () => {
    const w = parseForecast(
      {
        properties: {
          timeseries: [
            step("2026-12-20T18:00:00Z", -4.4, 1, 9),
            step("2026-12-20T19:00:00Z", -6.6, 2, 9),
            step("2026-12-20T20:00:00Z", -8, undefined, 3),
          ],
        },
      },
      new Date("2026-12-20T19:30:00Z"),
    );
    expect(w).toMatchObject({ tempC: -7, windMs: 2, at: "2026-12-20T19:00:00Z" });
    expect(w?.days).toEqual([
      { date: "2026-12-20", minC: -7, maxC: -4, precipMm: 3 },
      { date: "2026-12-21", minC: -8, maxC: -8, precipMm: 3 },
    ]);
  });

  it("returns null for anything unexpected", () => {
    expect(parseForecast({ properties: { timeseries: [] } })).toBeNull();
    expect(parseForecast("<html>")).toBeNull();
  });
});
