import { NextResponse } from "next/server";
import { getResorts } from "@/lib/content";
import { getRoads, getSnow } from "@/lib/conditions";
import { getWeather } from "@/lib/weather";

export const dynamic = "force-dynamic";

/** GET /api/conditions: confirmed road and snow reports plus the MET Norway forecast. */
export async function GET() {
  const resorts = await getResorts();
  const [roads, perResort] = await Promise.all([
    getRoads(),
    Promise.all(
      resorts.map(async (r) => {
        const [snow, weather] = await Promise.all([getSnow(r.slug), getWeather(r)]);
        return { resort: r.slug, snow, weather };
      }),
    ),
  ]);
  return NextResponse.json(
    { asOf: new Date().toISOString(), roads, resorts: perResort, weatherSource: "MET Norway, CC BY 4.0" },
    { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } },
  );
}
