import { z } from "zod";

/** MET Norway Locationforecast. Free for commercial use, CC BY 4.0: keep the credit visible. */
const ENDPOINT = "https://api.met.no/weatherapi/locationforecast/2.0/compact";

const details = z.object({ precipitation_amount: z.number().optional() }).partial();
const forecastSchema = z.object({
  properties: z.object({
    timeseries: z
      .array(
        z.object({
          time: z.string(),
          data: z.object({
            instant: z.object({
              details: z.object({ air_temperature: z.number(), wind_speed: z.number() }),
            }),
            next_1_hours: z.object({ details }).optional(),
            next_6_hours: z.object({ details }).optional(),
          }),
        }),
      )
      .min(1),
  }),
});

export type ForecastDay = { date: string; minC: number; maxC: number; precipMm: number };
export type Weather = { tempC: number; windMs: number; at: string; days: ForecastDay[] };

export function parseForecast(json: unknown, now: Date = new Date()): Weather | null {
  const parsed = forecastSchema.safeParse(json);
  if (!parsed.success) return null;
  const series = parsed.data.properties.timeseries;
  // The step covering this moment: the last one that has already started.
  const current = series.filter((s) => new Date(s.time) <= now).at(-1) ?? series[0]!;

  const days = new Map<string, ForecastDay>();
  let coveredUntil = 0;
  for (const s of series) {
    const start = new Date(s.time).getTime();
    const date = new Date(start + 4 * 3_600_000).toISOString().slice(0, 10);
    const temp = s.data.instant.details.air_temperature;
    const day = days.get(date) ?? { date, minC: temp, maxC: temp, precipMm: 0 };
    day.minC = Math.min(day.minC, temp);
    day.maxC = Math.max(day.maxC, temp);
    // Hourly steps also carry a 6-hour total; count each hour only once.
    const [block, hours] = s.data.next_1_hours ? [s.data.next_1_hours, 1] : [s.data.next_6_hours, 6];
    if (block && start >= coveredUntil) {
      day.precipMm += block.details.precipitation_amount ?? 0;
      coveredUntil = start + hours * 3_600_000;
    }
    days.set(date, day);
  }
  return {
    tempC: Math.round(current.data.instant.details.air_temperature),
    windMs: Math.round(current.data.instant.details.wind_speed),
    at: current.time,
    days: [...days.values()].slice(0, 5).map((d) => ({
      date: d.date,
      minC: Math.round(d.minC),
      maxC: Math.round(d.maxC),
      precipMm: Math.round(d.precipMm * 10) / 10,
    })),
  };
}

/** Real snowfall today or tomorrow: at least 5 mm of water while it is freezing. */
export function snowLikely(weather: Weather): boolean {
  return weather.days.slice(0, 2).some((d) => d.precipMm >= 5 && d.minC <= 0);
}

export async function getWeather(place: { lat: number; lng: number; altMinM: number }): Promise<Weather | null> {
  const url = `${ENDPOINT}?lat=${place.lat.toFixed(4)}&lon=${place.lng.toFixed(4)}&altitude=${place.altMinM}`;
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": process.env.WEATHER_USER_AGENT || "winter-site-weather/1.0" },
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return parseForecast(await res.json());
  } catch (err) {
    console.error("[weather] forecast unavailable", err);
    return null;
  }
}
