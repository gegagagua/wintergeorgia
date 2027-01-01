import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { asc, eq } from "drizzle-orm";
import { company } from "@/config/company";
import { REVIEWS_KEY, reviewsSchema, type Review } from "@/config/reviews";
import { events as staticEvents } from "@/content/events";
import { places as staticPlaces } from "@/content/places";
import { prices as staticPrices } from "@/content/prices";
import { resorts as staticResorts } from "@/content/resorts";
import type { EventItem, I18n, Place, Price, Resort, ResortSlug, RouteSlug } from "@/content/types";
import { webcams as staticWebcams, type Webcam } from "@/content/webcams";
import { CATALOG_TAG } from "./catalog";
import { dbEnabled } from "./db-enabled";

/**
 * Everything the owner edits in the admin besides routes, roads and news.
 * The files in `content/` are the starting copy: `pnpm db:seed` loads them
 * once, and they are what the site shows when there is no database.
 */

type Partial18n = { en?: string; ru?: string; ka?: string } | null | undefined;

function i18n(v: Partial18n): I18n {
  const any = v?.en || v?.ka || v?.ru || "";
  return { en: v?.en || any, ru: v?.ru || any, ka: v?.ka || any };
}

const gel = (tetri: number | null) => (tetri === null ? undefined : tetri / 100);

/** ISO time with Tbilisi's offset, so the first ten characters are the local date. */
export function tbilisiIso(at: Date): string {
  return `${new Date(at.getTime() + 4 * 3_600_000).toISOString().slice(0, 19)}+04:00`;
}

async function database() {
  const [{ db }, schema] = await Promise.all([import("@/db/client"), import("@/db/schema")]);
  return { db, s: schema };
}

/** Cached database read. Without a database, or while it is down, the bundled copy is shown. */
function source<T>(name: string, load: () => Promise<T | null>, bundled: T): () => Promise<T> {
  const cached = unstable_cache(load, [`content-${name}`], { tags: [CATALOG_TAG], revalidate: 3600 });
  return cache(async () => {
    if (!dbEnabled()) return bundled;
    try {
      return (await cached()) ?? bundled;
    } catch (err) {
      console.error(`[content] ${name}: database read failed, showing the bundled copy`, err);
      return bundled;
    }
  });
}

/* resorts ----------------------------------------------------------------- */

export async function loadResorts(): Promise<Resort[] | null> {
  const { db, s } = await database();
  const rows = await db.select().from(s.resorts);
  return staticResorts.map((base): Resort => {
    const row = rows.find((r) => r.slug === base.slug);
    if (!row) return base;
    return {
      ...base,
      // Once edited, the saved fields are complete: an emptied one stays empty.
      ...(row.details
        ? { bestTime: undefined, apresSki: undefined, gearTips: undefined, nearbyTowns: undefined, parkingNote: undefined, ...row.details }
        : {}),
      altMinM: row.altitudeMinM ?? base.altMinM,
      altMaxM: row.altitudeMaxM ?? base.altMaxM,
      slopeKm: row.slopeKm === null ? base.slopeKm : Number(row.slopeKm),
      liftsTotal: row.liftsTotal ?? base.liftsTotal,
      seasonFrom: row.seasonFrom ?? base.seasonFrom,
      seasonTo: row.seasonTo ?? base.seasonTo,
      seasonOverride:
        row.seasonState === "auto"
          ? undefined
          : { state: row.seasonState, note: row.seasonNoteI18n ? i18n(row.seasonNoteI18n) : undefined },
      description: row.descriptionI18n ? i18n(row.descriptionI18n) : base.description,
    };
  });
}

/** Resorts with the figures and texts edited in the admin. For names and slugs alone use `content/resorts`. */
export const getResorts = source("resorts", loadResorts, staticResorts);

export async function getResort(slug: string): Promise<Resort | undefined> {
  return (await getResorts()).find((r) => r.slug === slug);
}

/* prices ------------------------------------------------------------------ */

export async function loadPrices(): Promise<Price[] | null> {
  const { db, s } = await database();
  const rows = await db
    .select({ p: s.resortPrices, resort: s.resorts.slug })
    .from(s.resortPrices)
    .innerJoin(s.resorts, eq(s.resorts.id, s.resortPrices.resortId));
  if (rows.length === 0) return null;
  const order = new Map(staticResorts.map((r, i) => [r.slug as string, i]));
  return rows
    .map(({ p, resort }) => ({
      resort: resort as ResortSlug,
      season: p.season,
      liftPassDayGel: gel(p.liftDayTetri),
      liftPassDayVisitorGel: gel(p.liftDayVisitorTetri),
      liftPassWeekGel: gel(p.liftWeekTetri),
      rentalSetDayGel: gel(p.rentalDayTetri),
      instructorHourGel: gel(p.instructorHourTetri),
      asOf: p.asOf,
      source: p.source ?? undefined,
    }))
    .sort((a, b) => b.season.localeCompare(a.season) || (order.get(a.resort) ?? 9) - (order.get(b.resort) ?? 9));
}

/** Newest season first. */
export const getPrices = source("prices", loadPrices, staticPrices);

/* events ------------------------------------------------------------------ */

