"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { and, eq, gte, inArray, isNull, ne, or } from "drizzle-orm";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-guard";
import { resorts } from "@/content/resorts";
import { roads } from "@/content/roads";
import { updateBooking } from "@/lib/booking-store";
import { CATALOG_TAG } from "@/lib/catalog";
import { CONDITIONS_TAG } from "@/lib/conditions";
import { pingPaths } from "@/lib/indexnow";
import { tbilisiDate } from "@/lib/dates";
import { NEWS_CATEGORIES, NEWS_TAG } from "@/lib/news";
import { createDraft, newsSlug } from "@/lib/news-draft";
import { videoExists, youtubeId } from "@/lib/youtube";

const CLASSES = ["shared", "sedan", "minivan", "suv4x4"] as const;

const blank = (v: unknown) => (typeof v === "string" && v.trim() === "" ? undefined : v);
const text = (max: number) => z.preprocess(blank, z.string().trim().max(max).optional());
const int = (min: number, max: number) => z.coerce.number().int().min(min).max(max);
const flag = z.preprocess((v) => v === "on", z.boolean());
const id = z.preprocess(blank, z.uuid().optional());

async function database() {
  const [{ db }, schema] = await Promise.all([import("@/db/client"), import("@/db/schema")]);
  return { db, schema };
}

async function audit(action: string, entity: string, entityId: string | undefined, diff: unknown) {
  const { db, schema } = await database();
  await db.insert(schema.auditLog).values({ action, entity, entityId, diff });
}

function done(page: string, error?: string): never {
  redirect(`/admin/${page}?${error ? `error=${error}` : "saved=1"}` as never);
}

function publishCatalog() {
  revalidateTag(CATALOG_TAG);
  revalidatePath("/", "layout");
}

const vehicleSchema = z.object({
  id,
  name: z.string().trim().min(2).max(80),
  vehicleClass: z.enum(["sedan", "minivan", "suv4x4"]),
  plate: z.preprocess(blank, z.string().trim().toUpperCase().max(15).optional()),
  year: z.preprocess(blank, int(1980, 2100).optional()),
  seats: int(1, 60),
  has4x4: flag,
  hasChains: flag,
  hasWinterTyres: flag,
  hasSkiRack: flag,
  hasChildSeat: flag,
  notes: text(1000),
  active: flag,
});

export async function saveVehicle(form: FormData) {
  await requireAdmin();
  const parsed = vehicleSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) done("vehicles", "invalid");
  const { id: vehicleId, ...v } = parsed.data;
  const { db, schema } = await database();
  if (v.plate) {
    const [taken] = await db
      .select({ id: schema.vehicles.id })
      .from(schema.vehicles)
      .where(
        and(
          eq(schema.vehicles.plate, v.plate),
          vehicleId ? ne(schema.vehicles.id, vehicleId) : undefined,
        ),
      );
    if (taken) done("vehicles", "plate");
  }
  const values = { ...v, plate: v.plate ?? null, year: v.year ?? null, notes: v.notes ?? null };
  const [row] = vehicleId
    ? await db
        .update(schema.vehicles)
        .set({ ...values, updatedAt: new Date() })
        .where(eq(schema.vehicles.id, vehicleId))
        .returning({ id: schema.vehicles.id })
    : await db.insert(schema.vehicles).values(values).returning({ id: schema.vehicles.id });
  if (!row) done("vehicles", "missing");
  await audit(vehicleId ? "update" : "create", "vehicle", row.id, values);
  revalidatePath("/admin/vehicles");
  done("vehicles");
}

const routeSchema = z.object({
  id: z.uuid(),
  distanceKm: int(1, 2000),
  durationMin: int(5, 2000),
  requires4x4: flag,
  isScheduled: flag,
  active: flag,
  descriptionEn: text(2000),
  descriptionRu: text(2000),
  descriptionKa: text(2000),
});

const pricesSchema = z.array(
  z.object({
    vehicleClass: z.enum(CLASSES),
    priceGel: z.preprocess(blank, int(1, 20_000).optional()),
    maxPax: z.preprocess(blank, int(1, 60).optional()),
  }),
);

