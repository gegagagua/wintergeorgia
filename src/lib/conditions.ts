import "server-only";
import { unstable_cache } from "next/cache";
import { roads } from "@/content/roads";
import type { ResortSlug, Restriction, Road, Status } from "@/content/types";
import { dbEnabled } from "./db-enabled";

export const CONDITIONS_TAG = "conditions";

/** Older than this is history, not a report. A mountain road can close within hours. */
const ROAD_FRESH_MS = 12 * 3_600_000;
const SNOW_FRESH_MS = 24 * 3_600_000;

export type RoadReport = { status: Status; restriction: Restriction; note?: string; at: string };
export type LiveRoad = Road & { report: RoadReport | null };
export type SnowReport = {
  resort: ResortSlug;
  baseCm: number;
  topCm: number;
  new24hCm: number;
  liftsOpen: number;
  liftsTotal: number;
  at: string;
};

/** Latest operator entries, whatever their age. */
export async function loadReports() {
  if (!dbEnabled()) return { roads: {} as Record<string, RoadReport>, snow: [] as SnowReport[] };
  const [{ db }, s, { desc, eq }] = await Promise.all([
    import("@/db/client"),
    import("@/db/schema"),
    import("drizzle-orm"),
  ]);
  const [roadRows, snowRows] = await Promise.all([
    db
      .selectDistinctOn([s.roads.slug], { slug: s.roads.slug, r: s.roadStatus })
      .from(s.roadStatus)
      .innerJoin(s.roads, eq(s.roads.id, s.roadStatus.roadId))
      .orderBy(s.roads.slug, desc(s.roadStatus.recordedAt)),
    db
      .selectDistinctOn([s.resorts.slug], { slug: s.resorts.slug, r: s.snowReports })
      .from(s.snowReports)
      .innerJoin(s.resorts, eq(s.resorts.id, s.snowReports.resortId))
      .orderBy(s.resorts.slug, desc(s.snowReports.measuredAt)),
  ]);
  return {
    roads: Object.fromEntries(
      roadRows.map(({ slug, r }): [string, RoadReport] => [
        slug,
        {
          status: r.status,
          restriction: r.restriction,
          note: r.noteI18n?.en,
          at: r.recordedAt.toISOString(),
        },
      ]),
    ),
    snow: snowRows.map(
      ({ slug, r }): SnowReport => ({
        resort: slug as ResortSlug,
        baseCm: r.baseCm ?? 0,
        topCm: r.topCm ?? 0,
        new24hCm: r.new24hCm ?? 0,
        liftsOpen: r.liftsOpen ?? 0,
        liftsTotal: r.liftsTotal ?? 0,
        at: r.measuredAt.toISOString(),
      }),
    ),
  };
}

const cachedReports = unstable_cache(loadReports, ["condition-reports"], {
  tags: [CONDITIONS_TAG],
  revalidate: 900,
});

async function freshReports() {
  try {
    const all = await cachedReports();
    const age = (at: string) => Date.now() - new Date(at).getTime();
    return {
      roads: Object.fromEntries(Object.entries(all.roads).filter(([, r]) => age(r.at) < ROAD_FRESH_MS)),
      snow: all.snow.filter((r) => age(r.at) < SNOW_FRESH_MS),
    };
  } catch (err) {
    console.error("[conditions] reports unavailable", err);
    return { roads: {} as Record<string, RoadReport>, snow: [] as SnowReport[] };
  }
}

export async function getRoads(): Promise<LiveRoad[]> {
  const reports = await freshReports();
  return roads.map((r) => ({ ...r, report: reports.roads[r.slug] ?? null }));
}

export async function getSnow(resort: string): Promise<SnowReport | null> {
  return (await freshReports()).snow.find((r) => r.resort === resort) ?? null;
}
