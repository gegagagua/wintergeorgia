import "server-only";

/**
 * Booking store — two backends behind one async interface:
 *
 * - In-memory (default, demo mode). Backed by a `Map` on `globalThis` so
 *   dev workers share it.
 * - Drizzle + Postgres (production). Activated automatically when
 *   `DATABASE_URL` is set. Set `GW_MEMORY_BOOKINGS=1` to force in-memory.
 *
 * With a database configured it is the only source of truth: a failed write
 * throws, so a customer never sees a confirmation we did not store.
 */

import { randomInt } from "node:crypto";
import { dbEnabled } from "./db-enabled";
import type { VehicleClass } from "@/content/types";

export type BookingStatus =
  | "pending"
  | "paid"
  | "assigned"
  | "completed"
  | "cancelled"
  | "refunded";

export type Booking = {
  ref: string;
  routeSlug: string;
  travelDate: string;
  travelTime: string;
  pax: number;
  luggage: number;
  skiCount: number;
  vehicleClass: VehicleClass;
  customerName: string;
  phone: string;
  email: string;
  locale: "en" | "ru" | "ka";
  pickupAddress?: string;
  flightNo?: string;
  extras: { childSeat?: boolean; skiRack?: boolean; returnLeg?: boolean };
  amountGel: number;
  commissionGel: number;
  status: BookingStatus;
  paymentRef?: string;
  cancelledReason?: string;
  /** Fleet vehicle assigned by the operator. */
  vehicleId?: string;
  adminNote?: string;
  /** Marketing attribution captured at booking time. */
  attribution?: {
    utmSource?: string;
    utmMedium?: string;
    utmCampaign?: string;
    utmTerm?: string;
    utmContent?: string;
    referralCode?: string;
  };
  createdAt: string;
  updatedAt: string;
};

export type CreateBookingInput = Omit<
  Booking,
  "ref" | "status" | "createdAt" | "updatedAt" | "commissionGel"
> & { commissionPct?: number };

const ALPHABET = "23456789ABCDEFGHJKMNPQRSTVWXYZ"; // no O/0/1/I/L confusables
export function makeRef(): string {
  let r = "GW-";
  for (let i = 0; i < 6; i++) r += ALPHABET[randomInt(ALPHABET.length)];
  return r;
}

declare global {
  var __gwBookings: Map<string, Booking> | undefined;
}
const mem: Map<string, Booking> = globalThis.__gwBookings ?? new Map<string, Booking>();
globalThis.__gwBookings = mem;

async function database() {
  const [{ db }, schema, orm] = await Promise.all([
    import("@/db/client"),
    import("@/db/schema"),
    import("drizzle-orm"),
  ]);
  return { db, schema, orm };
}

type BookingRow = typeof import("@/db/schema").bookings.$inferSelect;

function fromRow(row: BookingRow, routeSlug: string): Booking {
  return {
    ref: row.ref,
    routeSlug,
    travelDate: row.travelDate,
    travelTime: row.travelTime.slice(0, 5),
    pax: row.pax,
    luggage: row.luggage,
    skiCount: row.skiCount,
    vehicleClass: row.vehicleClass,
    customerName: row.customerName,
    phone: row.phone,
    email: row.email,
    locale: row.locale,
    pickupAddress: row.pickupAddress ?? undefined,
    flightNo: row.flightNo ?? undefined,
    extras: row.extras ?? {},
    amountGel: row.amountTetri / 100,
    commissionGel: row.commissionTetri / 100,
    status: row.status,
    paymentRef: row.paymentRef ?? undefined,
    cancelledReason: row.cancelledReason ?? undefined,
    vehicleId: row.vehicleId ?? undefined,
    adminNote: row.adminNote ?? undefined,
    attribution: row.attribution ?? undefined,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

/** Throws when the database is configured but the booking could not be saved. */
export async function createBooking(input: CreateBookingInput): Promise<Booking> {
  const { commissionPct = 0.2, ...fields } = input;
  const commissionGel = Math.round(input.amountGel * commissionPct);
  let ref = makeRef();

  if (dbEnabled()) {
    const { db, schema, orm } = await database();
    const [route] = await db
      .select({ id: schema.routes.id })
      .from(schema.routes)
      .where(orm.eq(schema.routes.slug, input.routeSlug));
    if (!route) throw new Error(`route ${input.routeSlug} is not in the database`);
    const [row] = await db
      .insert(schema.bookings)
      .values({
        ref,
        routeId: route.id,
        travelDate: input.travelDate,
        travelTime: input.travelTime,
        pax: input.pax,
        luggage: input.luggage,
        skiCount: input.skiCount,
        vehicleClass: input.vehicleClass,
        customerName: input.customerName,
        phone: input.phone,
        email: input.email,
        locale: input.locale,
        pickupAddress: input.pickupAddress,
        flightNo: input.flightNo,
        extras: input.extras,
        amountTetri: Math.round(input.amountGel * 100),
        commissionTetri: commissionGel * 100,
        attribution: input.attribution,
        status: "pending",
      })
      .returning();
    if (!row) throw new Error("booking insert returned no row");
    return fromRow(row, input.routeSlug);
  }

  while (mem.has(ref)) ref = makeRef();
  const now = new Date().toISOString();
  const booking: Booking = {
    ...fields,
    ref,
    commissionGel,
    status: "pending",
    createdAt: now,
    updatedAt: now,
  };
  mem.set(ref, booking);
  return booking;
}

export async function getBooking(ref: string): Promise<Booking | undefined> {
  if (!dbEnabled()) return mem.get(ref);
  const { db, schema, orm } = await database();
  const [row] = await db
    .select({ booking: schema.bookings, slug: schema.routes.slug })
    .from(schema.bookings)
    .innerJoin(schema.routes, orm.eq(schema.routes.id, schema.bookings.routeId))
    .where(orm.eq(schema.bookings.ref, ref));
  return row ? fromRow(row.booking, row.slug) : undefined;
}

export type BookingPatch = Partial<
  Pick<Booking, "status" | "paymentRef" | "cancelledReason" | "adminNote">
> & { vehicleId?: string | null };

export async function updateBooking(ref: string, patch: BookingPatch): Promise<Booking | undefined> {
  if (dbEnabled()) {
    const { db, schema, orm } = await database();
    const updated = await db
      .update(schema.bookings)
      .set({ ...patch, updatedAt: new Date() })
      .where(orm.eq(schema.bookings.ref, ref))
      .returning({ ref: schema.bookings.ref });
    return updated.length ? getBooking(ref) : undefined;
  }
  const current = mem.get(ref);
  if (!current) return undefined;
  const next: Booking = {
    ...current,
    ...patch,
    vehicleId: patch.vehicleId === undefined ? current.vehicleId : (patch.vehicleId ?? undefined),
    updatedAt: new Date().toISOString(),
  };
  mem.set(ref, next);
  return next;
}

export async function listBookings(): Promise<Booking[]> {
  if (dbEnabled()) {
    const { db, schema, orm } = await database();
    const rows = await db
      .select({ booking: schema.bookings, slug: schema.routes.slug })
      .from(schema.bookings)
      .innerJoin(schema.routes, orm.eq(schema.routes.id, schema.bookings.routeId))
      .orderBy(orm.desc(schema.bookings.createdAt));
    return rows.map((r) => fromRow(r.booking, r.slug));
  }
  return Array.from(mem.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