export async function saveRoute(form: FormData) {
  await requireAdmin();
  const parsed = routeSchema.safeParse(Object.fromEntries(form));
  const prices = pricesSchema.safeParse(
    CLASSES.map((vehicleClass) => ({
      vehicleClass,
      priceGel: form.get(`price_${vehicleClass}`) ?? "",
      maxPax: form.get(`pax_${vehicleClass}`) ?? "",
    })),
  );
  if (!parsed.success || !prices.success) done("routes", "invalid");
  if (prices.data.some((p) => (p.priceGel === undefined) !== (p.maxPax === undefined))) {
    done("routes", "price");
  }
  const r = parsed.data;
  const today = tbilisiDate();
  const yesterday = tbilisiDate(new Date(), -1);
  const { db, schema } = await database();
  const { routes, routePrices } = schema;
  const hasCopy = r.descriptionEn ?? r.descriptionRu ?? r.descriptionKa;

  await db.transaction(async (tx) => {
    await tx
      .update(routes)
      .set({
        distanceKm: String(r.distanceKm),
        durationMin: r.durationMin,
        requires4x4: r.requires4x4,
        isScheduled: r.isScheduled,
        active: r.active,
        descriptionI18n: hasCopy
          ? { en: r.descriptionEn, ru: r.descriptionRu, ka: r.descriptionKa }
          : null,
        updatedAt: new Date(),
      })
      .where(eq(routes.id, r.id));

    for (const p of prices.data) {
      const current = and(
        eq(routePrices.routeId, r.id),
        eq(routePrices.vehicleClass, p.vehicleClass),
        or(isNull(routePrices.validTo), gte(routePrices.validTo, today)),
      );
      const rows = await tx.select().from(routePrices).where(current);
      const live = rows.sort((a, b) => b.validFrom.localeCompare(a.validFrom))[0];
      const priceTetri = p.priceGel === undefined ? undefined : p.priceGel * 100;
      if (live && live.priceTetri === priceTetri && live.maxPax === p.maxPax) continue;
      // Close the old window instead of overwriting it, so price history survives.
      await tx.update(routePrices).set({ validTo: yesterday, updatedAt: new Date() }).where(current);
      if (priceTetri !== undefined && p.maxPax !== undefined) {
        await tx
          .insert(routePrices)
          .values({
            routeId: r.id,
            vehicleClass: p.vehicleClass,
            priceTetri,
            maxPax: p.maxPax,
            validFrom: today,
          })
          .onConflictDoUpdate({
            target: [routePrices.routeId, routePrices.vehicleClass, routePrices.validFrom],
            set: { priceTetri, maxPax: p.maxPax, validTo: null, updatedAt: new Date() },
          });
      }
    }
  });
  await audit("update", "route", r.id, { ...r, prices: prices.data });
  publishCatalog();
  const [saved] = await db.select({ slug: routes.slug }).from(routes).where(eq(routes.id, r.id));
  if (saved && r.active) after(() => pingPaths([`/transfers/${saved.slug}`, "/transfers", "/prices"]));
  done("routes");
}

const newRouteSchema = z.object({
  fromPointId: z.uuid(),
  toPointId: z.uuid(),
  region: z.enum(["from-tbilisi", "from-airports", "svaneti", "adjara", "cross-country"]),
  distanceKm: int(1, 2000),
  durationMin: int(5, 2000),
});

/** New routes start hidden: they go live once prices are set and "active" is ticked. */
export async function createRoute(form: FormData) {
  await requireAdmin();
  const parsed = newRouteSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) done("routes", "invalid");
  const n = parsed.data;
  if (n.fromPointId === n.toPointId) done("routes", "same");
  const { db, schema } = await database();
  const ends = await db
    .select({ id: schema.points.id, slug: schema.points.slug })
    .from(schema.points)
    .where(or(eq(schema.points.id, n.fromPointId), eq(schema.points.id, n.toPointId)));
  const from = ends.find((p) => p.id === n.fromPointId);
  const to = ends.find((p) => p.id === n.toPointId);
  if (!from || !to) done("routes", "missing");
  const [row] = await db
    .insert(schema.routes)
    .values({ ...n, distanceKm: String(n.distanceKm), slug: `${from.slug}-${to.slug}`, active: false })
    .onConflictDoNothing()
    .returning({ id: schema.routes.id });
  if (!row) done("routes", "exists");
  await audit("create", "route", row.id, n);
  revalidatePath("/admin/routes");
  done("routes");
}

const pointSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).max(60),
  en: z.string().trim().min(2).max(80),
  ru: z.string().trim().min(2).max(80),
  ka: z.string().trim().min(2).max(80),
  kind: z.enum(["city", "airport", "station"]),
});

export async function createPoint(form: FormData) {
  await requireAdmin();
  const parsed = pointSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) done("routes", "invalid");
  const { slug, kind, ...nameI18n } = parsed.data;
  const { db, schema } = await database();
  const [row] = await db
    .insert(schema.points)
    .values({ slug, kind, nameI18n })
    .onConflictDoNothing()
    .returning({ id: schema.points.id });
  if (!row) done("routes", "exists");
  await audit("create", "point", row.id, parsed.data);
  revalidatePath("/admin/routes");
  done("routes");
}

const bookingSchema = z.object({
  ref: z.string().regex(/^GW-[A-Z0-9]{6}$/),
  status: z.enum(["pending", "paid", "assigned", "completed", "cancelled", "refunded"]),
  vehicleId: id,
  adminNote: text(1000),
});

export async function saveBooking(form: FormData) {
  await requireAdmin();
  const parsed = bookingSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) done("bookings", "invalid");
  const { ref, status, vehicleId, adminNote } = parsed.data;
  const updated = await updateBooking(ref, {
    status,
    vehicleId: vehicleId ?? null,
    adminNote: adminNote ?? "",
  });
  if (!updated) done("bookings", "missing");
  await audit("update", "booking", undefined, parsed.data);
  revalidatePath("/admin/bookings");
  done("bookings");
}

function publishConditions() {
  revalidateTag(CONDITIONS_TAG);
  revalidatePath("/", "layout");
}

const roadSchema = z.object({
  roadSlug: z.enum(["jvari-pass", "goderdzi-pass", "mestia-road", "bakuriani-road"]),
  status: z.enum(["open", "limited", "closed"]),
  restriction: z.enum(["none", "chains", "4x4_only", "lorries_banned"]),
});

/** Closing a road also cancels upcoming trips over it (docs/04-transfers.md). */
export async function saveRoadStatus(form: FormData) {
  await requireAdmin();
  const parsed = roadSchema.safeParse(Object.fromEntries(form));
  const road = roads.find((r) => r.slug === parsed.data?.roadSlug);
  if (!parsed.success || !road) done("road-status", "invalid");
  const { status, restriction } = parsed.data;
  const { db, schema } = await database();
  const affected = await db.transaction(async (tx) => {
    const [row] = await tx
      .insert(schema.roads)
      .values({ slug: road.slug, nameI18n: road.name })
      .onConflictDoUpdate({ target: schema.roads.slug, set: { nameI18n: road.name } })
      .returning({ id: schema.roads.id });
    await tx.insert(schema.roadStatus).values({ roadId: row!.id, status, restriction, source: "operator" });
    if (status !== "closed") return [];
    const served = await tx
      .select({ id: schema.routes.id })
      .from(schema.routes)
      .innerJoin(schema.points, eq(schema.points.id, schema.routes.toPointId))
      .where(inArray(schema.points.slug, road.serves));
    if (served.length === 0) return [];
    return tx
      .update(schema.bookings)
      .set({ status: "refunded", cancelledReason: `road_closed:${road.slug}`, updatedAt: new Date() })
      .where(
        and(
          inArray(schema.bookings.routeId, served.map((r) => r.id)),
          // Only today's trips: tomorrow's road may well be open again.
          eq(schema.bookings.travelDate, tbilisiDate()),
          inArray(schema.bookings.status, ["pending", "paid", "assigned"]),
        ),
      )
      .returning({ ref: schema.bookings.ref });
  });
  await audit("update", "road", undefined, { ...parsed.data, affected: affected.map((b) => b.ref) });
  publishConditions();
  after(() => pingPaths(["/road-status", "/snow-report"]));
  done("road-status");
}

