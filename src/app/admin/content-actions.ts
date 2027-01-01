"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import type { ResortDetails } from "@/db/schema";
import { resorts } from "@/content/resorts";
import type { I18n } from "@/content/types";
import { requireAdmin } from "@/lib/admin-guard";
import { REVIEWS_KEY, type Review } from "@/config/reviews";
import { getBooking } from "@/lib/booking-store";
import { CONTACT_KEYS, loadReviews } from "@/lib/content";
import { tbilisiDate } from "@/lib/dates";
import { EVENT_CATEGORIES, PLACE_CATEGORIES } from "@/lib/section-names";
import { pingPaths } from "@/lib/indexnow";
import { parseHighlights, parseLifts } from "@/lib/resort-form";
import { eventSlug, slugify } from "@/lib/slug";
import { audit, blank, database, done, flag, id, int, publishCatalog, text, webUrl } from "./form";

const resortSlug = z.string().refine((s) => resorts.some((r) => r.slug === s));
const need = (max: number) => z.string().trim().min(1).max(max);
/** Whole lari in the form, tetri in the database. */
const gel = z.preprocess(blank, int(0, 100_000).transform((n) => n * 100).optional()).transform((n) => n ?? null);

/** Reads name_en, name_ru and name_ka. */
function trilingual(form: FormData, name: string): I18n {
  const read = (l: string) => String(form.get(`${name}_${l}`) ?? "").replace(/\r\n/g, "\n").trim();
  return { en: read("en"), ru: read("ru"), ka: read("ka") };
}
const full = (max: number) => z.object({ en: need(max), ru: need(max), ka: need(max) });
const full3 = (form: FormData, name: string, max: number) => full(max).safeParse(trilingual(form, name));

async function resortId(slug: string, page: string): Promise<string> {
  const { db, schema } = await database();
  const [row] = await db.select({ id: schema.resorts.id }).from(schema.resorts).where(eq(schema.resorts.slug, slug));
  return row?.id ?? done(page, "missing");
}

/* resorts ----------------------------------------------------------------- */

const resortSchema = z.object({
  resort: resortSlug,
  altitudeMinM: int(0, 6000),
  altitudeMaxM: int(0, 6000),
  slopeKm: z.preprocess(blank, z.coerce.number().min(0).max(1000).optional()),
  liftsTotal: int(0, 100),
  seasonFrom: z.iso.date(),
  seasonTo: z.iso.date(),
  seasonState: z.enum(["auto", "preseason", "open", "closed"]),
  lifts: z.string().max(4000),
  faqCount: int(0, 40),
});

const TEXTS = ["bestFor", "bestTime", "apresSki", "gearTips", "nearbyTowns", "parkingNote"] as const;

export async function saveResort(form: FormData) {
  await requireAdmin();
  const parsed = resortSchema.safeParse(Object.fromEntries(form));
  const description = full3(form, "description", 2000);
  if (!parsed.success || !description.success) done("resorts", "invalid");
  const r = parsed.data;
  if (r.altitudeMinM > r.altitudeMaxM) done("resorts", "invalid");
  if (r.seasonFrom > r.seasonTo) done("resorts", "dates");

  const lifts = parseLifts(r.lifts);
  if (!lifts) done("resorts", "lifts");
  const highlights = parseHighlights(trilingual(form, "highlights"));
  if (!highlights) done("resorts", "highlights");
  const details: ResortDetails = { lifts, highlights };
  for (const key of TEXTS) {
    const value = trilingual(form, key);
    // A field with one language missing would show an empty block to those readers.
    if (key === "bestFor" || value.en || value.ru || value.ka) {
      if (!full(3000).safeParse(value).success) done("resorts", "invalid");
      details[key] = value;
    }
  }
  const faqs: { q: I18n; a: I18n }[] = [];
  for (let i = 0; i < r.faqCount; i++) {
    const [q, a] = [trilingual(form, `q${i}`), trilingual(form, `a${i}`)];
    if (![...Object.values(q), ...Object.values(a)].some(Boolean)) continue;
    if (!full(300).safeParse(q).success || !full(2000).safeParse(a).success) done("resorts", "faqs");
    faqs.push({ q, a });
  }
  details.faqs = faqs;

  const note = trilingual(form, "note");
  const { db, schema } = await database();
  const [row] = await db
    .update(schema.resorts)
    .set({
      altitudeMinM: r.altitudeMinM,
      altitudeMaxM: r.altitudeMaxM,
      slopeKm: r.slopeKm === undefined ? null : String(r.slopeKm),
      liftsTotal: r.liftsTotal,
      seasonFrom: r.seasonFrom,
      seasonTo: r.seasonTo,
      seasonState: r.seasonState,
      seasonNoteI18n: note.en || note.ru || note.ka ? note : null,
      descriptionI18n: description.data,
      details,
      updatedAt: new Date(),
    })
    .where(eq(schema.resorts.slug, r.resort))
    .returning({ id: schema.resorts.id });
  if (!row) done("resorts", "missing");
  await audit("update", "resort", row.id, { ...r, details });
  publishCatalog();
  after(() => pingPaths([`/resorts/${r.resort}`, "/resorts"]));
  done("resorts");
}

