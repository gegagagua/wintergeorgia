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
  amount: number;
  commission: number;
  /** Older bookings were made in lari. */
  currency: "USD" | "GEL";
  status: BookingStatus;
  /** `cks_…` while the payment page is open, `pay_…` once paid, `mock_…` when nothing was charged. */
  paymentRef?: string;
  checkoutUrl?: string;
  refundAmount?: number;
  refundStatus?: "pending" | "succeeded" | "failed";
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
  "ref" | "status" | "createdAt" | "updatedAt" | "commission" | "currency"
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
    amount: row.amountCents / 100,
    commission: row.commissionCents / 100,
    currency: row.currency,
    status: row.status,
    paymentRef: row.paymentRef ?? undefined,
    checkoutUrl: row.checkoutUrl ?? undefined,
    refundAmount: row.refundCents === null ? undefined : row.refundCents / 100,
    refundStatus: row.refundStatus ?? undefined,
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
  const commission = Math.round(input.amount * commissionPct);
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
        amountCents: Math.round(input.amount * 100),
        commissionCents: commission * 100,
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
    commission,
    currency: "USD",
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

export async function getBookingByPayment(paymentRef: string): Promise<Booking | undefined> {
  if (!dbEnabled()) return [...mem.values()].find((b) => b.paymentRef === paymentRef);
  const { db, schema, orm } = await database();
  const [row] = await db
    .select({ ref: schema.bookings.ref })
    .from(schema.bookings)
    .where(orm.eq(schema.bookings.paymentRef, paymentRef));
  return row ? getBooking(row.ref) : undefined;
}

export type BookingPatch = Partial<
  Pick<
    Booking,
    "status" | "paymentRef" | "checkoutUrl" | "refundAmount" | "refundStatus" | "cancelledReason" | "adminNote"
  >
> & { vehicleId?: string | null };

/** The update happens only if this still holds, checked in the same statement. */
export type BookingCondition = { status?: BookingStatus; refundable?: true };

export async function updateBooking(
  ref: string,
  patch: BookingPatch,
  when: BookingCondition = {},
): Promise<Booking | undefined> {
  if (dbEnabled()) {
    const { db, schema, orm } = await database();
    const t = schema.bookings;
    const { refundAmount, ...fields } = patch;
    const updated = await db
      .update(t)
      .set({
        ...fields,
        ...(refundAmount === undefined ? {} : { refundCents: Math.round(refundAmount * 100) }),
        updatedAt: new Date(),
      })
      .where(
        orm.and(
          orm.eq(t.ref, ref),
          when.status ? orm.eq(t.status, when.status) : undefined,
          when.refundable
            ? orm.and(orm.like(t.paymentRef, "pay\\_%"), orm.or(orm.isNull(t.refundStatus), orm.eq(t.refundStatus, "failed")))
            : undefined,
        ),
      )
      .returning({ ref: schema.bookings.ref });
    return updated.length ? getBooking(ref) : undefined;
  }
  const current = mem.get(ref);
  if (!current || (when.status && current.status !== when.status)) return undefined;
  if (when.refundable && !(current.paymentRef?.startsWith("pay_") && (!current.refundStatus || current.refundStatus === "failed"))) {
    return undefined;
  }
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
