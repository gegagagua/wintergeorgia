import { sql } from "drizzle-orm";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import { seedArticles } from "../content/articles";
import { events } from "../content/events";
import { places } from "../content/places";
import { prices } from "../content/prices";
import type { Article } from "../content/types";
import * as schema from "./schema";

type NewsCategory = (typeof schema.newsPosts.$inferInsert)["category"];
const tetri = (gel: number | undefined) => (gel === undefined ? null : Math.round(gel * 100));

/**
 * Loads the copy kept in `content/` into the tables behind the admin. Safe to
 * repeat: rows that exist, edited or hidden ones included, are left alone.
 */
export async function importContent(db: PostgresJsDatabase<typeof schema>) {
  const resortIds = new Map((await db.select().from(schema.resorts)).map((r) => [r.slug, r.id]));
  const routeIds = new Map((await db.select().from(schema.routes)).map((r) => [r.slug, r.id]));
  const resortId = (slug: string) => {
    const id = resortIds.get(slug);
    if (!id) throw new Error(`resort ${slug} is not in the database`);
    return id;
  };

  return db.transaction(async (tx) => {
    const priceRows = await tx
      .insert(schema.resortPrices)
      .values(
        prices.map((p) => ({
          resortId: resortId(p.resort),
          season: p.season,
          liftDayTetri: tetri(p.liftPassDayGel),
          liftDayVisitorTetri: tetri(p.liftPassDayVisitorGel),
          liftWeekTetri: tetri(p.liftPassWeekGel),
          rentalDayTetri: tetri(p.rentalSetDayGel),
          instructorHourTetri: tetri(p.instructorHourGel),
          asOf: p.asOf,
          source: p.source,
        })),
      )
      .onConflictDoNothing()
      .returning({ id: schema.resortPrices.id });

    const eventRows = await tx
      .insert(schema.events)
      .values(
        events.map((e) => ({
          slug: e.slug,
          resortId: resortId(e.resort),
          titleI18n: e.title,
          bodyI18n: e.body,
          category: e.category,
          startsAt: new Date(e.startsAt),
          endsAt: e.endsAt ? new Date(e.endsAt) : null,
          ticketPriceTetri: tetri(e.ticketPriceGel),
          ticketUrl: e.ticketUrl,
          routeId: e.transferRoute ? routeIds.get(e.transferRoute) : undefined,
          featured: e.featured ?? false,
          status: "published" as const,
        })),
      )
      .onConflictDoNothing()
      .returning({ id: schema.events.id });

    const placeRows = await tx
      .insert(schema.places)
      .values(
        places.map((p) => ({
          slug: p.slug,
          resortId: resortId(p.resort),
          category: p.category,
          nameI18n: p.name,
          descriptionI18n: p.description,
          priceFromTetri: tetri(p.priceFromGel),
          hours: p.hours,
          phone: p.phone,
          bookingUrl: p.bookingUrl,
          tags: p.tags,
          published: true,
        })),
      )
      .onConflictDoNothing()
      .returning({ id: schema.places.id });

    const newsRows = await tx
      .insert(schema.newsPosts)
      .values(
        seedArticles.map((a: Article) => ({
          slug: a.slug,
          status: "published" as const,
          title: a.title,
          excerpt: a.excerpt,
          body: a.body,
          category: a.category as NewsCategory,
          resort: a.resort,
          sourceUrl: a.sourceUrl,
          sourceName: a.sourceName,
          publishedAt: new Date(a.publishedAt),
          createdAt: new Date(a.publishedAt),
          updatedAt: sql`${a.updatedAt ?? a.publishedAt}::timestamptz`,
        })),
      )
      .onConflictDoNothing()
      .returning({ id: schema.newsPosts.id });

    return { prices: priceRows.length, events: eventRows.length, places: placeRows.length, news: newsRows.length };
  });
}
