import { describe, expect, it, vi } from "vitest";
import type { Booking } from "./booking-store";

vi.mock("next/cache", () => ({ unstable_cache: (fn: unknown) => fn }));

const booking: Booking = {
  ref: "GW-TEST22",
  routeSlug: "tbilisi-gudauri",
  travelDate: "2027-01-10",
  travelTime: "14:30",
  pax: 2,
  luggage: 3,
  skiCount: 1,
  vehicleClass: "sedan",
  customerName: "<b>Ana</b>",
  phone: "+995555000111",
  email: "ana@example.com",
  locale: "en",
  pickupAddress: "Freedom Square 2",
  extras: { childSeat: true },
  amount: 175,
  commission: 35,
  currency: "USD",
  status: "paid",
  paymentRef: "mock_x",
  createdAt: "2026-12-20T00:00:00Z",
  updatedAt: "2026-12-20T00:00:00Z",
};

describe("owner booking alert", () => {
  it("carries every detail, escapes customer input and is honest about payment", async () => {
    const { buildOwnerEmail } = await import("./email");
    const mail = buildOwnerEmail(booking, "თბილისი → გუდაური\nBcc: x@example.com");
    for (const v of ["GW-TEST22", "14:30", "+995555000111", "ana@example.com", "სედანი", "ბავშვის სავარძელი", "Freedom Square 2", "$175", "თანხა არ ჩამოჭრილა"]) {
      expect(mail.text).toContain(v);
      expect(mail.html).toContain(v);
    }
    expect(mail.html).not.toContain("<b>Ana</b>");
    expect(mail.subject).not.toMatch(/[\r\n]/);
  });
});
