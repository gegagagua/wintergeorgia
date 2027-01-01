import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

/**
 * Runs only against a disposable database:
 *   TEST_DATABASE_URL=postgres://…/georgiawinter_test pnpm test
 */
const url = process.env.TEST_DATABASE_URL;

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ unstable_cache: (fn: unknown) => fn }));

describe.skipIf(!url)("postgres-backed bookings and catalog", () => {
  let ref: string | undefined;

  beforeAll(() => {
    if (!url?.endsWith("_test")) throw new Error("TEST_DATABASE_URL must point to a *_test database");
    vi.stubEnv("DATABASE_URL", url);
    vi.stubEnv("GW_MEMORY_BOOKINGS", "");
  });

  afterAll(async () => {
    if (ref) {
      const [{ db }, { bookings }, { eq }] = await Promise.all([
        import("@/db/client"),
        import("@/db/schema"),
        import("drizzle-orm"),
      ]);
      await db.delete(bookings).where(eq(bookings.ref, ref));
    }
    vi.unstubAllEnvs();
  });

  it("serves the same routes and prices as the bundled content after seeding", async () => {
    const { loadRoutes } = await import("./catalog");
    const { routes } = await import("@/content/routes");
    const loaded = await loadRoutes();
    expect(loaded.map((r) => r.slug)).toEqual(routes.map((r) => r.slug));
    for (const r of routes) expect(loaded.find((x) => x.slug === r.slug)?.prices).toEqual(r.prices);
  });

  it("stores a booking, reads it back and updates it", async () => {
    const store = await import("./booking-store");
    const created = await store.createBooking({
      routeSlug: "tbilisi-gudauri",
      travelDate: "2027-01-10",
      travelTime: "14:30",
      pax: 2,
      luggage: 1,
      skiCount: 0,
      vehicleClass: "sedan",
      customerName: "Test Person",
      phone: "+995000000000",
      email: "test@example.com",
      locale: "ka",
      extras: { childSeat: true },
      amount: 175,
      attribution: { utmSource: "test" },
    });
    ref = created.ref;
    expect(await store.getBooking(created.ref)).toMatchObject({
      routeSlug: "tbilisi-gudauri",
      travelTime: "14:30",
      amount: 175,
      commission: 35,
      status: "pending",
      extras: { childSeat: true },
      attribution: { utmSource: "test" },
    });
    expect((await store.updateBooking(created.ref, { status: "paid" }))?.status).toBe("paid");
    expect((await store.listBookings()).some((b) => b.ref === created.ref)).toBe(true);

    // Only money Dodo took can be refunded, and only one refund can be claimed.
    const claim = () => store.updateBooking(created.ref, { refundStatus: "pending", refundAmount: 87.5 }, { refundable: true });
    expect(await claim()).toBeUndefined();
    await store.updateBooking(created.ref, { paymentRef: "pay_dbtest" });
    const claims = await Promise.all([claim(), claim()]);
    expect(claims.filter(Boolean)).toHaveLength(1);
    expect(await store.getBookingByPayment("pay_dbtest")).toMatchObject({ ref: created.ref, refundAmount: 87.5, currency: "USD" });
    expect(await store.updateBooking(created.ref, { status: "paid" }, { status: "pending" })).toBeUndefined();
  });

  it("refuses a booking for a route that does not exist", async () => {
    const store = await import("./booking-store");
    await expect(
      store.createBooking({
        routeSlug: "nowhere",
        travelDate: "2027-01-10",
        travelTime: "10:00",
        pax: 1,
        luggage: 0,
        skiCount: 0,
        vehicleClass: "sedan",
        customerName: "Test Person",
        phone: "+995000000000",
        email: "test@example.com",
        locale: "en",
        extras: {},
        amount: 100,
      }),
    ).rejects.toThrow();
  });
});
