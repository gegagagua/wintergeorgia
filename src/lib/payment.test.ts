import { createHmac } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Booking } from "./booking-store";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ unstable_cache: (fn: unknown) => fn }));
const notified = vi.fn();
vi.mock("./notify", () => ({ queueNotification: (...args: unknown[]) => notified(...args) }));

const SECRET = `whsec_${Buffer.from("unit-test-secret").toString("base64")}`;
const calls: { url: string; body: Record<string, unknown> }[] = [];
let answer: () => Response | Promise<Response>;

async function book(patch: Partial<Booking> = {}) {
  const store = await import("./booking-store");
  const b = await store.createBooking({
    routeSlug: "tbilisi-gudauri", travelDate: "2027-02-10", travelTime: "09:30", pax: 2, luggage: 0, skiCount: 0,
    vehicleClass: "sedan", customerName: "Ana Test", phone: "+995555000111", email: "ana@example.com", locale: "ka", extras: {}, amount: 62,
  });
  return (await store.updateBooking(b.ref, { paymentRef: "cks_1", ...patch }))!;
}
const paidEvent = (b: Booking, over: Record<string, unknown> = {}) => ({
  type: "payment.succeeded",
  data: { payment_id: `pay_${b.ref}`, checkout_session_id: "cks_1", total_amount: 6200, currency: "USD", metadata: { booking_ref: b.ref }, ...over },
});

beforeEach(() => {
  vi.stubEnv("DATABASE_URL", "");
  vi.stubEnv("DODO_API_KEY", "test");
  vi.stubEnv("DODO_WEBHOOK_SECRET", SECRET);
  vi.stubEnv("DODO_PRODUCT_ID", "pdt_1");
  vi.stubEnv("DODO_MODE", "test");
  calls.length = 0;
  notified.mockClear();
  answer = () => Response.json({ status: "succeeded" });
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    calls.push({ url, body: JSON.parse(String(init.body)) as Record<string, unknown> });
    return answer();
  });
});

describe("webhook signature", () => {
  const sign = (body: string, ts: string, key = "unit-test-secret") =>
    new Headers({
      "webhook-id": "msg_1", "webhook-timestamp": ts,
      "webhook-signature": `v1,AAAA v1,${createHmac("sha256", key).update(`msg_1.${ts}.${body}`).digest("base64")}`,
    });

  it("accepts Dodo's signature and nothing else", async () => {
    const { verifyWebhook } = await import("./dodo");
    const ts = String(Math.floor(Date.now() / 1000));
    expect(verifyWebhook(sign("{}", ts), "{}")).toBe(true);
    expect(verifyWebhook(sign("{}", ts), "{ }")).toBe(false);
    expect(verifyWebhook(sign("{}", ts, "other"), "{}")).toBe(false);
    expect(verifyWebhook(sign("{}", String(Number(ts) - 600)), "{}")).toBe(false);
    expect(verifyWebhook(new Headers(), "{}")).toBe(false);
    vi.stubEnv("DODO_WEBHOOK_SECRET", "");
    expect(verifyWebhook(sign("{}", ts), "{}")).toBe(false);
  });
});

describe("checkout", () => {
  it("asks Dodo for the exact amount in cents and keeps the booking unpaid", async () => {
    const { startPayment } = await import("./payment");
    const { getBooking } = await import("./booking-store");
    answer = () => Response.json({ session_id: "cks_9", checkout_url: "https://checkout.example/9" });
    const b = await book({ paymentRef: undefined });
    expect(await startPayment(b)).toEqual({ redirectUrl: "https://checkout.example/9" });
    expect(calls[0]?.url).toBe("https://test.dodopayments.com/checkouts");
    expect(calls[0]?.body).toMatchObject({ product_cart: [{ product_id: "pdt_1", quantity: 1, amount: 6200 }], metadata: { booking_ref: b.ref }, billing_currency: "USD" });
    expect(await getBooking(b.ref)).toMatchObject({ status: "pending", paymentRef: "cks_9" });
    expect(notified).not.toHaveBeenCalled();
  });

  it("closes the booking when the payment page cannot be opened", async () => {
    const { startPayment } = await import("./payment");
    const { getBooking } = await import("./booking-store");
    answer = () => new Response("no", { status: 401 });
    const b = await book();
    expect(await startPayment(b)).toBeNull();
    expect((await getBooking(b.ref))?.status).toBe("cancelled");
  });
});