/* prices ------------------------------------------------------------------ */

const priceSchema = z.object({
  resort: resortSlug,
  season: z.string().regex(/^20\d\d\/\d\d$/).refine((s) => Number(s.slice(5)) === (Number(s.slice(2, 4)) + 1) % 100),
  liftDayTetri: gel,
  liftDayVisitorTetri: gel,
  liftWeekTetri: gel,
  rentalDayTetri: gel,
  instructorHourTetri: gel,
  source: text(200),
});

/** Saving a row means "checked today": the date next to the price moves with it. */
export async function savePrice(form: FormData) {
  await requireAdmin();
  const parsed = priceSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) done("prices", "invalid");
  const { resort, source, ...rest } = parsed.data;
  const { db, schema } = await database();
  const values = { ...rest, source: source ?? null, asOf: tbilisiDate(), resortId: await resortId(resort, "prices") };
  const { resortPrices } = schema;
  const [row] = await db
    .insert(resortPrices)
    .values(values)
    .onConflictDoUpdate({ target: [resortPrices.resortId, resortPrices.season], set: { ...values, updatedAt: new Date() } })
    .returning({ id: resortPrices.id });
  await audit("update", "resort_price", row?.id, values);
  publishCatalog();
  after(() => pingPaths(["/prices", `/resorts/${resort}`]));
  done("prices");
}

/* events ------------------------------------------------------------------ */

const localTime = z.string().regex(/^\d{4}-\d\d-\d\dT\d\d:\d\d$/).transform((s) => new Date(`${s}:00+04:00`));
const eventSchema = z.object({
  eventId: id,
  resort: resortSlug,
  category: z.enum(EVENT_CATEGORIES),
  startsAt: localTime,
  endsAt: z.preprocess(blank, localTime.optional()),
  ticketPriceTetri: gel,
  ticketUrl: webUrl,
  routeId: id,
  featured: flag,
  status: z.enum(["published", "draft"]),
});

export async function saveEvent(form: FormData) {
  await requireAdmin();
  const parsed = eventSchema.safeParse(Object.fromEntries(form));
  const title = full3(form, "title", 140);
  const body = full3(form, "body", 4000);
  if (!parsed.success || !title.success || !body.success) done("events", "invalid");
  const { eventId, resort, ...e } = parsed.data;
  if (e.endsAt && e.endsAt <= e.startsAt) done("events", "dates");
  const { db, schema } = await database();
  const { events } = schema;
  const values = {
    ...e,
    endsAt: e.endsAt ?? null,
    ticketUrl: e.ticketUrl ?? null,
    routeId: e.routeId ?? null,
    resortId: await resortId(resort, "events"),
    titleI18n: title.data,
    bodyI18n: body.data,
  };
  const [row] = eventId
    ? await db.update(events).set({ ...values, updatedAt: new Date() }).where(eq(events.id, eventId)).returning()
    : await db.insert(events).values({ ...values, slug: eventSlug(title.data.en, tbilisiDate(e.startsAt)) }).returning();
  if (!row) done("events", "missing");
  await audit(eventId ? "update" : "create", "event", row.id, { status: e.status, title: title.data.en });
  publishCatalog();
  if (e.status === "published") after(() => pingPaths([`/events/${row.slug}`, "/events"]));
  done("events");
}

/* places ------------------------------------------------------------------ */

const phone = z.preprocess(blank, z.string().trim().regex(/^\+?[\d ()-]{6,24}$/).optional());
const placeSchema = z.object({
  placeId: id,
  resort: resortSlug,
  category: z.enum(PLACE_CATEGORIES),
  priceFromTetri: gel,
  phone,
  bookingUrl: webUrl,
  tags: text(300),
  published: flag,
});

export async function savePlace(form: FormData) {
  await requireAdmin();
  const parsed = placeSchema.safeParse(Object.fromEntries(form));
  const name = full3(form, "name", 120);
  const description = full3(form, "description", 2000);
  const hours = trilingual(form, "hours");
  if (!parsed.success || !name.success || !description.success) done("places", "invalid");
  const { placeId, resort, tags, ...p } = parsed.data;
  const { db, schema } = await database();
  const { places } = schema;
  const values = {
    ...p,
    phone: p.phone ?? null,
    bookingUrl: p.bookingUrl ?? null,
    resortId: await resortId(resort, "places"),
    nameI18n: name.data,
    descriptionI18n: description.data,
    hours: hours.en || hours.ru || hours.ka ? hours : null,
    tags: (tags ?? "").split(",").map((t) => t.trim()).filter(Boolean),
  };
  const [row] = placeId
    ? await db.update(places).set({ ...values, updatedAt: new Date() }).where(eq(places.id, placeId)).returning()
    : await db
        .insert(places)
        .values({ ...values, slug: `${resort}-${slugify(name.data.en, "place")}` })
        .onConflictDoNothing()
        .returning();
  if (!row) done("places", placeId ? "missing" : "exists");
  await audit(placeId ? "update" : "create", "place", row.id, { published: p.published, name: name.data.en });
  publishCatalog();
  if (p.published) after(() => pingPaths([`/things-to-do/${resort}/${row.slug}`, `/things-to-do/${resort}`]));
  done("places");
}