const snowSchema = z.object({
  resort: z.enum(["gudauri", "bakuriani", "tetnuldi", "hatsvali", "goderdzi", "kazbegi"]),
  topCm: int(0, 1000),
  baseCm: int(0, 1000),
  new24hCm: int(0, 300),
  liftsOpen: int(0, 50),
  liftsTotal: int(0, 50),
});

export async function saveSnow(form: FormData) {
  await requireAdmin();
  const parsed = snowSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success || parsed.data.liftsOpen > parsed.data.liftsTotal) done("road-status", "invalid");
  const { resort, ...report } = parsed.data;
  const { db, schema } = await database();
  const [row] = await db
    .select({ id: schema.resorts.id })
    .from(schema.resorts)
    .where(eq(schema.resorts.slug, resort));
  if (!row) done("road-status", "missing");
  await db.insert(schema.snowReports).values({ ...report, resortId: row.id, source: "operator" });
  await audit("create", "snow_report", row.id, parsed.data);
  publishConditions();
  after(() => pingPaths(["/road-status", "/snow-report"]));
  done("road-status");
}

const copy = (max: number) => z.string().trim().min(1).max(max);
const newsSchema = z.object({
  postId: id,
  status: z.enum(["draft", "published", "hidden"]),
  title_en: copy(140), title_ru: copy(140), title_ka: copy(140),
  excerpt_en: copy(300), excerpt_ru: copy(300), excerpt_ka: copy(300),
  body_en: copy(6000), body_ru: copy(6000), body_ka: copy(6000),
  resort: z.string().refine((s) => resorts.some((r) => r.slug === s)),
  category: z.enum(NEWS_CATEGORIES),
  sourceUrl: z.preprocess(blank, z.url({ protocol: /^https?$/ }).max(500).optional()),
  sourceName: text(120),
  youtube: text(200),
  videoScript: text(4000),
});

export async function saveNews(form: FormData) {
  await requireAdmin();
  const parsed = newsSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) done("news", "invalid");
  const n = parsed.data;
  const { db, schema } = await database();
  const { newsPosts } = schema;
  const [before] = n.postId ? await db.select().from(newsPosts).where(eq(newsPosts.id, n.postId)) : [];
  if (n.postId && !before) done("news", "missing");

  const video = n.youtube ? youtubeId(n.youtube) : null;
  if (n.youtube && (!video || (video !== before?.youtubeId && !(await videoExists(video))))) done("news", "video");

  const lines = (s: string) => s.replace(/\r\n/g, "\n");
  const values = {
    status: n.status,
    title: { en: n.title_en, ru: n.title_ru, ka: n.title_ka },
    excerpt: { en: n.excerpt_en, ru: n.excerpt_ru, ka: n.excerpt_ka },
    body: { en: lines(n.body_en), ru: lines(n.body_ru), ka: lines(n.body_ka) },
    resort: n.resort,
    category: n.category,
    sourceUrl: n.sourceUrl ?? null,
    sourceName: n.sourceName ?? null,
    youtubeId: video,
    videoScript: n.videoScript ?? null,
    publishedAt: before?.publishedAt ?? (n.status === "published" ? new Date() : null),
  };
  const [row] = before
    ? await db.update(newsPosts).set({ ...values, updatedAt: new Date() }).where(eq(newsPosts.id, before.id)).returning()
    : await db.insert(newsPosts).values({ ...values, slug: newsSlug(n.title_en, tbilisiDate()) }).returning();
  if (!row) done("news", "missing");
  await audit(before ? "update" : "create", "news", row.id, { status: n.status, title: n.title_en });
  if (n.status === "published" || before?.status === "published") {
    revalidateTag(NEWS_TAG);
    revalidatePath("/", "layout");
    after(() => pingPaths([`/journal/${row.slug}`, "/journal"]));
  }
  done("news");
}

export async function writeDraft() {
  await requireAdmin();
  const result = await createDraft();
  revalidatePath("/admin/news");
  done("news", result === "saved" ? undefined : result);
}