describe("payment events", () => {
  it("marks a booking paid once, however often Dodo repeats the event", async () => {
    const { applyDodoEvent } = await import("./payment");
    const { getBooking } = await import("./booking-store");
    const b = await book();
    await applyDodoEvent(paidEvent(b));
    await applyDodoEvent(paidEvent(b));
    expect(await getBooking(b.ref)).toMatchObject({ status: "paid", paymentRef: `pay_${b.ref}` });
    expect(notified).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["a smaller amount", { total_amount: 100 }],
    ["another currency", { currency: "GEL" }],
    ["someone else's checkout", { checkout_session_id: "cks_other" }],
  ])("does not accept %s", async (_name, over) => {
    const { applyDodoEvent } = await import("./payment");
    const { getBooking } = await import("./booking-store");
    const b = await book();
    await applyDodoEvent(paidEvent(b, over));
    const after = await getBooking(b.ref);
    expect(after?.status).toBe("pending");
    expect(after?.adminNote).toContain(`pay_${b.ref}`);
  });

  it("leaves the booking open after a failed attempt, so the customer can retry", async () => {
    const { applyDodoEvent } = await import("./payment");
    const { getBooking } = await import("./booking-store");
    const b = await book();
    await applyDodoEvent({ ...paidEvent(b), type: "payment.failed" });
    expect((await getBooking(b.ref))?.status).toBe("pending");
  });

  it("sends the money back when the booking was cancelled before the payment arrived", async () => {
    const { applyDodoEvent } = await import("./payment");
    const { getBooking } = await import("./booking-store");
    const b = await book({ status: "cancelled" });
    await applyDodoEvent(paidEvent(b));
    await applyDodoEvent(paidEvent(b));
    expect(calls.map((c) => c.body.payment_id)).toEqual([`pay_${b.ref}`]);
    expect(await getBooking(b.ref)).toMatchObject({ status: "refunded", refundStatus: "succeeded", refundAmount: 62 });
  });
});

describe("refunds", () => {
  const paid = () => book({ status: "paid", paymentRef: "pay_x" });

  it("sends half in cents, and never twice", async () => {
    const { refundBooking } = await import("./payment");
    const b = await paid();
    const results = await Promise.all([refundBooking(b.ref, 31, "test"), refundBooking(b.ref, 31, "test")]);
    expect(results.filter(Boolean)).toHaveLength(1);
    expect(calls).toHaveLength(1);
    expect(calls[0]?.body).toMatchObject({ payment_id: "pay_x", currency: "USD", items: [{ item_id: "pdt_1", amount: 3100 }] });
  });

  it("can be repeated after a refusal, but not after an unclear answer", async () => {
    const { refundBooking } = await import("./payment");
    const b = await paid();
    answer = () => new Response("low balance", { status: 409 });
    expect(await refundBooking(b.ref, 62, "test")).toMatchObject({ status: "paid", refundStatus: "failed" });
    answer = () => Promise.reject(new Error("timeout"));
    expect(await refundBooking(b.ref, 62, "test")).toMatchObject({ refundStatus: "pending" });
    expect(await refundBooking(b.ref, 62, "test")).toBeUndefined();
    expect(calls).toHaveLength(2);
  });

  it("refuses bookings nobody paid for and amounts above the price", async () => {
    const { refundBooking } = await import("./payment");
    const unpaid = await book({ status: "paid", paymentRef: "mock_x" });
    expect(await refundBooking(unpaid.ref, 62, "test")).toBeUndefined();
    expect(await refundBooking((await paid()).ref, 63, "test")).toBeUndefined();
    expect(calls).toHaveLength(0);
  });
});
