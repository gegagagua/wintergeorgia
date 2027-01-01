import "server-only";
import { sql } from "drizzle-orm";
import { tbilisiDate } from "./dates";

type Count = { key: string; count: number };
export type DayStat = { day: string; views: number; visitors: number };

export const STATS_DAYS = 30;

/** Last 30 Tbilisi calendar days, today included. */
export async function loadStats() {
  const { db } = await import("@/db/client");
  const from = tbilisiDate(new Date(), 1 - STATS_DAYS);
  const since = sql`created_at >= (${from}::date at time zone 'Asia/Tbilisi')`;
  const top = (column: ReturnType<typeof sql>) =>
    db.execute<Count>(sql`
      select ${column} as key, count(*)::int as count from page_views
      where ${since} and ${column} is not null group by 1 order by 2 desc limit 8`);

  const [days, totals, pages, referrers, devices, routes] = await Promise.all([
    db.execute<DayStat>(sql`
      select to_char(created_at at time zone 'Asia/Tbilisi', 'YYYY-MM-DD') as day,
             count(*)::int as views, count(distinct visitor)::int as visitors
      from page_views where ${since} group by 1`),
    db.execute<{ bookings: number; confirmed: number; cents: number; upcoming: number }>(sql`
      select count(*) filter (where ${since})::int as bookings,
             count(*) filter (where ${since} and status in ('paid','assigned','completed'))::int as confirmed,
             coalesce(sum(amount_cents) filter (where ${since} and currency = 'USD' and status in ('paid','assigned','completed')), 0)::int as cents,
             count(*) filter (where travel_date >= ${tbilisiDate()}::date and status in ('paid','assigned'))::int as upcoming
      from bookings`),
    top(sql`path`),
    top(sql`referrer_host`),
    top(sql`device`),
    db.execute<Count>(sql`
      select r.slug as key, count(*)::int as count from bookings b join routes r on r.id = b.route_id
      where b.created_at >= (${from}::date at time zone 'Asia/Tbilisi') group by 1 order by 2 desc limit 8`),
  ]);

  const byDay = new Map(days.map((d) => [d.day, d]));
  const series = Array.from({ length: STATS_DAYS }, (_, i): DayStat => {
    const day = tbilisiDate(new Date(), i + 1 - STATS_DAYS);
    return byDay.get(day) ?? { day, views: 0, visitors: 0 };
  });
  const t = totals[0] ?? { bookings: 0, confirmed: 0, cents: 0, upcoming: 0 };
  return {
    series,
    views: series.reduce((n, d) => n + d.views, 0),
    // Visitor ids rotate daily, so this is the sum of daily visitors.
    visits: series.reduce((n, d) => n + d.visitors, 0),
    ...t,
    pages: [...pages],
    referrers: [...referrers],
    devices: [...devices],
    routes: [...routes],
  };
}