async function loadEvents(): Promise<EventItem[] | null> {
  const { db, s } = await database();
  const rows = await db
    .select({ e: s.events, resort: s.resorts.slug, route: s.routes.slug })
    .from(s.events)
    .leftJoin(s.resorts, eq(s.resorts.id, s.events.resortId))
    .leftJoin(s.routes, eq(s.routes.id, s.events.routeId))
    .orderBy(asc(s.events.startsAt));
  if (rows.length === 0) return null;
  return rows
    .filter(({ e, resort }) => e.status === "published" && resort)
    .map(({ e, resort, route }) => ({
      slug: e.slug,
      resort: resort as ResortSlug,
      title: i18n(e.titleI18n),
      body: i18n(e.bodyI18n),
      category: e.category as EventItem["category"],
      startsAt: tbilisiIso(e.startsAt),
      endsAt: e.endsAt ? tbilisiIso(e.endsAt) : undefined,
      ticketPriceGel: gel(e.ticketPriceTetri),
      ticketUrl: e.ticketUrl ?? undefined,
      transferRoute: (route ?? undefined) as RouteSlug | undefined,
      featured: e.featured,
    }));
}

/** Published events, past ones included. */
export const getEvents = source("events", loadEvents, staticEvents);

/** Events that have not ended yet, soonest first. */
export async function getUpcomingEvents(now = new Date()): Promise<EventItem[]> {
  return (await getEvents())
    .filter((e) => new Date(e.endsAt ?? e.startsAt) >= now)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

/* places ------------------------------------------------------------------ */

async function loadPlaces(): Promise<Place[] | null> {
  const { db, s } = await database();
  const rows = await db
    .select({ p: s.places, resort: s.resorts.slug })
    .from(s.places)
    .innerJoin(s.resorts, eq(s.resorts.id, s.places.resortId))
    .orderBy(asc(s.places.createdAt), asc(s.places.slug));
  if (rows.length === 0) return null;
  return rows
    .filter(({ p }) => p.published && !p.deletedAt)
    .map(({ p, resort }) => ({
      slug: p.slug,
      resort: resort as ResortSlug,
      category: p.category as Place["category"],
      name: i18n(p.nameI18n),
      description: i18n(p.descriptionI18n),
      priceFromGel: gel(p.priceFromTetri),
      hours: p.hours ? i18n(p.hours) : undefined,
      phone: p.phone ?? undefined,
      bookingUrl: p.bookingUrl ?? undefined,
      tags: p.tags ?? [],
    }));
}

export const getPlaces = source("places", loadPlaces, staticPlaces);

/* webcams ----------------------------------------------------------------- */

async function loadWebcams(): Promise<Webcam[] | null> {
  const { db, s } = await database();
  const rows = await db
    .select({ w: s.webcams, resort: s.resorts.slug })
    .from(s.webcams)
    .innerJoin(s.resorts, eq(s.resorts.id, s.webcams.resortId))
    .orderBy(asc(s.webcams.name));
  return rows
    .filter(({ w }) => w.published)
    .map(({ w, resort }) => ({
      slug: w.slug,
      resort: resort as ResortSlug,
      name: w.name,
      url: w.url,
      attribution: w.attribution,
      elevationM: w.elevationM ?? undefined,
    }));
}

export const getWebcams = source("webcams", loadWebcams, staticWebcams);

/* contacts ---------------------------------------------------------------- */

export const CONTACT_KEYS = ["phone", "whatsapp", "email", "facebook", "instagram", "youtube", "messenger", "legalName", "idNumber", "address_en", "address_ru", "address_ka"] as const;
export type Contacts = Partial<Record<(typeof CONTACT_KEYS)[number], string>>;

const bundledContacts: Contacts = {
  phone: company.contacts.phone ?? undefined,
  whatsapp: company.contacts.whatsapp ?? undefined,
  email: company.contacts.email ?? undefined,
  legalName: company.legalName ?? undefined,
  idNumber: company.idNumber ?? undefined,
  address_en: company.registeredAddress?.en,
  address_ru: company.registeredAddress?.ru,
  address_ka: company.registeredAddress?.ka,
  facebook: company.socials.facebook,
  instagram: company.socials.instagram,
};

export async function loadContacts(): Promise<Contacts> {
  const { db, s } = await database();
  const rows = await db.select().from(s.siteSettings);
  const saved = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return { ...bundledContacts, ...Object.fromEntries(CONTACT_KEYS.flatMap((k) => (saved[k] ? [[k, saved[k]]] : []))) };
}

/** Public contacts and profiles. Missing ones are not shown anywhere. */
export const getContacts = source("contacts", loadContacts, bundledContacts);

/** Registered address in the reader's language, or in whichever one is filled in. */
export const addressIn = (c: Contacts, l: "en" | "ru" | "ka") => c[`address_${l}`] ?? c.address_en ?? c.address_ka ?? c.address_ru;

/* reviews ----------------------------------------------------------------- */

export async function loadReviews(): Promise<Review[]> {
  const { db, s } = await database();
  const [row] = await db.select().from(s.siteSettings).where(eq(s.siteSettings.key, REVIEWS_KEY));
  return row ? reviewsSchema.parse(JSON.parse(row.value)) : [];
}

/** Approved by the owner in /admin/reviews, each tied to a booking. Newest first. */
export const getReviews = source("reviews", loadReviews, []);