/* webcams ----------------------------------------------------------------- */

const webcamSchema = z.object({
  webcamId: id,
  resort: resortSlug,
  name: need(80),
  url: z.url({ protocol: /^https?$/ }).max(500),
  attribution: need(80),
  elevationM: z.preprocess(blank, int(0, 6000).optional()),
  published: flag,
});

export async function saveWebcam(form: FormData) {
  await requireAdmin();
  const parsed = webcamSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) done("webcams", "invalid");
  const { webcamId, resort, ...w } = parsed.data;
  const { db, schema } = await database();
  const { webcams } = schema;
  const values = { ...w, elevationM: w.elevationM ?? null, resortId: await resortId(resort, "webcams") };
  const [row] = webcamId
    ? await db.update(webcams).set({ ...values, updatedAt: new Date() }).where(eq(webcams.id, webcamId)).returning()
    : await db.insert(webcams).values({ ...values, slug: eventSlug(w.name, resort) }).returning();
  if (!row) done("webcams", "missing");
  await audit(webcamId ? "update" : "create", "webcam", row.id, values);
  publishCatalog();
  done("webcams");
}

/* contacts ---------------------------------------------------------------- */

const profile = (host: RegExp) => webUrl.refine((u) => !u || host.test(new URL(u).hostname));
const contactsSchema = z.object({
  phone,
  whatsapp: phone,
  email: z.preprocess(blank, z.email().max(200).optional()),
  facebook: profile(/(^|\.)facebook\.com$/),
  instagram: profile(/(^|\.)instagram\.com$/),
  youtube: profile(/(^|\.)youtube\.com$/),
  messenger: z.preprocess(blank, z.string().trim().regex(/^[\w.-]{3,80}$/).optional()),
  legalName: text(200),
  idNumber: z.preprocess(blank, z.string().trim().regex(/^(\d{9}|\d{11})$/).optional()),
  address_en: text(300),
  address_ru: text(300),
  address_ka: text(300),
});

export async function saveContacts(form: FormData) {
  await requireAdmin();
  const parsed = contactsSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) done("settings", "invalid");
  const { db, schema } = await database();
  const { siteSettings } = schema;
  await db.transaction(async (tx) => {
    for (const key of CONTACT_KEYS) {
      const value = parsed.data[key];
      if (value) {
        await tx
          .insert(siteSettings)
          .values({ key, value })
          .onConflictDoUpdate({ target: siteSettings.key, set: { value, updatedAt: sql`now()` } });
      } else {
        await tx.delete(siteSettings).where(eq(siteSettings.key, key));
      }
    }
  });
  await audit("update", "contacts", undefined, parsed.data);
  publishCatalog();
  revalidatePath("/admin/settings");
  done("settings");
}

/* reviews ----------------------------------------------------------------- */

const reviewSchema = z.object({
  bookingRef: need(40),
  rating: int(1, 5),
  body: need(1500),
  locale: z.enum(["en", "ru", "ka"]),
  authorFirstName: need(60),
  authorOrigin: text(60),
});

async function writeReviews(reviews: Review[]) {
  const { db, schema } = await database();
  const value = JSON.stringify(reviews);
  await db
    .insert(schema.siteSettings)
    .values({ key: REVIEWS_KEY, value })
    .onConflictDoUpdate({ target: schema.siteSettings.key, set: { value, updatedAt: sql`now()` } });
  publishCatalog();
  revalidatePath("/admin/reviews");
}

export async function addReview(form: FormData) {
  await requireAdmin();
  const parsed = reviewSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) done("reviews", "invalid");
  const booking = await getBooking(parsed.data.bookingRef);
  if (!booking) done("reviews", "booking");
  const current = await loadReviews();
  if (current.some((r) => r.bookingRef === booking.ref)) done("reviews", "exists");
  const review: Review = {
    ...parsed.data,
    id: crypto.randomUUID(),
    bookingRef: booking.ref,
    travelDate: booking.travelDate,
    publishedAt: new Date().toISOString(),
  };
  await writeReviews([review, ...current]);
  await audit("create", "review", undefined, { bookingRef: booking.ref, rating: review.rating });
  done("reviews");
}

export async function deleteReview(form: FormData) {
  await requireAdmin();
  const current = await loadReviews();
  const gone = current.find((r) => r.id === form.get("id"));
  if (!gone) done("reviews", "missing");
  await writeReviews(current.filter((r) => r.id !== gone.id));
  await audit("delete", "review", undefined, gone);
  done("reviews");
}
